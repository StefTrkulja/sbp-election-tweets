# Upiti - Stefan (Optimized V2)

### 1. Trend na dan izbora po swing state - Za svaku swing državu (FL, PA, MI, WI, AZ, GA, NC) prikazati broj tvitova po satu 3.11.2020 i istaknuti pikove aktivnosti

```javascript
// Optimized with compound index: election_day_swing_state_hour
db.all_tweets.aggregate([
  // Filter for election day and swing states - uses compound index
  {
    $match: {
      is_election_day: true,
      state_code: { $in: ["FL", "PA", "MI", "WI", "AZ", "GA", "NC"] }
    }
  },
  
  // Group by state and hour - optimized grouping
  {
    $group: {
      _id: {
        state: "$state_code",
        hour: "$hour"
      },
      tweet_count: { $sum: 1 },
      total_engagement: { $sum: "$total_engagement" },
      avg_engagement: { $avg: "$total_engagement" },
      max_engagement: { $max: "$total_engagement" }
    }
  },
  
  // Sort by state and hour - can use index
  {
    $sort: {
      "_id.state": 1,
      "_id.hour": 1
    }
  },
  
  // Reshape output with additional insights
  {
    $project: {
      _id: 0,
      state: "$_id.state",
      hour: "$_id.hour",
      tweet_count: 1,
      avg_engagement: { $round: ["$avg_engagement", 2] },
      max_engagement: 1,
      engagement_intensity: { 
        $round: [{ $divide: ["$total_engagement", "$tweet_count"] }, 2] 
      }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./1.PNG?raw=true "Rezultat upita")

### 2. Election Day spike - Uporediti ukupan broj tvitova i prosečan engagement na 3.11.2020 sa prosekom prethodnih dana

```javascript
// Optimized with index: created_date_election_day
db.all_tweets.aggregate([
  // Filter for relevant time period - uses date index
  {
    $match: {
      created_at: {
        $gte: new Date("2020-10-25"),
        $lte: new Date("2020-11-10")
      }
    }
  },
  
  // Group by election day status and hour for detailed analysis
  {
    $group: {
      _id: {
        is_election_day: "$is_election_day",
        hour: "$hour"
      },
      tweet_count: { $sum: 1 },
      avg_engagement: { $avg: "$total_engagement" },
      total_engagement: { $sum: "$total_engagement" }
    }
  },
  
  // Group by election day vs other days
  {
    $group: {
      _id: "$_id.is_election_day",
      total_tweets: { $sum: "$tweet_count" },
      total_engagement: { $sum: "$total_engagement" },
      avg_hourly_tweets: { $avg: "$tweet_count" },
      avg_hourly_engagement: { $avg: "$avg_engagement" },
      peak_hour_tweets: { $max: "$tweet_count" },
      hours_analyzed: { $sum: 1 }
    }
  },
  
  // Sort to show election day first
  {
    $sort: { "_id": -1 }
  },
  
  // Enhanced output with spike calculations
  {
    $project: {
      _id: 0,
      day_type: {
        $cond: {
          if: { $eq: ["$_id", true] },
          then: "Election Day (Nov 3)",
          else: "Other Days (Oct 25 - Nov 10)"
        }
      },
      total_tweets: 1,
      total_engagement: 1,
      avg_hourly_tweets: { $round: ["$avg_hourly_tweets", 2] },
      avg_hourly_engagement: { $round: ["$avg_hourly_engagement", 2] },
      peak_hour_tweets: 1,
      hours_analyzed: 1,
      engagement_per_tweet: { 
        $round: [{ $divide: ["$total_engagement", "$total_tweets"] }, 2] 
      }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./2.PNG?raw=true "Rezultat upita")

### 3. Cross-continent vibe - Porediti kontinentima prosečan engagement i udeo tvitova (North America, Europe, South America, itd.)

```javascript
// Optimized with index: continent_engagement
db.all_tweets.aggregate([
  // Filter out tweets without continent - uses index
  {
    $match: {
      continent: { $exists: true, $ne: null, $ne: "" }
    }
  },
  
  // Group by continent - optimized with index
  {
    $group: {
      _id: "$continent",
      tweet_count: { $sum: 1 },
      total_engagement: { $sum: "$total_engagement" },
      avg_engagement: { $avg: "$total_engagement" },
      avg_likes: { $avg: "$likes" },
      avg_retweets: { $avg: "$retweet_count" },
      max_engagement: { $max: "$total_engagement" },
      unique_users: { $addToSet: "$user_id" },
      trump_tweets: { $sum: { $cond: [{ $eq: ["$candidate", "Trump"] }, 1, 0] } },
      biden_tweets: { $sum: { $cond: [{ $eq: ["$candidate", "Biden"] }, 1, 0] } }
    }
  },
  
  // Add calculated fields with optimized operations
  {
    $addFields: {
      unique_user_count: { $size: "$unique_users" },
      engagement_per_tweet: { $divide: ["$total_engagement", "$tweet_count"] },
      tweets_per_user: { $divide: ["$tweet_count", { $size: "$unique_users" }] },
      trump_biden_ratio: { 
        $round: [{ $divide: ["$trump_tweets", { $add: ["$biden_tweets", 1] }] }, 2] 
      }
    }
  },
  
  // Single lookup for total calculation
  {
    $lookup: {
      from: "all_tweets",
      pipeline: [
        { $match: { continent: { $exists: true, $ne: null, $ne: "" } } },
        { $group: { _id: null, total: { $sum: 1 }, total_engagement: { $sum: "$total_engagement" } } }
      ],
      as: "totals"
    }
  },
  
  // Add percentage calculations
  {
    $addFields: {
      total_tweets_global: { $arrayElemAt: ["$totals.total", 0] },
      total_engagement_global: { $arrayElemAt: ["$totals.total_engagement", 0] },
      percentage_of_tweets: {
        $multiply: [
          { $divide: ["$tweet_count", { $arrayElemAt: ["$totals.total", 0] }] },
          100
        ]
      },
      percentage_of_engagement: {
        $multiply: [
          { $divide: ["$total_engagement", { $arrayElemAt: ["$totals.total_engagement", 0] }] },
          100
        ]
      }
    }
  },
  
  // Sort by total engagement descending
  {
    $sort: { total_engagement: -1 }
  },
  
  // Enhanced output format
  {
    $project: {
      _id: 0,
      continent: "$_id",
      tweet_count: 1,
      percentage_of_tweets: { $round: ["$percentage_of_tweets", 2] },
      total_engagement: 1,
      percentage_of_engagement: { $round: ["$percentage_of_engagement", 2] },
      avg_engagement: { $round: ["$avg_engagement", 2] },
      engagement_per_tweet: { $round: ["$engagement_per_tweet", 2] },
      unique_users: "$unique_user_count",
      tweets_per_user: { $round: ["$tweets_per_user", 2] },
      trump_tweets: 1,
      biden_tweets: 1,
      trump_biden_ratio: 1,
      max_single_tweet_engagement: "$max_engagement"
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./3.PNG?raw=true "Rezultat upita")

### 4. City heatmap - Rangirati gradove po broju tvitova i prosečnom engagement-u i prikazati kao heatmap/karte

```javascript
// Optimized with compound index: city_location_engagement
db.all_tweets.aggregate([
  // Filter cities with coordinates - uses index
  {
    $match: {
      city: { $exists: true, $ne: null, $ne: "" },
      lat: { $exists: true, $ne: null },
      long: { $exists: true, $ne: null }
    }
  },
  
  // Group by city with location data - optimized grouping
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
      total_engagement: { $sum: "$total_engagement" },
      avg_engagement: { $avg: "$total_engagement" },
      max_engagement: { $max: "$total_engagement" },
      unique_users: { $addToSet: "$user_id" },
      trump_tweets: { $sum: { $cond: [{ $eq: ["$candidate", "Trump"] }, 1, 0] } },
      biden_tweets: { $sum: { $cond: [{ $eq: ["$candidate", "Biden"] }, 1, 0] } },
      avg_followers: { $avg: "$user_followers_count" }
    }
  },
  
  // Add calculated metrics
  {
    $addFields: {
      unique_user_count: { $size: "$unique_users" },
      engagement_intensity: { $divide: ["$total_engagement", "$tweet_count"] },
      user_activity_ratio: { $divide: ["$tweet_count", { $size: "$unique_users" }] },
      political_lean: {
        $cond: {
          if: { $gt: ["$trump_tweets", "$biden_tweets"] },
          then: "Trump-leaning",
          else: { $cond: [{ $gt: ["$biden_tweets", "$trump_tweets"] }, "Biden-leaning", "Neutral"] }
        }
      },
      dominance_ratio: {
        $divide: [
          { $max: ["$trump_tweets", "$biden_tweets"] },
          { $add: ["$trump_tweets", "$biden_tweets"] }
        ]
      }
    }
  },
  
  // Filter for significant activity (minimum 5 tweets)
  {
    $match: {
      tweet_count: { $gte: 5 }
    }
  },
  
  // Sort by engagement intensity
  {
    $sort: { engagement_intensity: -1 }
  },
  
  // Limit to top 100 cities
  { $limit: 100 },
  
  // Format for heatmap visualization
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
      metrics: {
        tweet_count: "$tweet_count",
        total_engagement: "$total_engagement",
        avg_engagement: { $round: ["$avg_engagement", 2] },
        engagement_intensity: { $round: ["$engagement_intensity", 2] },
        max_engagement: "$max_engagement"
      },
      user_stats: {
        unique_users: "$unique_user_count",
        user_activity_ratio: { $round: ["$user_activity_ratio", 2] },
        avg_followers: { $round: ["$avg_followers", 0] }
      },
      political_analysis: {
        trump_tweets: "$trump_tweets",
        biden_tweets: "$biden_tweets",
        political_lean: "$political_lean",
        dominance_ratio: { $round: ["$dominance_ratio", 2] }
      }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./4.PNG?raw=true "Rezultat upita")

### 5. Influenseri po državama - U svakoj državi izdvojiti top naloge po broju pratilaca i izmeriti njihov udeo u ukupnom engagement-u

```javascript
// Optimized with compound index: state_user_followers
db.all_tweets.aggregate([
  // Filter for states with follower data - uses index
  {
    $match: {
      state: { $exists: true, $ne: null, $ne: "" },
      user_followers_count: { $gt: 0 }
    }
  },
  
  // Group by user within state - optimized with index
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
      user_avg_engagement: { $avg: "$total_engagement" },
      user_max_engagement: { $max: "$total_engagement" }
    }
  },
  
  // Group by state with user arrays
  {
    $group: {
      _id: "$_id.state",
      all_users: {
        $push: {
          user_id: "$_id.user_id",
          user_name: "$_id.user_name",
          user_screen_name: "$_id.user_screen_name",
          followers: "$_id.followers",
          tweet_count: "$user_tweet_count",
          total_engagement: "$user_total_engagement",
          avg_engagement: "$user_avg_engagement",
          max_engagement: "$user_max_engagement",
          engagement_per_follower: { 
            $divide: ["$user_total_engagement", "$_id.followers"] 
          }
        }
      },
      state_total_tweets: { $sum: "$user_tweet_count" },
      state_total_engagement: { $sum: "$user_total_engagement" },
      state_user_count: { $sum: 1 }
    }
  },
  
  // Sort users and extract top influencers more efficiently
  {
    $addFields: {
      sorted_by_followers: {
        $sortArray: {
          input: "$all_users",
          sortBy: { followers: -1 }
        }
      },
      sorted_by_engagement: {
        $sortArray: {
          input: "$all_users",
          sortBy: { total_engagement: -1 }
        }
      }
    }
  },
  
  // Extract top performers
  {
    $addFields: {
      top_10_by_followers: { $slice: ["$sorted_by_followers", 10] },
      top_10_by_engagement: { $slice: ["$sorted_by_engagement", 10] },
      top_follower_engagement: {
        $sum: {
          $slice: [
            { $map: { input: "$sorted_by_followers", as: "user", in: "$$user.total_engagement" } },
            10
          ]
        }
      },
      top_follower_tweets: {
        $sum: {
          $slice: [
            { $map: { input: "$sorted_by_followers", as: "user", in: "$$user.tweet_count" } },
            10
          ]
        }
      }
    }
  },
  
  // Calculate influence metrics
  {
    $addFields: {
      follower_influence_share: {
        $multiply: [
          { $divide: ["$top_follower_engagement", "$state_total_engagement"] },
          100
        ]
      },
      follower_tweet_share: {
        $multiply: [
          { $divide: ["$top_follower_tweets", "$state_total_tweets"] },
          100
        ]
      }
    }
  },
  
  // Sort states by total engagement
  {
    $sort: { state_total_engagement: -1 }
  },
  
  // Format comprehensive output
  {
    $project: {
      _id: 0,
      state: "$_id",
      state_overview: {
        total_users: "$state_user_count",
        total_tweets: "$state_total_tweets",
        total_engagement: "$state_total_engagement",
        avg_engagement_per_user: { 
          $round: [{ $divide: ["$state_total_engagement", "$state_user_count"] }, 2] 
        }
      },
      influence_analysis: {
        top_10_engagement_share: { $round: ["$follower_influence_share", 2] },
        top_10_tweet_share: { $round: ["$follower_tweet_share", 2] }
      },
      top_influencers_by_followers: {
        $map: {
          input: { $slice: ["$top_10_by_followers", 5] },
          as: "user",
          in: {
            name: "$$user.user_name",
            screen_name: "$$user.user_screen_name",
            followers: "$$user.followers",
            tweets: "$$user.tweet_count",
            total_engagement: "$$user.total_engagement",
            avg_engagement: { $round: ["$$user.avg_engagement", 2] },
            engagement_per_follower: { $round: ["$$user.engagement_per_follower", 4] }
          }
        }
      },
      top_performers_by_engagement: {
        $map: {
          input: { $slice: ["$top_10_by_engagement", 3] },
          as: "user",
          in: {
            name: "$$user.user_name",
            screen_name: "$$user.user_screen_name",
            followers: "$$user.followers",
            total_engagement: "$$user.total_engagement",
            max_single_tweet: "$$user.max_engagement"
          }
        }
      }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./5.PNG?raw=true "Rezultat upita")