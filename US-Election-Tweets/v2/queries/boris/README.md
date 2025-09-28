# Upiti - Boris (Optimized V2)

### 1. Profesionalci u tech-u - Filtrirati naloge sa "engineer/developer/scientist" u opisu i uporediti njihov prosečan engagement sa ostalima

```javascript
// Optimized with text index: user_description_text
db.all_tweets.aggregate([
  // Filter out tweets without user description
  {
    $match: {
      user_description: { $exists: true, $ne: null, $ne: "" }
    }
  },
  
  // Add optimized tech professional identification using regex
  {
    $addFields: {
      is_tech_professional: {
        $regexMatch: {
          input: { $toLower: "$user_description" },
          regex: "engineer|developer|scientist|programmer|software|coder|tech(?!no)|data.scientist|machine.learning|artificial.intelligence|\\bai\\b|\\bml\\b|backend|frontend|fullstack|devops|sysadmin|database.administrator|\\bdba\\b|architect|\\bqa\\b|quality.assurance|cloud|kubernetes|docker|python|javascript|java|react|node",
          options: "i"
        }
      }
    }
  },
  
  // Group by user first to get accurate per-user statistics
  {
    $group: {
      _id: {
        user_id: "$user_id",
        is_tech: "$is_tech_professional",
        followers: "$user_followers_count"
      },
      user_tweet_count: { $sum: 1 },
      user_total_engagement: { $sum: "$total_engagement" },
      user_avg_engagement: { $avg: "$total_engagement" },
      user_avg_likes: { $avg: "$likes" },
      user_avg_retweets: { $avg: "$retweet_count" },
      user_max_engagement: { $max: "$total_engagement" }
    }
  },
  
  // Group by tech professional status
  {
    $group: {
      _id: "$_id.is_tech",
      user_count: { $sum: 1 },
      total_tweets: { $sum: "$user_tweet_count" },
      total_engagement: { $sum: "$user_total_engagement" },
      avg_engagement_per_tweet: { $avg: "$user_avg_engagement" },
      avg_likes_per_tweet: { $avg: "$user_avg_likes" },
      avg_retweets_per_tweet: { $avg: "$user_avg_retweets" },
      avg_tweets_per_user: { $avg: "$user_tweet_count" },
      avg_followers: { $avg: "$_id.followers" },
      max_user_engagement: { $max: "$user_total_engagement" },
      engagement_distribution: { $push: "$user_avg_engagement" },
      follower_distribution: { $push: "$_id.followers" }
    }
  },
  
  // Calculate additional insights
  {
    $addFields: {
      engagement_per_user: { $divide: ["$total_engagement", "$user_count"] },
      total_reach: { $multiply: ["$avg_followers", "$user_count"] }
    }
  },
  
  // Sort by tech professional status (tech first)
  {
    $sort: { "_id": -1 }
  },
  
  // Enhanced output format
  {
    $project: {
      _id: 0,
      user_type: {
        $cond: {
          if: { $eq: ["$_id", true] },
          then: "Tech Professionals",
          else: "Non-Tech Users"
        }
      },
      user_count: 1,
      total_tweets: 1,
      total_engagement: 1,
      avg_tweets_per_user: { $round: ["$avg_tweets_per_user", 2] },
      avg_engagement_per_tweet: { $round: ["$avg_engagement_per_tweet", 2] },
      avg_likes_per_tweet: { $round: ["$avg_likes_per_tweet", 2] },
      avg_retweets_per_tweet: { $round: ["$avg_retweets_per_tweet", 2] },
      avg_followers: { $round: ["$avg_followers", 0] },
      engagement_per_user: { $round: ["$engagement_per_user", 2] },
      estimated_total_reach: { $round: ["$total_reach", 0] },
      top_performer_engagement: "$max_user_engagement"
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./1.PNG?raw=true "Rezultat upita")

### 2. Influenceri vs. obični građani - Podeliti autore prema opisu profila (influencer/blogger/youtuber/creator vs. ostali) i uporediti udeo tvitova i udeo u ukupnom engagement-u

```javascript
// Optimized with text index and improved regex patterns
db.all_tweets.aggregate([
  // Filter for users with descriptions
  {
    $match: {
      user_description: { $exists: true, $ne: null, $ne: "" }
    }
  },
  
  // Optimized influencer identification with more precise patterns
  {
    $addFields: {
      is_influencer: {
        $regexMatch: {
          input: { $toLower: "$user_description" },
          regex: "\\binfluencer\\b|\\bblogger\\b|\\byoutuber\\b|\\bcreator\\b|content.creator|social.media.(?:manager|expert|strategist)|vlogger|podcaster|streamer|\\bhost\\b|journalist|reporter|\\bwriter\\b|\\bauthor\\b|\\bcelebrity\\b|public.figure|personality|brand.ambassador|\\bcoach\\b|consultant|speaker|\\bphotographer\\b",
          options: "i"
        }
      }
    }
  },
  
  // Group by user to get accurate per-user metrics
  {
    $group: {
      _id: {
        user_id: "$user_id",
        is_influencer: "$is_influencer",
        followers: "$user_followers_count",
        user_name: "$user_name"
      },
      user_tweet_count: { $sum: 1 },
      user_total_engagement: { $sum: "$total_engagement" },
      user_avg_engagement: { $avg: "$total_engagement" },
      user_max_engagement: { $max: "$total_engagement" }
    }
  },
  
  // Group by influencer status
  {
    $group: {
      _id: "$_id.is_influencer",
      user_count: { $sum: 1 },
      total_tweets: { $sum: "$user_tweet_count" },
      total_engagement: { $sum: "$user_total_engagement" },
      avg_engagement_per_tweet: { $avg: "$user_avg_engagement" },
      avg_tweets_per_user: { $avg: "$user_tweet_count" },
      avg_followers: { $avg: "$_id.followers" },
      max_single_user_engagement: { $max: "$user_total_engagement" },
      top_performers: {
        $push: {
          $cond: [
            { $gt: ["$user_total_engagement", 1000] },
            {
              user_name: "$_id.user_name",
              followers: "$_id.followers",
              total_engagement: "$user_total_engagement",
              avg_engagement: "$user_avg_engagement"
            },
            "$$REMOVE"
          ]
        }
      }
    }
  },
  
  // Get totals for percentage calculations
  {
    $lookup: {
      from: "all_tweets",
      pipeline: [
        { $match: { user_description: { $exists: true, $ne: null, $ne: "" } } },
        { $group: { _id: null, total_tweets: { $sum: 1 }, total_engagement: { $sum: "$total_engagement" } } }
      ],
      as: "totals"
    }
  },
  
  // Calculate shares and ratios
  {
    $addFields: {
      overall_total_tweets: { $arrayElemAt: ["$totals.total_tweets", 0] },
      overall_total_engagement: { $arrayElemAt: ["$totals.total_engagement", 0] },
      tweet_share: {
        $multiply: [
          { $divide: ["$total_tweets", { $arrayElemAt: ["$totals.total_tweets", 0] }] },
          100
        ]
      },
      engagement_share: {
        $multiply: [
          { $divide: ["$total_engagement", { $arrayElemAt: ["$totals.total_engagement", 0] }] },
          100
        ]
      },
      influence_efficiency: {
        $divide: [
          { $multiply: [{ $divide: ["$total_engagement", { $arrayElemAt: ["$totals.total_engagement", 0] }] }, 100] },
          { $multiply: [{ $divide: ["$user_count", { $add: ["$user_count", 1] }] }, 100] }
        ]
      },
      top_performers_count: { $size: "$top_performers" }
    }
  },
  
  // Sort by influencer status (influencers first)
  {
    $sort: { "_id": -1 }
  },
  
  // Comprehensive output format
  {
    $project: {
      _id: 0,
      user_type: {
        $cond: {
          if: { $eq: ["$_id", true] },
          then: "Influencers/Content Creators",
          else: "Regular Users"
        }
      },
      user_count: 1,
      total_tweets: 1,
      tweet_share_percentage: { $round: ["$tweet_share", 2] },
      total_engagement: 1,
      engagement_share_percentage: { $round: ["$engagement_share", 2] },
      avg_engagement_per_tweet: { $round: ["$avg_engagement_per_tweet", 2] },
      avg_tweets_per_user: { $round: ["$avg_tweets_per_user", 2] },
      avg_followers: { $round: ["$avg_followers", 0] },
      influence_efficiency_ratio: { $round: ["$influence_efficiency", 2] },
      high_performers_count: "$top_performers_count",
      max_single_user_engagement: "$max_single_user_engagement"
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./2.PNG?raw=true "Rezultat upita")

### 3. Da li "influencer/blogger/youtuber" profili imaju veći engagement? - Izmeriti prosečan engagement po tvitu za autore sa tim titulama u opisu naspram naloga bez titula

```javascript
// Optimized with precise title matching and statistical analysis
db.all_tweets.aggregate([
  // Filter for users with descriptions
  {
    $match: {
      user_description: { $exists: true, $ne: null, $ne: "" }
    }
  },
  
  // Precise self-labeling identification
  {
    $addFields: {
      has_influencer_title: {
        $regexMatch: {
          input: { $toLower: "$user_description" },
          regex: "\\b(influencer|blogger|youtuber|creator)\\b",
          options: "i"
        }
      }
    }
  },
  
  // Group by user for accurate per-user statistics
  {
    $group: {
      _id: {
        user_id: "$user_id",
        user_name: "$user_name",
        user_screen_name: "$user_screen_name",
        has_title: "$has_influencer_title",
        followers: "$user_followers_count"
      },
      user_tweet_count: { $sum: 1 },
      user_total_engagement: { $sum: "$total_engagement" },
      user_avg_engagement: { $avg: "$total_engagement" },
      user_avg_likes: { $avg: "$likes" },
      user_avg_retweets: { $avg: "$retweet_count" },
      user_max_engagement: { $max: "$total_engagement" }
    }
  },
  
  // Filter users with sufficient activity (at least 3 tweets)
  {
    $match: {
      user_tweet_count: { $gte: 3 }
    }
  },
  
  // Group by title status with detailed statistics
  {
    $group: {
      _id: "$_id.has_title",
      user_count: { $sum: 1 },
      total_tweets: { $sum: "$user_tweet_count" },
      total_engagement: { $sum: "$user_total_engagement" },
      avg_engagement_per_tweet: { $avg: "$user_avg_engagement" },
      median_engagement_per_tweet: {
        $median: { input: "$user_avg_engagement", method: "approximate" }
      },
      std_dev_engagement: { $stdDevPop: "$user_avg_engagement" },
      avg_likes_per_tweet: { $avg: "$user_avg_likes" },
      avg_retweets_per_tweet: { $avg: "$user_avg_retweets" },
      avg_tweets_per_user: { $avg: "$user_tweet_count" },
      avg_followers: { $avg: "$_id.followers" },
      high_engagement_users: {
        $sum: {
          $cond: [{ $gt: ["$user_avg_engagement", 10] }, 1, 0]
        }
      },
      top_performers: {
        $topN: {
          n: 5,
          sortBy: { user_avg_engagement: -1 },
          output: {
            user_name: "$_id.user_name",
            screen_name: "$_id.user_screen_name",
            followers: "$_id.followers",
            avg_engagement: "$user_avg_engagement",
            max_engagement: "$user_max_engagement"
          }
        }
      }
    }
  },
  
  // Add statistical comparisons
  {
    $addFields: {
      high_performer_rate: {
        $multiply: [
          { $divide: ["$high_engagement_users", "$user_count"] },
          100
        ]
      },
      engagement_per_follower: {
        $divide: ["$avg_engagement_per_tweet", { $add: ["$avg_followers", 1] }]
      }
    }
  },
  
  // Sort by title status (with titles first)
  {
    $sort: { "_id": -1 }
  },
  
  // Detailed statistical output
  {
    $project: {
      _id: 0,
      user_category: {
        $cond: {
          if: { $eq: ["$_id", true] },
          then: "Self-Labeled Influencers/Creators",
          else: "Users Without Influencer Labels"
        }
      },
      sample_size: "$user_count",
      total_tweets_analyzed: "$total_tweets",
      engagement_statistics: {
        mean_engagement_per_tweet: { $round: ["$avg_engagement_per_tweet", 2] },
        median_engagement_per_tweet: { $round: ["$median_engagement_per_tweet", 2] },
        std_deviation: { $round: ["$std_dev_engagement", 2] },
        avg_likes: { $round: ["$avg_likes_per_tweet", 2] },
        avg_retweets: { $round: ["$avg_retweets_per_tweet", 2] }
      },
      user_characteristics: {
        avg_tweets_per_user: { $round: ["$avg_tweets_per_user", 2] },
        avg_followers: { $round: ["$avg_followers", 0] },
        engagement_per_follower: { $round: [{ $multiply: ["$engagement_per_follower", 1000] }, 4] }
      },
      performance_metrics: {
        high_performers_count: "$high_engagement_users",
        high_performer_rate_percent: { $round: ["$high_performer_rate", 2] }
      },
      top_performers: "$top_performers"
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./3.PNG?raw=true "Rezultat upita")

### 4. "Stari" vs. "novi" nalozi - engagement razlika - Grupisati autore po datumu pridruživanja (pre 2016, 2016–2019, 2020+) i uporediti prosečne lajkove i retvitove

```javascript
// Optimized with index: user_join_date_id
db.all_tweets.aggregate([
  // Filter for valid join dates - uses index
  {
    $match: {
      user_join_date: { $exists: true, $ne: null, $ne: "" }
    }
  },
  
  // Add optimized account age categorization
  {
    $addFields: {
      join_year: { $year: "$user_join_date" },
      account_age_category: {
        $switch: {
          branches: [
            { 
              case: { $lt: [{ $year: "$user_join_date" }, 2016] }, 
              then: "Veterans (Pre-2016)" 
            },
            { 
              case: { 
                $and: [
                  { $gte: [{ $year: "$user_join_date" }, 2016] }, 
                  { $lt: [{ $year: "$user_join_date" }, 2020] }
                ] 
              }, 
              then: "Established (2016-2019)" 
            },
            { 
              case: { $gte: [{ $year: "$user_join_date" }, 2020] }, 
              then: "Newcomers (2020+)" 
            }
          ],
          default: "Unknown"
        }
      },
      account_age_years: {
        $divide: [
          { $subtract: [new Date("2020-11-03"), "$user_join_date"] },
          { $multiply: [365, 24, 60, 60, 1000] }
        ]
      }
    }
  },
  
  // Group by user first for accurate per-user statistics
  {
    $group: {
      _id: {
        user_id: "$user_id",
        category: "$account_age_category",
        join_year: "$join_year",
        account_age: "$account_age_years",
        followers: "$user_followers_count"
      },
      user_tweet_count: { $sum: 1 },
      user_total_likes: { $sum: "$likes" },
      user_total_retweets: { $sum: "$retweet_count" },
      user_total_engagement: { $sum: "$total_engagement" },
      user_avg_likes: { $avg: "$likes" },
      user_avg_retweets: { $avg: "$retweet_count" },
      user_avg_engagement: { $avg: "$total_engagement" },
      user_max_engagement: { $max: "$total_engagement" }
    }
  },
  
  // Group by account age category with comprehensive statistics
  {
    $group: {
      _id: "$_id.category",
      user_count: { $sum: 1 },
      total_tweets: { $sum: "$user_tweet_count" },
      avg_likes_per_tweet: { $avg: "$user_avg_likes" },
      median_likes_per_tweet: {
        $median: { input: "$user_avg_likes", method: "approximate" }
      },
      avg_retweets_per_tweet: { $avg: "$user_avg_retweets" },
      median_retweets_per_tweet: {
        $median: { input: "$user_avg_retweets", method: "approximate" }
      },
      avg_engagement_per_tweet: { $avg: "$user_avg_engagement" },
      avg_tweets_per_user: { $avg: "$user_tweet_count" },
      avg_followers: { $avg: "$_id.followers" },
      avg_account_age: { $avg: "$_id.account_age" },
      engagement_leaders: {
        $sum: {
          $cond: [{ $gt: ["$user_avg_engagement", 20] }, 1, 0]
        }
      },
      power_users: {
        $sum: {
          $cond: [{ $gt: ["$user_tweet_count", 50] }, 1, 0]
        }
      },
      top_performers: {
        $topN: {
          n: 3,
          sortBy: { user_avg_engagement: -1 },
          output: {
            join_year: "$_id.join_year",
            followers: "$_id.followers",
            tweets: "$user_tweet_count",
            avg_engagement: "$user_avg_engagement",
            account_age_years: { $round: ["$_id.account_age", 1] }
          }
        }
      }
    }
  },
  
  // Add performance ratios and insights
  {
    $addFields: {
      engagement_leader_rate: {
        $multiply: [
          { $divide: ["$engagement_leaders", "$user_count"] },
          100
        ]
      },
      power_user_rate: {
        $multiply: [
          { $divide: ["$power_users", "$user_count"] },
          100
        ]
      },
      tweets_per_year: {
        $divide: ["$avg_tweets_per_user", { $add: ["$avg_account_age", 0.1] }]
      }
    }
  },
  
  // Sort by category order (chronological)
  {
    $sort: {
      "_id": 1
    }
  },
  
  // Comprehensive analysis output
  {
    $project: {
      _id: 0,
      account_category: "$_id",
      demographics: {
        user_count: "$user_count",
        total_tweets: "$total_tweets",
        avg_account_age_years: { $round: ["$avg_account_age", 1] },
        avg_followers: { $round: ["$avg_followers", 0] }
      },
      engagement_performance: {
        avg_likes_per_tweet: { $round: ["$avg_likes_per_tweet", 2] },
        median_likes_per_tweet: { $round: ["$median_likes_per_tweet", 2] },
        avg_retweets_per_tweet: { $round: ["$avg_retweets_per_tweet", 2] },
        median_retweets_per_tweet: { $round: ["$median_retweets_per_tweet", 2] },
        avg_total_engagement: { $round: ["$avg_engagement_per_tweet", 2] }
      },
      activity_patterns: {
        avg_tweets_per_user: { $round: ["$avg_tweets_per_user", 2] },
        tweets_per_year_active: { $round: ["$tweets_per_year", 1] },
        power_users_count: "$power_users",
        power_user_rate_percent: { $round: ["$power_user_rate", 2] }
      },
      performance_insights: {
        high_engagement_users: "$engagement_leaders",
        leader_rate_percent: { $round: ["$engagement_leader_rate", 2] },
        top_performers: "$top_performers"
      }
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./4.PNG?raw=true "Rezultat upita")

### 5. Engagement fejk vs. real (lokacija) - Porediti prosečan engagement naloga sa konzistentnom lokacijom naspram naloga sa kontradikcijama

```javascript
// Optimized with compound index: location_fields
db.all_tweets.aggregate([
  // Filter for tweets with any location data - uses index
  {
    $match: {
      $or: [
        { user_location: { $exists: true, $ne: null, $ne: "" } },
        { city: { $exists: true, $ne: null, $ne: "" } },
        { state: { $exists: true, $ne: null, $ne: "" } },
        { country: { $exists: true, $ne: null, $ne: "" } },
        { lat: { $exists: true, $ne: null, $type: "number" } },
        { long: { $exists: true, $ne: null, $type: "number" } }
      ]
    }
  },
  
  // Enhanced location consistency analysis
  {
    $addFields: {
      has_user_location: { 
        $and: [
          { $ne: ["$user_location", null] },
          { $ne: ["$user_location", ""] },
          { $gt: [{ $strLenCP: { $toString: "$user_location" } }, 2] }
        ]
      },
      has_extracted_city: { $ne: ["$city", null] },
      has_extracted_state: { $ne: ["$state", null] },
      has_extracted_country: { $ne: ["$country", null] },
      has_coordinates: {
        $and: [
          { $ne: ["$lat", null] },
          { $ne: ["$long", null] },
          { $type: ["$lat", "number"] },
          { $type: ["$long", "number"] }
        ]
      }
    }
  },
  
  // Detailed location consistency classification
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
      },
      location_consistency_level: {
        $switch: {
          branches: [
            {
              case: { $gte: [{ $add: [
                { $cond: ["$has_user_location", 1, 0] },
                { $cond: ["$has_extracted_city", 1, 0] },
                { $cond: ["$has_extracted_state", 1, 0] },
                { $cond: ["$has_extracted_country", 1, 0] },
                { $cond: ["$has_coordinates", 1, 0] }
              ] }, 4] },
              then: "Highly Complete"
            },
            {
              case: { $gte: [{ $add: [
                { $cond: ["$has_user_location", 1, 0] },
                { $cond: ["$has_extracted_city", 1, 0] },
                { $cond: ["$has_extracted_state", 1, 0] },
                { $cond: ["$has_extracted_country", 1, 0] },
                { $cond: ["$has_coordinates", 1, 0] }
              ] }, 3] },
              then: "Moderately Complete"
            },
            {
              case: { $gte: [{ $add: [
                { $cond: ["$has_user_location", 1, 0] },
                { $cond: ["$has_extracted_city", 1, 0] },
                { $cond: ["$has_extracted_state", 1, 0] },
                { $cond: ["$has_extracted_country", 1, 0] },
                { $cond: ["$has_coordinates", 1, 0] }
              ] }, 2] },
              then: "Partially Complete"
            }
          ],
          default: "Minimal/Inconsistent"
        }
      }
    }
  },
  
  // Simple binary classification for main analysis
  {
    $addFields: {
      is_location_trustworthy: {
        $gte: ["$location_completeness_score", 3]
      }
    }
  },
  
  // Group by user for accurate per-user statistics
  {
    $group: {
      _id: {
        user_id: "$user_id",
        is_trustworthy: "$is_location_trustworthy",
        completeness_level: "$location_consistency_level",
        completeness_score: "$location_completeness_score",
        followers: "$user_followers_count"
      },
      user_tweet_count: { $sum: 1 },
      user_total_engagement: { $sum: "$total_engagement" },
      user_avg_engagement: { $avg: "$total_engagement" },
      user_avg_likes: { $avg: "$likes" },
      user_avg_retweets: { $avg: "$retweet_count" },
      user_max_engagement: { $max: "$total_engagement" }
    }
  },
  
  // Group by trustworthiness with detailed statistics
  {
    $group: {
      _id: "$_id.is_trustworthy",
      user_count: { $sum: 1 },
      total_tweets: { $sum: "$user_tweet_count" },
      total_engagement: { $sum: "$user_total_engagement" },
      avg_engagement_per_tweet: { $avg: "$user_avg_engagement" },
      median_engagement: {
        $median: { input: "$user_avg_engagement", method: "approximate" }
      },
      avg_likes_per_tweet: { $avg: "$user_avg_likes" },
      avg_retweets_per_tweet: { $avg: "$user_avg_retweets" },
      avg_tweets_per_user: { $avg: "$user_tweet_count" },
      avg_followers: { $avg: "$_id.followers" },
      high_engagement_users: {
        $sum: {
          $cond: [{ $gt: ["$user_avg_engagement", 15] }, 1, 0]
        }
      },
      suspicious_high_performers: {
        $sum: {
          $cond: [
            { $and: [
              { $gt: ["$user_avg_engagement", 100] },
              { $lt: ["$_id.followers", 1000] }
            ] },
            1,
            0
          ]
        }
      },
      completeness_distribution: {
        $push: "$_id.completeness_score"
      }
    }
  },
  
  // Add authenticity insights
  {
    $addFields: {
      high_performer_rate: {
        $multiply: [
          { $divide: ["$high_engagement_users", "$user_count"] },
          100
        ]
      },
      suspicious_activity_rate: {
        $multiply: [
          { $divide: ["$suspicious_high_performers", "$user_count"] },
          100
        ]
      },
      engagement_per_follower: {
        $divide: ["$avg_engagement_per_tweet", { $add: ["$avg_followers", 1] }]
      }
    }
  },
  
  // Sort by trustworthiness (trustworthy first)
  {
    $sort: { "_id": -1 }
  },
  
  // Comprehensive authenticity analysis output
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
      user_demographics: {
        user_count: "$user_count",
        total_tweets: "$total_tweets",
        avg_tweets_per_user: { $round: ["$avg_tweets_per_user", 2] },
        avg_followers: { $round: ["$avg_followers", 0] }
      },
      engagement_metrics: {
        avg_engagement_per_tweet: { $round: ["$avg_engagement_per_tweet", 2] },
        median_engagement: { $round: ["$median_engagement", 2] },
        avg_likes_per_tweet: { $round: ["$avg_likes_per_tweet", 2] },
        avg_retweets_per_tweet: { $round: ["$avg_retweets_per_tweet", 2] },
        engagement_per_follower: { $round: [{ $multiply: ["$engagement_per_follower", 1000] }, 4] }
      },
      authenticity_indicators: {
        high_engagement_users: "$high_engagement_users",
        high_performer_rate_percent: { $round: ["$high_performer_rate", 2] },
        suspicious_accounts: "$suspicious_high_performers",
        suspicious_rate_percent: { $round: ["$suspicious_activity_rate", 2] }
      },
      total_engagement: "$total_engagement"
    }
  }
]).explain("executionStats")
```

Rezultat upita:<br>
![Rezultat upita](./5.PNG?raw=true "Rezultat upita")