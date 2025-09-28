# US Election Tweets MongoDB Setup Guide

## Prerequisites
- Docker and Docker Compose installed
- At least 4GB of free disk space
- CSV files in the Tweets folder

## Setup Instructions

### 1. Start MongoDB with Docker
```powershell
cd "d:\SBP_TEST\US-Election-Tweets"
docker-compose up -d
```

This will start:
- MongoDB on port 27018
- Mongo Express (Web UI) on port 8081

### 2. Verify MongoDB is Running
```powershell
docker ps
```

You should see containers: `election_tweets_mongodb` and `election_tweets_mongo_express`

### 3. Access MongoDB
- **Command Line**: `docker exec -it election_tweets_mongodb mongosh`
- **Web Interface**: Open http://localhost:8081 in your browser

### 4. Import Data
```powershell
# Import Trump tweets
docker exec -i election_tweets_mongodb mongoimport --db election_tweets --collection trump_tweets --type csv --headerline < "d:\SBP_TEST\Tweets\hashtag_donaldtrump.csv"

# Import Biden tweets  
docker exec -i election_tweets_mongodb mongoimport --db election_tweets --collection biden_tweets --type csv --headerline < "d:\SBP_TEST\Tweets\hashtag_joebiden.csv"
```

### 5. Run Data Processing Script
```powershell
docker exec -it election_tweets_mongodb mongosh election_tweets --file /docker-entrypoint-initdb.d/import_data.js
```

### 6. Create Indexes (V2 Optimization)
```powershell
docker exec -it election_tweets_mongodb mongosh election_tweets --file /docker-entrypoint-initdb.d/setup_indexes.js
```

### 7. Test Queries
Connect to MongoDB and run queries from the README files:
```powershell
docker exec -it election_tweets_mongodb mongosh election_tweets
```

## Useful Commands

### Start/Stop Services
```powershell
docker-compose up -d      # Start services
docker-compose down       # Stop services  
docker-compose logs       # View logs
```

### MongoDB Shell Access
```powershell
docker exec -it election_tweets_mongodb mongosh election_tweets
```

### Check Collections
```javascript
show collections
db.all_tweets.countDocuments()
db.all_tweets.findOne()
```

## Troubleshooting

### If import fails with large files:
```powershell
# Split large CSV files or increase Docker memory
# Alternative: Use smaller sample files for testing
```

### If containers don't start:
```powershell
docker-compose down
docker system prune
docker-compose up -d
```

### Performance Issues:
- Ensure Docker has at least 4GB RAM allocated
- Close other applications during import
- Use SSD storage if available