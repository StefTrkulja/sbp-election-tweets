# Upiti - Boris (V1 - Unoptimized, Raw Data)

### 1. Profesionalci u tech-u - Filtrirati naloge sa "engineer/developer/scientist" u opisu i uporediti njihov prosečan engagement sa ostalima

```javascript
// V1 - Works with raw trump_tweets and biden_tweets collections, no precalculated fields
db.trump_tweets.aggregate([
  // Filter out tweets without user description
  {
    $match: {
      user_description: { $ne: null, $ne: "" }
    }
  },
  
  // Add tech professional identification and calculate engagement
  {
    $addFields: {
      is_tech_professional: {
        $regexMatch: {
          input: { $toLower: "$user_description" },
          regex: "engineer|developer|scientist|programmer|software|coder|tech|data scientist|machine learning|artificial intelligence|ai|ml|backend|frontend|fullstack|devops|sysadmin|database administrator|dba|architect|qa|quality assurance"
        }
      },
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
            user_description: { $ne: null, $ne: "" }
          }
        },
        {
          $addFields: {
            is_tech_professional: {
              $regexMatch: {
                input: { $toLower: "$user_description" },
                regex: "engineer|developer|scientist|programmer|software|coder|tech|data scientist|machine learning|artificial intelligence|ai|ml|backend|frontend|fullstack|devops|sysadmin|database administrator|dba|architect|qa|quality assurance"
              }
            },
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
  
  // Group by tech professional status
  {
    $group: {
      _id: "$is_tech_professional",
      tweet_count: { $sum: 1 },
      avg_engagement: { $avg: "$engagement" },
      avg_likes: { $avg: { $toDouble: { $ifNull: ["$likes", 0] } } },
      avg_retweets: { $avg: { $toDouble: { $ifNull: ["$retweet_count", 0] } } },
      total_engagement: { $sum: "$engagement" },
      unique_users: { $addToSet: "$user_id" },
      avg_followers: { $avg: { $toDouble: { $ifNull: ["$user_followers_count", 0] } } }
    }
  },
  
  // Add calculated fields
  {
    $addFields: {
      unique_user_count: { $size: "$unique_users" },
      engagement_per_tweet: {
        $divide: ["$total_engagement", "$tweet_count"]
      },
      tweets_per_user: {
        $divide: ["$tweet_count", { $size: "$unique_users" }]
      }
    }
  },
  
  // Sort by tech professional status (tech first)
  {
    $sort: { "_id": -1 }
  },
  
  // Format output
  {
    $project: {
      _id: 0,
      user_type: {
        $cond: {
          if: { $eq: ["$_id", true] },
          then: "Tech Professionals",
          else: "Other Users"
        }
      },
      tweet_count: 1,
      unique_users: "$unique_user_count",
      avg_engagement: { $round: ["$avg_engagement", 2] },
      avg_likes: { $round: ["$avg_likes", 2] },
      avg_retweets: { $round: ["$avg_retweets", 2] },
      engagement_per_tweet: { $round: ["$engagement_per_tweet", 2] },
      tweets_per_user: { $round: ["$tweets_per_user", 2] },
      avg_followers: { $round: ["$avg_followers", 0] }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./1.PNG?raw=true "Rezultat upita")

### 2. Influenceri vs. obični građani - Podeliti autore prema opisu profila (influencer/blogger/youtuber/creator vs. ostali) i uporediti udeo tvitova i udeo u ukupnom engagement-u

```javascript
// V1 - Raw data processing from both collections without precalculated fields
db.trump_tweets.aggregate([
  // Filter out tweets without user description
  {
    $match: {
      user_description: { $ne: null, $ne: "" }
    }
  },
  
  // Add influencer identification and calculate engagement
  {
    $addFields: {
      is_influencer: {
        $regexMatch: {
          input: { $toLower: "$user_description" },
          regex: "influencer|blogger|youtuber|creator|content creator|social media|vlogger|podcaster|streamer|host|journalist|reporter|writer|author|celebrity|public figure|personality|brand ambassador"
        }
      },
      engagement: {
        $add: [
          { $toDouble: { $ifNull: ["$likes", 0] } },
          { $toDouble: { $ifNull: ["$retweet_count", 0] } }
        ]
      }
    }
  },
  
  // Union with Biden tweets
  {
    $unionWith: {
      coll: "biden_tweets",
      pipeline: [
        {
          $match: {
            user_description: { $ne: null, $ne: "" }
          }
        },
        {
          $addFields: {
            is_influencer: {
              $regexMatch: {
                input: { $toLower: "$user_description" },
                regex: "influencer|blogger|youtuber|creator|content creator|social media|vlogger|podcaster|streamer|host|journalist|reporter|writer|author|celebrity|public figure|personality|brand ambassador"
              }
            },
            engagement: {
              $add: [
                { $toDouble: { $ifNull: ["$likes", 0] } },
                { $toDouble: { $ifNull: ["$retweet_count", 0] } }
              ]
            }
          }
        }
      ]
    }
  },
  
  // Group by influencer status
  {
    $group: {
      _id: "$is_influencer",
      tweet_count: { $sum: 1 },
      total_engagement: { $sum: "$engagement" },
      avg_engagement: { $avg: "$engagement" },
      avg_likes: { $avg: { $toDouble: { $ifNull: ["$likes", 0] } } },
      avg_retweets: { $avg: { $toDouble: { $ifNull: ["$retweet_count", 0] } } },
      unique_users: { $addToSet: "$user_id" },
      avg_followers: { $avg: { $toDouble: { $ifNull: ["$user_followers_count", 0] } } }
    }
  },
  
  // Add calculated fields without lookup (simplified for V1)
  {
    $addFields: {
      unique_user_count: { $size: "$unique_users" },
      engagement_per_tweet: {
        $divide: ["$total_engagement", "$tweet_count"]
      },
      tweets_per_user: {
        $divide: ["$tweet_count", { $size: "$unique_users" }]
      }
    }
  },
  
  // Sort by influencer status (influencers first)
  {
    $sort: { "_id": -1 }
  },
  
  // Format output
  {
    $project: {
      _id: 0,
      user_type: {
        $cond: {
          if: { $eq: ["$_id", true] },
          then: "Influencers/Creators",
          else: "Regular Users"
        }
      },
      tweet_count: 1,
      total_engagement: 1,
      unique_users: "$unique_user_count",
      avg_engagement: { $round: ["$avg_engagement", 2] },
      engagement_per_tweet: { $round: ["$engagement_per_tweet", 2] },
      tweets_per_user: { $round: ["$tweets_per_user", 2] },
      avg_followers: { $round: ["$avg_followers", 0] }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./2.PNG?raw=true "Rezultat upita")

### 3. Da li "influencer/blogger/youtuber" profili imaju veći engagement? - Izmeriti prosečan engagement po tvitu za autore sa tim titulama u opisu naspram naloga bez titula

```javascript
// V1 - Raw data analysis without precalculated fields
db.trump_tweets.aggregate([
  // Filter out tweets without user description
  {
    $match: {
      user_description: { $ne: null, $ne: "" }
    }
  },
  
  // Add self-labeling identification and calculate engagement
  {
    $addFields: {
      has_influencer_title: {
        $regexMatch: {
          input: { $toLower: "$user_description" },
          regex: "\\binfluencer\\b|\\bblogger\\b|\\byoutuber\\b|\\bcreator\\b"
        }
      },
      engagement: {
        $add: [
          { $toDouble: { $ifNull: ["$likes", 0] } },
          { $toDouble: { $ifNull: ["$retweet_count", 0] } }
        ]
      }
    }
  },
  
  // Union with Biden tweets
  {
    $unionWith: {
      coll: "biden_tweets",
      pipeline: [
        {
          $match: {
            user_description: { $ne: null, $ne: "" }
          }
        },
        {
          $addFields: {
            has_influencer_title: {
              $regexMatch: {
                input: { $toLower: "$user_description" },
                regex: "\\binfluencer\\b|\\bblogger\\b|\\byoutuber\\b|\\bcreator\\b"
              }
            },
            engagement: {
              $add: [
                { $toDouble: { $ifNull: ["$likes", 0] } },
                { $toDouble: { $ifNull: ["$retweet_count", 0] } }
              ]
            }
          }
        }
      ]
    }
  },
  
  // Group by user to get per-user statistics first
  {
    $group: {
      _id: {
        user_id: "$user_id",
        user_name: "$user_name",
        has_title: "$has_influencer_title",
        followers: { $toDouble: { $ifNull: ["$user_followers_count", 0] } }
      },
      user_tweet_count: { $sum: 1 },
      user_total_engagement: { $sum: "$engagement" },
      user_avg_engagement: { $avg: "$engagement" },
      user_avg_likes: { $avg: { $toDouble: { $ifNull: ["$likes", 0] } } },
      user_avg_retweets: { $avg: { $toDouble: { $ifNull: ["$retweet_count", 0] } } }
    }
  },
  
  // Group by title status
  {
    $group: {
      _id: "$_id.has_title",
      user_count: { $sum: 1 },
      total_tweets: { $sum: "$user_tweet_count" },
      total_engagement: { $sum: "$user_total_engagement" },
      avg_engagement_per_tweet: { $avg: "$user_avg_engagement" },
      avg_tweets_per_user: { $avg: "$user_tweet_count" },
      avg_followers: { $avg: "$_id.followers" },
      avg_likes_per_tweet: { $avg: "$user_avg_likes" },
      avg_retweets_per_tweet: { $avg: "$user_avg_retweets" }
    }
  },
  
  // Sort by title status (with titles first)
  {
    $sort: { "_id": -1 }
  },
  
  // Format output
  {
    $project: {
      _id: 0,
      user_type: {
        $cond: {
          if: { $eq: ["$_id", true] },
          then: "Self-Labeled Influencers",
          else: "Users Without Titles"
        }
      },
      user_count: 1,
      total_tweets: 1,
      avg_engagement_per_tweet: { $round: ["$avg_engagement_per_tweet", 2] },
      avg_tweets_per_user: { $round: ["$avg_tweets_per_user", 2] },
      avg_followers: { $round: ["$avg_followers", 0] },
      avg_likes_per_tweet: { $round: ["$avg_likes_per_tweet", 2] },
      avg_retweets_per_tweet: { $round: ["$avg_retweets_per_tweet", 2] }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./3.PNG?raw=true "Rezultat upita")

### 4. "Stari" vs. "novi" nalozi - engagement razlika - Grupisati autore po datumu pridruživanja (pre 2016, 2016–2019, 2020+) i uporediti prosečne lajkove i retvitove

```javascript
// V1 - Raw data processing without precalculated account age fields
db.trump_tweets.aggregate([
  // Filter for valid join dates and convert to date
  {
    $addFields: {
      user_join_date_parsed: { $dateFromString: { dateString: "$user_join_date", onError: null } }
    }
  },
  {
    $match: {
      user_join_date_parsed: { $ne: null }
    }
  },
  
  // Add account age categorization and calculate engagement
  {
    $addFields: {
      join_year: { $year: "$user_join_date_parsed" },
      account_age_category: {
        $switch: {
          branches: [
            { 
              case: { $lt: [{ $year: "$user_join_date_parsed" }, 2016] }, 
              then: "Veterans (Pre-2016)" 
            },
            { 
              case: { 
                $and: [
                  { $gte: [{ $year: "$user_join_date_parsed" }, 2016] }, 
                  { $lt: [{ $year: "$user_join_date_parsed" }, 2020] }
                ] 
              }, 
              then: "Established (2016-2019)" 
            },
            { 
              case: { $gte: [{ $year: "$user_join_date_parsed" }, 2020] }, 
              then: "Newcomers (2020+)" 
            }
          ],
          default: "Unknown"
        }
      },
      engagement: {
        $add: [
          { $toDouble: { $ifNull: ["$likes", 0] } },
          { $toDouble: { $ifNull: ["$retweet_count", 0] } }
        ]
      }
    }
  },
  
  // Union with Biden tweets
  {
    $unionWith: {
      coll: "biden_tweets",
      pipeline: [
        {
          $addFields: {
            user_join_date_parsed: { $dateFromString: { dateString: "$user_join_date", onError: null } }
          }
        },
        {
          $match: {
            user_join_date_parsed: { $ne: null }
          }
        },
        {
          $addFields: {
            join_year: { $year: "$user_join_date_parsed" },
            account_age_category: {
              $switch: {
                branches: [
                  { 
                    case: { $lt: [{ $year: "$user_join_date_parsed" }, 2016] }, 
                    then: "Veterans (Pre-2016)" 
                  },
                  { 
                    case: { 
                      $and: [
                        { $gte: [{ $year: "$user_join_date_parsed" }, 2016] }, 
                        { $lt: [{ $year: "$user_join_date_parsed" }, 2020] }
                      ] 
                    }, 
                    then: "Established (2016-2019)" 
                  },
                  { 
                    case: { $gte: [{ $year: "$user_join_date_parsed" }, 2020] }, 
                    then: "Newcomers (2020+)" 
                  }
                ],
                default: "Unknown"
              }
            },
            engagement: {
              $add: [
                { $toDouble: { $ifNull: ["$likes", 0] } },
                { $toDouble: { $ifNull: ["$retweet_count", 0] } }
              ]
            }
          }
        }
      ]
    }
  },
  
  // Group by user first for accurate per-user statistics
  {
    $group: {
      _id: {
        user_id: "$user_id",
        category: "$account_age_category",
        join_year: "$join_year",
        followers: { $toDouble: { $ifNull: ["$user_followers_count", 0] } }
      },
      user_tweet_count: { $sum: 1 },
      user_total_likes: { $sum: { $toDouble: { $ifNull: ["$likes", 0] } } },
      user_total_retweets: { $sum: { $toDouble: { $ifNull: ["$retweet_count", 0] } } },
      user_total_engagement: { $sum: "$engagement" },
      user_avg_likes: { $avg: { $toDouble: { $ifNull: ["$likes", 0] } } },
      user_avg_retweets: { $avg: { $toDouble: { $ifNull: ["$retweet_count", 0] } } },
      user_avg_engagement: { $avg: "$engagement" }
    }
  },
  
  // Group by account age category
  {
    $group: {
      _id: "$_id.category",
      user_count: { $sum: 1 },
      total_tweets: { $sum: "$user_tweet_count" },
      avg_likes_per_tweet: { $avg: "$user_avg_likes" },
      avg_retweets_per_tweet: { $avg: "$user_avg_retweets" },
      avg_engagement_per_tweet: { $avg: "$user_avg_engagement" },
      avg_tweets_per_user: { $avg: "$user_tweet_count" },
      avg_followers: { $avg: "$_id.followers" }
    }
  },
  
  // Sort by category order (chronological)
  {
    $sort: {
      "_id": 1
    }
  },
  
  // Format output
  {
    $project: {
      _id: 0,
      account_category: "$_id",
      user_count: 1,
      total_tweets: 1,
      avg_tweets_per_user: { $round: ["$avg_tweets_per_user", 2] },
      avg_likes_per_tweet: { $round: ["$avg_likes_per_tweet", 2] },
      avg_retweets_per_tweet: { $round: ["$avg_retweets_per_tweet", 2] },
      avg_engagement_per_tweet: { $round: ["$avg_engagement_per_tweet", 2] },
      avg_followers: { $round: ["$avg_followers", 0] }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./4.PNG?raw=true "Rezultat upita")

### 5. Engagement fejk vs. real (lokacija) - Porediti prosečan engagement naloga sa konzistentnom lokacijom naspram naloga sa kontradikcijama

```javascript
// V1 - Raw data location consistency analysis without precalculated fields
db.trump_tweets.aggregate([
  // Filter for tweets with any location data
  {
    $match: {
      $or: [
        { user_location: { $ne: null, $ne: "" } },
        { city: { $ne: null, $ne: "" } },
        { state: { $ne: null, $ne: "" } },
        { country: { $ne: null, $ne: "" } },
        { lat: { $exists: true, $ne: null } },
        { long: { $exists: true, $ne: null } }
      ]
    }
  },
  
  // Enhanced location consistency analysis and engagement calculation
  {
    $addFields: {
      has_user_location: { 
        $and: [
          { $ne: ["$user_location", null] },
          { $ne: ["$user_location", ""] }
        ]
      },
      has_extracted_city: { $ne: ["$city", null] },
      has_extracted_state: { $ne: ["$state", null] },
      has_extracted_country: { $ne: ["$country", null] },
      has_coordinates: {
        $and: [
          { $ne: ["$lat", null] },
          { $ne: ["$long", null] }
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
  
  // Calculate location completeness and consistency
  {
    $addFields: {
      location_completeness_score: {
        $add: [
          { $cond: ["$has_user_location", 1, 0] },
          { $cond: ["$has_extracted_city", 1, 0] },
          { $cond: ["$has_extracted_state", 1, 0] },
          { $cond: ["$has_extracted_country", 1, 0] },
          { $cond: ["$has_coordinates", 1, 0] }
        ]
      }
    }
  },
  
  {
    $addFields: {
      is_location_trustworthy: {
        $gte: ["$location_completeness_score", 3]
      }
    }
  },
  
  // Union with Biden tweets
  {
    $unionWith: {
      coll: "biden_tweets",
      pipeline: [
        {
          $match: {
            $or: [
              { user_location: { $ne: null, $ne: "" } },
              { city: { $ne: null, $ne: "" } },
              { state: { $ne: null, $ne: "" } },
              { country: { $ne: null, $ne: "" } },
              { lat: { $exists: true, $ne: null } },
              { long: { $exists: true, $ne: null } }
            ]
          }
        },
        {
          $addFields: {
            has_user_location: { 
              $and: [
                { $ne: ["$user_location", null] },
                { $ne: ["$user_location", ""] }
              ]
            },
            has_extracted_city: { $ne: ["$city", null] },
            has_extracted_state: { $ne: ["$state", null] },
            has_extracted_country: { $ne: ["$country", null] },
            has_coordinates: {
              $and: [
                { $ne: ["$lat", null] },
                { $ne: ["$long", null] }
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
          $addFields: {
            location_completeness_score: {
              $add: [
                { $cond: ["$has_user_location", 1, 0] },
                { $cond: ["$has_extracted_city", 1, 0] },
                { $cond: ["$has_extracted_state", 1, 0] },
                { $cond: ["$has_extracted_country", 1, 0] },
                { $cond: ["$has_coordinates", 1, 0] }
              ]
            }
          }
        },
        {
          $addFields: {
            is_location_trustworthy: {
              $gte: ["$location_completeness_score", 3]
            }
          }
        }
      ]
    }
  },
  
  // Group by user for accurate per-user statistics
  {
    $group: {
      _id: {
        user_id: "$user_id",
        is_trustworthy: "$is_location_trustworthy",
        followers: { $toDouble: { $ifNull: ["$user_followers_count", 0] } }
      },
      user_tweet_count: { $sum: 1 },
      user_total_engagement: { $sum: "$engagement" },
      user_avg_engagement: { $avg: "$engagement" },
      user_avg_likes: { $avg: { $toDouble: { $ifNull: ["$likes", 0] } } },
      user_avg_retweets: { $avg: { $toDouble: { $ifNull: ["$retweet_count", 0] } } }
    }
  },
  
  // Group by trustworthiness
  {
    $group: {
      _id: "$_id.is_trustworthy",
      user_count: { $sum: 1 },
      total_tweets: { $sum: "$user_tweet_count" },
      total_engagement: { $sum: "$user_total_engagement" },
      avg_engagement_per_tweet: { $avg: "$user_avg_engagement" },
      avg_likes_per_tweet: { $avg: "$user_avg_likes" },
      avg_retweets_per_tweet: { $avg: "$user_avg_retweets" },
      avg_tweets_per_user: { $avg: "$user_tweet_count" },
      avg_followers: { $avg: "$_id.followers" }
    }
  },
  
  // Sort by trustworthiness (trustworthy first)
  {
    $sort: { "_id": -1 }
  },
  
  // Format output
  {
    $project: {
      _id: 0,
      location_category: {
        $cond: {
          if: { $eq: ["$_id", true] },
          then: "Trustworthy Location Data (3+ fields)",
          else: "Incomplete/Inconsistent Location (<3 fields)"
        }
      },
      user_count: "$user_count",
      total_tweets: "$total_tweets",
      avg_tweets_per_user: { $round: ["$avg_tweets_per_user", 2] },
      avg_engagement_per_tweet: { $round: ["$avg_engagement_per_tweet", 2] },
      avg_likes_per_tweet: { $round: ["$avg_likes_per_tweet", 2] },
      avg_retweets_per_tweet: { $round: ["$avg_retweets_per_tweet", 2] },
      avg_followers: { $round: ["$avg_followers", 0] },
      total_engagement: "$total_engagement"
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./5.PNG?raw=true "Rezultat upita")