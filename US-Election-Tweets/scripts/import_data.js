// MongoDB Data Import Script for US Election Tweets
// This script imports CSV data into MongoDB collections

// First, ensure MongoDB is running and create the database
// Connect to MongoDB shell and run: use election_tweets

// Instructions for importing CSV data:

// Import Trump hashtag tweets
// Run this command in terminal:
// mongoimport --db election_tweets --collection trump_tweets --type csv --headerline --file "d:\SBP_TEST\Tweets\hashtag_donaldtrump.csv"

// Import Biden hashtag tweets  
// Run this command in terminal:
// mongoimport --db election_tweets --collection biden_tweets --type csv --headerline --file "d:\SBP_TEST\Tweets\hashtag_joebiden.csv"

// Create a combined collection for easier querying
db.createCollection("all_tweets")

// Insert all Trump tweets with candidate marker
db.trump_tweets.find().forEach(function(doc) {
    doc.candidate = "Trump";
    doc.hashtag_type = "trump";
    
    // Convert string numbers to proper numeric types
    if (doc.likes) doc.likes = parseFloat(doc.likes);
    if (doc.retweet_count) doc.retweet_count = parseFloat(doc.retweet_count);
    if (doc.user_followers_count) doc.user_followers_count = parseFloat(doc.user_followers_count);
    if (doc.lat) doc.lat = parseFloat(doc.lat);
    if (doc.long) doc.long = parseFloat(doc.long);
    
    // Convert dates
    if (doc.created_at) doc.created_at = new Date(doc.created_at);
    if (doc.user_join_date) doc.user_join_date = new Date(doc.user_join_date);
    if (doc.collected_at) doc.collected_at = new Date(doc.collected_at);
    
    // Calculate total engagement
    doc.total_engagement = doc.likes + doc.retweet_count;
    
    // Extract hour from created_at for time-based analysis
    doc.hour = doc.created_at.getHours();
    doc.day_of_week = doc.created_at.getDay();
    
    // Check if election day (November 3, 2020)
    doc.is_election_day = (doc.created_at.getFullYear() === 2020 && 
                          doc.created_at.getMonth() === 10 && 
                          doc.created_at.getDate() === 3);
    
    db.all_tweets.insert(doc);
});

// Insert all Biden tweets with candidate marker
db.biden_tweets.find().forEach(function(doc) {
    doc.candidate = "Biden";
    doc.hashtag_type = "biden";
    
    // Convert string numbers to proper numeric types
    if (doc.likes) doc.likes = parseFloat(doc.likes);
    if (doc.retweet_count) doc.retweet_count = parseFloat(doc.retweet_count);
    if (doc.user_followers_count) doc.user_followers_count = parseFloat(doc.user_followers_count);
    if (doc.lat) doc.lat = parseFloat(doc.lat);
    if (doc.long) doc.long = parseFloat(doc.long);
    
    // Convert dates
    if (doc.created_at) doc.created_at = new Date(doc.created_at);
    if (doc.user_join_date) doc.user_join_date = new Date(doc.user_join_date);
    if (doc.collected_at) doc.collected_at = new Date(doc.collected_at);
    
    // Calculate total engagement
    doc.total_engagement = doc.likes + doc.retweet_count;
    
    // Extract hour from created_at for time-based analysis
    doc.hour = doc.created_at.getHours();
    doc.day_of_week = doc.created_at.getDay();
    
    // Check if election day (November 3, 2020)
    doc.is_election_day = (doc.created_at.getFullYear() === 2020 && 
                          doc.created_at.getMonth() === 10 && 
                          doc.created_at.getDate() === 3);
    
    db.all_tweets.insert(doc);
});

print("Data import completed. Collections created:")
print("- trump_tweets: " + db.trump_tweets.count() + " documents")
print("- biden_tweets: " + db.biden_tweets.count() + " documents") 
print("- all_tweets: " + db.all_tweets.count() + " documents")

// Create swing states array for easier filtering
db.swing_states.drop()
db.swing_states.insertMany([
    {state_code: "FL", state_name: "Florida"},
    {state_code: "PA", state_name: "Pennsylvania"}, 
    {state_code: "MI", state_name: "Michigan"},
    {state_code: "WI", state_name: "Wisconsin"},
    {state_code: "AZ", state_name: "Arizona"},
    {state_code: "GA", state_name: "Georgia"},
    {state_code: "NC", state_name: "North Carolina"}
]);

print("Swing states reference collection created")