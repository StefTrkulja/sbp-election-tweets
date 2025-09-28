// Stefan's Query 5 - V1 (Unoptimized)
// Influenseri po državama
// U svakoj državi izdvojiti top naloge po broju pratilaca i izmeriti njihov udeo u ukupnom engagement-u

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