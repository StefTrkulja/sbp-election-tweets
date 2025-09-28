# MongoDB Project - US Election Tweets Analysis

**Theme:** Analysis of US Election 2020 Twitter activity focusing on Donald Trump and Joe Biden hashtags

**Authors:** Stefan and Boris

## Project Description

This project analyzes Twitter data from the 2020 US Presidential Election period, focusing on tweets containing hashtags related to Donald Trump and Joe Biden. The dataset includes tweets from October-November 2020, with comprehensive user and engagement metrics.

### Dataset Structure

The project uses two main CSV files:
- `hashtag_donaldtrump.csv` - Tweets containing Donald Trump related hashtags
- `hashtag_joebiden.csv` - Tweets containing Joe Biden related hashtags

#### Data Fields:
- `created_at`: Tweet creation timestamp
- `tweet_id`: Unique tweet identifier
- `tweet`: Tweet content
- `likes`: Number of likes
- `retweet_count`: Number of retweets
- `source`: Platform used to post tweet
- `user_id`: User identifier
- `user_name`: User display name
- `user_screen_name`: User handle
- `user_description`: User bio/description
- `user_join_date`: User account creation date
- `user_followers_count`: Number of followers
- `user_location`: User specified location
- `lat`, `long`: Geographical coordinates
- `city`: Extracted city
- `country`: Extracted country
- `continent`: Extracted continent
- `state`: US state
- `state_code`: US state code
- `collected_at`: Data collection timestamp

## Query Implementation

### Version 1 (v1) - Unoptimized
Basic queries without indexes, following initial data structure.

### Version 2 (v2) - Optimized
Optimized queries with proper indexing strategies for improved performance.

### Query Categories

#### Stefan's Aggregation Queries:
1. **Swing State Trends on Election Day** - Hourly tweet volume by swing state on November 3, 2020
2. **Election Day Spike** - Comparison of tweet volume and engagement on election day vs previous days
3. **Cross-Continent Analysis** - Engagement comparison across continents
4. **City Heatmap** - City ranking by tweet volume and engagement
5. **State Influencers** - Top accounts by followers and their engagement share per state

#### Boris's Aggregation Queries:
1. **Tech Professionals** - Analysis of tech community engagement patterns
2. **Influencers vs Regular Users** - Comparison of influence-labeled profiles vs regular users
3. **Influencer Engagement Advantage** - Engagement rate analysis for self-labeled influencers
4. **Account Age vs Engagement** - Performance comparison by account creation date
5. **Location Authenticity vs Engagement** - Engagement analysis for consistent vs inconsistent location data

## Project Structure

```
US-Election-Tweets/
├── README.md
├── scripts/
│   ├── import_data.js
│   └── setup_indexes.js
├── v1/
│   └── queries/
│       ├── stefan/
│       └── boris/
└── v2/
    └── queries/
        ├── stefan/
        └── boris/
```