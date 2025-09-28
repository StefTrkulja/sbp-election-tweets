// Stefan's Query 4 - V1 (Unoptimized)  
// City heatmap
// Rangirati gradove po broju tvitova i prosečnom engagement-u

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