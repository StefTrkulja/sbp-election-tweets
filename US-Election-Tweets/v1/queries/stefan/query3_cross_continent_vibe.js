// Stefan's Query 3 - V1 (Unoptimized)
// Cross-continent vibe
// Porediti kontinentima prosečan engagement i udeo tvitova

db.all_tweets.aggregate([
  // Filter out tweets without continent information
  {
    $match: {
      continent: { $ne: null, $ne: "" }
    }
  },
  
  // Group by continent
  {
    $group: {
      _id: "$continent",
      tweet_count: { $sum: 1 },
      total_engagement: { $sum: "$total_engagement" },
      avg_engagement: { $avg: "$total_engagement" },
      avg_likes: { $avg: "$likes" },
      avg_retweets: { $avg: "$retweet_count" },
      unique_users: { $addToSet: "$user_id" }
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
  
  // Calculate total tweets for percentage calculation
  {
    $lookup: {
      from: "all_tweets",
      pipeline: [
        { $match: { continent: { $ne: null, $ne: "" } } },
        { $count: "total" }
      ],
      as: "total_info"
    }
  },
  
  // Add percentage of total tweets
  {
    $addFields: {
      total_all_tweets: { $arrayElemAt: ["$total_info.total", 0] },
      percentage_of_tweets: {
        $multiply: [
          { $divide: ["$tweet_count", { $arrayElemAt: ["$total_info.total", 0] }] },
          100
        ]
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
      percentage_of_tweets: { $round: ["$percentage_of_tweets", 2] },
      avg_engagement: { $round: ["$avg_engagement", 2] },
      avg_likes: { $round: ["$avg_likes", 2] },
      avg_retweets: { $round: ["$avg_retweets", 2] },
      unique_users: "$unique_user_count",
      engagement_per_tweet: { $round: ["$engagement_per_tweet", 2] }
    }
  }
]).explain("executionStats")