// Stefan's Query 2 - V1 (Unoptimized)
// Election Day spike
// Uporediti ukupan broj tvitova i prosečan engagement na 3.11.2020 sa prosekom prethodnih dana

db.all_tweets.aggregate([
  // Add day classification
  {
    $addFields: {
      date_only: {
        $dateToString: {
          format: "%Y-%m-%d",
          date: "$created_at"
        }
      }
    }
  },
  
  // Filter for relevant time period (October 25 - November 10, 2020)
  {
    $match: {
      created_at: {
        $gte: new Date("2020-10-25"),
        $lte: new Date("2020-11-10")
      }
    }
  },
  
  // Group by date and hour
  {
    $group: {
      _id: {
        date: "$date_only",
        hour: "$hour"
      },
      tweet_count: { $sum: 1 },
      avg_engagement: { $avg: "$total_engagement" },
      is_election_day: { $first: "$is_election_day" }
    }
  },
  
  // Group by election day vs other days
  {
    $group: {
      _id: "$is_election_day",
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