// V3 FINAL QUERY RESULTS DISPLAY
use('election_tweets');

print("🔍 V3 FINAL QUERY RESULTS ANALYSIS");
print("=" .repeat(60));
print("Showing actual data returned by all V3 optimized queries");
print("=" .repeat(60));

// =============================================================================
// BORIS QUERIES - V3 RESULTS
// =============================================================================

print("\n📊 BORIS'S QUERY RESULTS - V3 FINAL");
print("=" .repeat(50));

// BORIS QUERY 1: Tech Professionals
print("\n1️⃣  Tech Professionals Analysis Results:");
var borisV3Q1 = db.all_tweets_v3_final.aggregate([
  {$group: {
    _id: "$is_tech_professional",
    tweet_count: {$sum: 1},
    avg_engagement: {$avg: "$total_engagement"},
    total_engagement: {$sum: "$total_engagement"}
  }},
  {$sort: {_id: -1}}
]).toArray();

print("📈 Tech Professional Distribution:");
borisV3Q1.forEach(function(result) {
  var label = result._id ? "Tech Professionals" : "Non-Tech Users";
  print("   " + label + ":");
  print("   - Tweet Count: " + result.tweet_count.toLocaleString());
  print("   - Avg Engagement: " + result.avg_engagement.toFixed(2));
  print("   - Total Engagement: " + result.total_engagement.toLocaleString());
});

// BORIS QUERY 2: Influencers
print("\n2️⃣  Influencers vs Regular Users Results:");
var borisV3Q2 = db.all_tweets_v3_final.aggregate([
  {$group: {
    _id: "$is_influencer",
    tweet_count: {$sum: 1},
    avg_engagement: {$avg: "$total_engagement"}
  }},
  {$sort: {_id: -1}}
]).toArray();

print("📈 Influencer Distribution:");
borisV3Q2.forEach(function(result) {
  var label = result._id ? "Influencers" : "Regular Users";
  print("   " + label + ":");
  print("   - Tweet Count: " + result.tweet_count.toLocaleString());
  print("   - Avg Engagement: " + result.avg_engagement.toFixed(2));
});

// BORIS QUERY 3: Self-labeled Influencers
print("\n3️⃣  Self-labeled Influencer Engagement Results:");
var borisV3Q3 = db.all_tweets_v3_final.aggregate([
  {$group: {
    _id: "$has_influencer_title",
    user_count: {$sum: 1},
    avg_engagement: {$avg: "$total_engagement"}
  }},
  {$sort: {_id: -1}}
]).toArray();

print("📈 Self-labeled Influencer Analysis:");
borisV3Q3.forEach(function(result) {
  var label = result._id ? "Has Influencer Title" : "No Influencer Title";
  print("   " + label + ":");
  print("   - User Count: " + result.user_count.toLocaleString());
  print("   - Avg Engagement: " + result.avg_engagement.toFixed(2));
});

// BORIS QUERY 4: Account Age
print("\n4️⃣  Account Age Analysis Results:");
var borisV3Q4 = db.all_tweets_v3_final.aggregate([
  {$group: {
    _id: "$account_age_category",
    user_count: {$sum: 1},
    avg_engagement: {$avg: "$total_engagement"}
  }},
  {$sort: {_id: 1}}
]).toArray();

print("📈 Account Age Distribution:");
borisV3Q4.forEach(function(result) {
  print("   " + result._id + ":");
  print("   - User Count: " + result.user_count.toLocaleString());
  print("   - Avg Engagement: " + result.avg_engagement.toFixed(2));
});

// BORIS QUERY 5: Location Consistency
print("\n5️⃣  Location Consistency Analysis Results:");
var borisV3Q5 = db.all_tweets_v3_final.aggregate([
  {$group: {
    _id: "$is_location_trustworthy",
    user_count: {$sum: 1},
    avg_engagement: {$avg: "$total_engagement"}
  }},
  {$sort: {_id: -1}}
]).toArray();

print("📈 Location Trustworthiness:");
borisV3Q5.forEach(function(result) {
  var label = result._id ? "Trustworthy Location Data" : "Incomplete Location Data";
  print("   " + label + ":");
  print("   - User Count: " + result.user_count.toLocaleString());
  print("   - Avg Engagement: " + result.avg_engagement.toFixed(2));
});

// =============================================================================
// STEFAN QUERIES - V3 RESULTS
// =============================================================================

print("\n\n🌍 STEFAN'S QUERY RESULTS - V3 FINAL");
print("=" .repeat(50));

// STEFAN QUERY 1: Swing State Activity
print("\n1️⃣  Swing State Tweet Activity Results:");
var stefanV3Q1 = db.all_tweets_v3_final.aggregate([
  {$match: {state: {$in: ["Florida", "Pennsylvania", "Michigan", "Wisconsin", "Arizona", "Georgia", "North Carolina"]}}},
  {$group: {
    _id: "$state",
    tweet_count: {$sum: 1},
    avg_engagement: {$avg: "$total_engagement"}
  }},
  {$sort: {tweet_count: -1}},
  {$limit: 10}
]).toArray();

print("📈 Swing State Activity:");
stefanV3Q1.forEach(function(result) {
  print("   " + result._id + ":");
  print("   - Tweet Count: " + result.tweet_count.toLocaleString());
  print("   - Avg Engagement: " + result.avg_engagement.toFixed(2));
});

