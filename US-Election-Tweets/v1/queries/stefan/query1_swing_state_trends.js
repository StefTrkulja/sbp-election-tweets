// Stefan's Query 1 - V1 (Unoptimized)
// Trend na dan izbora po swing state
// Za svaku swing državu prikazati broj tvitova po satu 3.11.2020

db.all_tweets.aggregate([
  // Filter for election day (November 3, 2020) and swing states
  {
    $match: {
      is_election_day: true,
      state_code: { $in: ["FL", "PA", "MI", "WI", "AZ", "GA", "NC"] }
    }
  },
  
  // Group by state and hour
  {
    $group: {
      _id: {
        state: "$state_code",
        hour: "$hour"
      },
      tweet_count: { $sum: 1 },
      avg_engagement: { $avg: "$total_engagement" }
    }
  },
  
  // Sort by state and hour
  {
    $sort: {
      "_id.state": 1,
      "_id.hour": 1
    }
  },
  
  // Reshape output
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