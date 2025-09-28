# Upiti - Stefan (V1 - Unoptimized, Raw Data)

### 1. Trend na dan izbora po swing state - Za svaku swing državu (FL, PA, MI, WI, AZ, GA, NC) prikazati broj tvitova po satu 3.11.2020 i istaknuti pikove aktivnosti

```javascript
// V1 - Works with raw trump_tweets and biden_tweets collections, no precalculated fields
db.trump_tweets.aggregate([
  // Convert string date to Date object and filter for election day
  {
    $addFields: {
      created_date: { $dateFromString: { dateString: "$created_at" } }
    }
  },
  {
    $match: {
      created_date: {
        $gte: new Date("2020-11-03T00:00:00"),
        $lt: new Date("2020-11-04T00:00:00")
      },
      state_code: { $in: ["FL", "PA", "MI", "WI", "AZ", "GA", "NC"] }
    }
  },
  
  // Extract hour and group by state and hour
  {
    $group: {
      _id: {
        state: "$state_code",
        hour: { $hour: "$created_date" }
      },
      tweet_count: { $sum: 1 },
      total_likes: { $sum: { $toDouble: { $ifNull: ["$likes", 0] } } },
      total_retweets: { $sum: { $toDouble: { $ifNull: ["$retweet_count", 0] } } }
    }
  },
  
  // Calculate engagement manually
  {
    $addFields: {
      total_engagement: { $add: ["$total_likes", "$total_retweets"] },
      avg_engagement: { $divide: [{ $add: ["$total_likes", "$total_retweets"] }, "$tweet_count"] }
    }
  },
  
  // Union with Biden tweets
  {
    $unionWith: {
      coll: "biden_tweets",
      pipeline: [
        {
          $addFields: {
            created_date: { $dateFromString: { dateString: "$created_at" } }
          }
        },
        {
          $match: {
            created_date: {
              $gte: new Date("2020-11-03T00:00:00"),
              $lt: new Date("2020-11-04T00:00:00")
            },
            state_code: { $in: ["FL", "PA", "MI", "WI", "AZ", "GA", "NC"] }
          }
        },
        {
          $group: {
            _id: {
              state: "$state_code",
              hour: { $hour: "$created_date" }
            },
            tweet_count: { $sum: 1 },
            total_likes: { $sum: { $toDouble: { $ifNull: ["$likes", 0] } } },
            total_retweets: { $sum: { $toDouble: { $ifNull: ["$retweet_count", 0] } } }
          }
        },
        {
          $addFields: {
            total_engagement: { $add: ["$total_likes", "$total_retweets"] },
            avg_engagement: { $divide: [{ $add: ["$total_likes", "$total_retweets"] }, "$tweet_count"] }
          }
        }
      ]
    }
  },
  
  // Group combined results
  {
    $group: {
      _id: {
        state: "$_id.state",
        hour: "$_id.hour"
      },
      tweet_count: { $sum: "$tweet_count" },
      total_engagement: { $sum: "$total_engagement" },
      avg_engagement: { $avg: "$avg_engagement" }
    }
  },
  
  // Sort by state and hour
  {
    $sort: {
      "_id.state": 1,
      "_id.hour": 1
    }
  },
  
  // Format output
  {
    $project: {
      _id: 0,
      state: "$_id.state",
      hour: "$_id.hour",
      tweet_count: 1,
      avg_engagement: { $round: ["$avg_engagement", 2] }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./1.PNG?raw=true "Rezultat upita")

### 2. Election Day spike - Uporediti ukupan broj tvitova i prosečan engagement na 3.11.2020 sa prosekom prethodnih dana

```javascript
// V1 - Raw data processing for both collections separately then combine
db.trump_tweets.aggregate([
  // Convert dates and classify election day vs other days
  {
    $addFields: {
      created_date: { $dateFromString: { dateString: "$created_at" } }
    }
  },
  {
    $match: {
      created_date: {
        $gte: new Date("2020-10-25"),
        $lte: new Date("2020-11-10")
      }
    }
  },
  {
    $addFields: {
      date_string: { $dateToString: { format: "%Y-%m-%d", date: "$created_date" } },
      is_election_day: {
        $and: [
          { $eq: [{ $dayOfMonth: "$created_date" }, 3] },
          { $eq: [{ $month: "$created_date" }, 11] },
          { $eq: [{ $year: "$created_date" }, 2020] }
        ]
      },
      engagement: { 
        $add: [
          { $toDouble: { $ifNull: ["$likes", 0] } },
          { $toDouble: { $ifNull: ["$retweet_count", 0] } }
        ]
      }
    }
  },
  
  // Group by hour and day type
  {
    $group: {
      _id: {
        date: "$date_string",
        hour: { $hour: "$created_date" },
        is_election_day: "$is_election_day"
      },
      tweet_count: { $sum: 1 },
      avg_engagement: { $avg: "$engagement" }
    }
  },
  
  // Union with Biden data
  {
    $unionWith: {
      coll: "biden_tweets",
      pipeline: [
        {
          $addFields: {
            created_date: { $dateFromString: { dateString: "$created_at" } }
          }
        },
        {
          $match: {
            created_date: {
              $gte: new Date("2020-10-25"),
              $lte: new Date("2020-11-10")
            }
          }
        },
        {
          $addFields: {
            date_string: { $dateToString: { format: "%Y-%m-%d", date: "$created_date" } },
            is_election_day: {
              $and: [
                { $eq: [{ $dayOfMonth: "$created_date" }, 3] },
                { $eq: [{ $month: "$created_date" }, 11] },
                { $eq: [{ $year: "$created_date" }, 2020] }
              ]
            },
            engagement: { 
              $add: [
                { $toDouble: { $ifNull: ["$likes", 0] } },
                { $toDouble: { $ifNull: ["$retweet_count", 0] } }
              ]
            }
          }
        },
        {
          $group: {
            _id: {
              date: "$date_string",
              hour: { $hour: "$created_date" },
              is_election_day: "$is_election_day"
            },
            tweet_count: { $sum: 1 },
            avg_engagement: { $avg: "$engagement" }
          }
        }
      ]
    }
  },
  
  // Combine and group by election day status
  {
    $group: {
      _id: "$_id.is_election_day",
      total_tweets: { $sum: "$tweet_count" },
      avg_hourly_tweets: { $avg: "$tweet_count" },
      avg_engagement: { $avg: "$avg_engagement" },
      hours_analyzed: { $sum: 1 }
    }
  },
  
  // Sort to show election day first
  {
    $sort: { "_id": -1 }
  },
  
  // Format output
  {
    $project: {
      _id: 0,
      day_type: {
        $cond: {
          if: { $eq: ["$_id", true] },
          then: "Election Day",
          else: "Other Days"
        }
      },
      total_tweets: 1,
      avg_hourly_tweets: { $round: ["$avg_hourly_tweets", 2] },
      avg_engagement: { $round: ["$avg_engagement", 2] },
      hours_analyzed: 1
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./2.PNG?raw=true "Rezultat upita")

### 3. Cross-continent vibe - Porediti kontinentima prosečan engagement i udeo tvitova (North America, Europe, South America, itd.)

```javascript
// V1 - Process both collections separately without precalculated fields
db.trump_tweets.aggregate([
  // Filter and process Trump tweets
  {
    $match: {
      continent: { $ne: null, $ne: "" }
    }
  },
  {
    $addFields: {
      engagement: {
        $add: [
          { $toDouble: { $ifNull: ["$likes", 0] } },
          { $toDouble: { $ifNull: ["$retweet_count", 0] } }
        ]
      },
      candidate_type: "Trump"
    }
  },
  
  // Union with Biden tweets
  {
    $unionWith: {
      coll: "biden_tweets",
      pipeline: [
        {
          $match: {
            continent: { $ne: null, $ne: "" }
          }
        },
        {
          $addFields: {
            engagement: {
              $add: [
                { $toDouble: { $ifNull: ["$likes", 0] } },
                { $toDouble: { $ifNull: ["$retweet_count", 0] } }
              ]
            },
            candidate_type: "Biden"
          }
        }
      ]
    }
  },
  
  // Group by continent
  {
    $group: {
      _id: "$continent",
      tweet_count: { $sum: 1 },
      total_engagement: { $sum: "$engagement" },
      avg_engagement: { $avg: "$engagement" },
      avg_likes: { $avg: { $toDouble: { $ifNull: ["$likes", 0] } } },
      avg_retweets: { $avg: { $toDouble: { $ifNull: ["$retweet_count", 0] } } },
      unique_users: { $addToSet: "$user_id" },
      trump_tweets: {
        $sum: { $cond: [{ $eq: ["$candidate_type", "Trump"] }, 1, 0] }
      },
      biden_tweets: {
        $sum: { $cond: [{ $eq: ["$candidate_type", "Biden"] }, 1, 0] }
      }
    }
  },
  
  // Add calculated fields
  {
    $addFields: {
      unique_user_count: { $size: "$unique_users" },
      engagement_per_tweet: {
        $divide: ["$total_engagement", "$tweet_count"]
      }
    }
  },
  
  // Sort by engagement descending
  {
    $sort: { avg_engagement: -1 }
  },
  
  // Format output
  {
    $project: {
      _id: 0,
      continent: "$_id",
      tweet_count: 1,
      avg_engagement: { $round: ["$avg_engagement", 2] },
      avg_likes: { $round: ["$avg_likes", 2] },
      avg_retweets: { $round: ["$avg_retweets", 2] },
      unique_users: "$unique_user_count",
      engagement_per_tweet: { $round: ["$engagement_per_tweet", 2] },
      trump_tweets: 1,
      biden_tweets: 1
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./3.PNG?raw=true "Rezultat upita")

### 4. City heatmap - Rangirati gradove po broju tvitova i prosečnom engagement-u i prikazati kao heatmap/karte

```javascript
db.all_tweets.aggregate([
  // Filter out tweets without city information
  {
    $match: {
      city: { $ne: null, $ne: "" }
    }
  },
  
  // Group by city, state, country for better identification
  {
    $group: {
      _id: {
        city: "$city",
        state: "$state",
        country: "$country",
        lat: "$lat",
        long: "$long"
      },
      tweet_count: { $sum: 1 },
      avg_engagement: { $avg: "$total_engagement" },
      total_engagement: { $sum: "$total_engagement" },
      avg_likes: { $avg: "$likes" },
      avg_retweets: { $avg: "$retweet_count" },
      unique_users: { $addToSet: "$user_id" },
      trump_tweets: {
        $sum: {
          $cond: [{ $eq: ["$candidate", "Trump"] }, 1, 0]
        }
      },
      biden_tweets: {
        $sum: {
          $cond: [{ $eq: ["$candidate", "Biden"] }, 1, 0]
        }
      }
    }
  },
  
  // Add calculated fields
  {
    $addFields: {
      unique_user_count: { $size: "$unique_users" },
      engagement_intensity: {
        $divide: ["$total_engagement", "$tweet_count"]
      },
      user_activity_ratio: {
        $divide: ["$tweet_count", { $size: "$unique_users" }]
      }
    }
  },
  
  // Filter cities with significant activity (at least 10 tweets)
  {
    $match: {
      tweet_count: { $gte: 10 }
    }
  },
  
  // Sort by total engagement descending
  {
    $sort: { total_engagement: -1 }
  },
  
  // Limit to top 50 cities
  { $limit: 50 },
  
  // Format output
  {
    $project: {
      _id: 0,
      city: "$_id.city",
      state: "$_id.state", 
      country: "$_id.country",
      coordinates: {
        lat: "$_id.lat",
        long: "$_id.long"
      },
      tweet_count: 1,
      avg_engagement: { $round: ["$avg_engagement", 2] },
      total_engagement: 1,
      engagement_intensity: { $round: ["$engagement_intensity", 2] },
      unique_users: "$unique_user_count",
      user_activity_ratio: { $round: ["$user_activity_ratio", 2] },
      trump_tweets: 1,
      biden_tweets: 1,
      trump_biden_ratio: {
        $round: [
          { $divide: ["$trump_tweets", { $add: ["$biden_tweets", 1] }] },
          2
        ]
      }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./4.PNG?raw=true "Rezultat upita")

### 5. Influenseri po državama - U svakoj državi izdvojiti top naloge po broju pratilaca i izmeriti njihov udeo u ukupnom engagement-u

```javascript
db.all_tweets.aggregate([
  // Filter out tweets without state information
  {
    $match: {
      state: { $ne: null, $ne: "" },
      user_followers_count: { $gt: 0 }
    }
  },
  
  // Group by user and state to get user totals
  {
    $group: {
      _id: {
        user_id: "$user_id",
        user_name: "$user_name",
        user_screen_name: "$user_screen_name",
        state: "$state",
        followers: "$user_followers_count"
      },
      user_tweet_count: { $sum: 1 },
      user_total_engagement: { $sum: "$total_engagement" },
      user_avg_engagement: { $avg: "$total_engagement" }
    }
  },
  
  // Group by state to get state-level statistics
  {
    $group: {
      _id: "$_id.state",
      users: {
        $push: {
          user_id: "$_id.user_id",
          user_name: "$_id.user_name",
          user_screen_name: "$_id.user_screen_name",
          followers: "$_id.followers",
          tweet_count: "$user_tweet_count",
          total_engagement: "$user_total_engagement",
          avg_engagement: "$user_avg_engagement"
        }
      },
      state_total_tweets: { $sum: "$user_tweet_count" },
      state_total_engagement: { $sum: "$user_total_engagement" }
    }
  },
  
  // Sort users within each state by followers descending and take top 10
  {
    $addFields: {
      top_influencers: {
        $slice: [
          {
            $sortArray: {
              input: "$users",
              sortBy: { followers: -1 }
            }
          },
          10
        ]
      }
    }
  },
  
  // Calculate influencer statistics
  {
    $addFields: {
      top_influencer_engagement: {
        $sum: "$top_influencers.total_engagement"
      },
      top_influencer_tweets: {
        $sum: "$top_influencers.tweet_count"
      },
      influencer_engagement_share: {
        $divide: [
          { $sum: "$top_influencers.total_engagement" },
          "$state_total_engagement"
        ]
      },
      influencer_tweet_share: {
        $divide: [
          { $sum: "$top_influencers.tweet_count" },
          "$state_total_tweets"  
        ]
      }
    }
  },
  
  // Sort by total engagement descending
  {
    $sort: { state_total_engagement: -1 }
  },
  
  // Format output
  {
    $project: {
      _id: 0,
      state: "$_id",
      state_total_tweets: 1,
      state_total_engagement: 1,
      influencer_engagement_share: { $round: [{ $multiply: ["$influencer_engagement_share", 100] }, 2] },
      influencer_tweet_share: { $round: [{ $multiply: ["$influencer_tweet_share", 100] }, 2] },
      top_influencers: {
        $map: {
          input: "$top_influencers",
          as: "influencer",
          in: {
            user_name: "$$influencer.user_name",
            user_screen_name: "$$influencer.user_screen_name", 
            followers: "$$influencer.followers",
            tweet_count: "$$influencer.tweet_count",
            total_engagement: "$$influencer.total_engagement",
            avg_engagement: { $round: ["$$influencer.avg_engagement", 2] }
          }
        }
      }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./5.PNG?raw=true "Rezultat upita")