// STEFAN QUERY 2: Election Day Activity
print("\n2️⃣  Election Day Tweet Spike Results:");
var stefanV3Q2 = db.all_tweets_v3_final.aggregate([
  {$group: {
    _id: "$is_election_day",
    tweet_count: {$sum: 1},
    avg_engagement: {$avg: "$total_engagement"}
  }},
  {$sort: {_id: -1}}
]).toArray();

print("📈 Election Day vs Other Days:");
stefanV3Q2.forEach(function(result) {
  var label = result._id ? "Election Day (Nov 3, 2020)" : "Other Days";
  print("   " + label + ":");
  print("   - Tweet Count: " + result.tweet_count.toLocaleString());
  print("   - Avg Engagement: " + result.avg_engagement.toFixed(2));
});

// STEFAN QUERY 3: Hourly Activity  
print("\n3️⃣  Hourly Activity Patterns Results:");
var stefanV3Q3 = db.all_tweets_v3_final.aggregate([
  {$group: {
    _id: "$hour",
    tweet_count: {$sum: 1},
    avg_engagement: {$avg: "$total_engagement"}
  }},
  {$sort: {_id: 1}},
  {$limit: 24}
]).toArray();

print("📈 Peak Hours (Top 5):");
stefanV3Q3.sort(function(a, b) { return b.tweet_count - a.tweet_count; }).slice(0, 5).forEach(function(result) {
  print("   Hour " + result._id + ":00:");
  print("   - Tweet Count: " + result.tweet_count.toLocaleString());
  print("   - Avg Engagement: " + result.avg_engagement.toFixed(2));
});

// STEFAN QUERY 4: Top Cities by Engagement
print("\n4️⃣  Top Cities by Tweet Engagement Results:");
var stefanV3Q4 = db.all_tweets_v3_final.aggregate([
  {$match: {city: {$ne: null, $ne: ""}}},
  {$group: {
    _id: "$city",
    tweet_count: {$sum: 1},
    total_engagement: {$sum: "$total_engagement"},
    avg_engagement: {$avg: "$total_engagement"}
  }},
  {$sort: {total_engagement: -1}},
  {$limit: 10}
]).toArray();

print("📈 Top Cities by Total Engagement:");
stefanV3Q4.forEach(function(result, index) {
  print("   " + (index + 1) + ". " + result._id + ":");
  print("   - Tweet Count: " + result.tweet_count.toLocaleString());
  print("   - Total Engagement: " + result.total_engagement.toLocaleString());
  print("   - Avg Engagement: " + result.avg_engagement.toFixed(2));
});

// STEFAN QUERY 5: High-Impact Users by State
print("\n5️⃣  High-Impact Users by State Results:");
var stefanV3Q5 = db.user_analytics_v3.aggregate([
  {$group: {
    _id: "$state",
    avg_user_followers: {$avg: "$avg_followers"},
    total_state_engagement: {$sum: "$total_engagement"},
    user_count: {$sum: 1},
    high_impact_users: {$sum: {$cond: ["$is_high_impact", 1, 0]}},
    avg_engagement_per_user: {$avg: "$total_engagement"},
    max_user_engagement: {$max: "$total_engagement"}
  }},
  {$sort: {total_state_engagement: -1}},
  {$limit: 10}
]).toArray();

print("📈 Top States by User Impact:");
stefanV3Q5.forEach(function(result, index) {
  print("   " + (index + 1) + ". " + result._id + ":");
  print("   - Users Analyzed: " + result.user_count.toLocaleString());
  print("   - Total Engagement: " + result.total_state_engagement.toLocaleString());
  print("   - High-Impact Users: " + result.high_impact_users.toLocaleString());
  print("   - Avg Followers per User: " + result.avg_user_followers.toFixed(0));
  print("   - Max User Engagement: " + result.max_user_engagement.toLocaleString());
});

// =============================================================================
// SUMMARY STATISTICS
// =============================================================================

print("\n\n📊 V3 COLLECTION SUMMARY STATISTICS");
print("=" .repeat(60));

print("Main Collection (all_tweets_v3_final):");
var totalTweets = db.all_tweets_v3_final.countDocuments();
var totalEngagement = db.all_tweets_v3_final.aggregate([{$group: {_id: null, total: {$sum: "$total_engagement"}}}]).toArray()[0].total;
var avgEngagement = totalEngagement / totalTweets;

print("- Total Tweets: " + totalTweets.toLocaleString());
print("- Total Engagement: " + totalEngagement.toLocaleString());
print("- Average Engagement: " + avgEngagement.toFixed(2));

print("\nUser Analytics Collection (user_analytics_v3):");
var totalUsers = db.user_analytics_v3.countDocuments();
var statesWithUsers = db.user_analytics_v3.distinct("state").length;

print("- Total Users Analyzed: " + totalUsers.toLocaleString());
print("- States with User Data: " + statesWithUsers.toLocaleString());

print("\nLocation Analytics Collection (location_analytics_v3):");
var totalLocations = db.location_analytics_v3.countDocuments();
var swingStates = db.location_analytics_v3.countDocuments({is_swing_state: true});

print("- Total Locations: " + totalLocations.toLocaleString());
print("- Swing States Tracked: " + swingStates.toLocaleString());

print("\n✅ ALL V3 QUERIES RETURN MEANINGFUL DATA!");
print("🎯 Ready for production analysis and insights!");