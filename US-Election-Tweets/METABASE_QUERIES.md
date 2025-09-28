# 📊 Metabase JSON Queries za 10 Pitanja

Kopiraj ove JSON query-jeve direktno u Metabase "Native query" editor.

## 🧑‍💼 BORIS QUERIES

### 1️⃣ Boris Q1 - Tech Professionals Analysis
```json
[
  {
    "$group": {
      "_id": "$is_tech_professional",
      "tweet_count": {"$sum": 1},
      "avg_engagement": {"$avg": "$total_engagement"},
      "total_engagement": {"$sum": "$total_engagement"}
    }
  },
  {
    "$addFields": {
      "user_type": {
        "$cond": {
          "if": "$_id",
          "then": "Tech Professionals",
          "else": "Non-Tech Users"
        }
      }
    }
  },
  {
    "$sort": {"_id": -1}
  }
]
```

### 2️⃣ Boris Q2 - Influencers vs Regular Users
```json
[
  {
    "$group": {
      "_id": "$is_influencer",
      "tweet_count": {"$sum": 1},
      "avg_engagement": {"$avg": "$total_engagement"},
      "total_engagement": {"$sum": "$total_engagement"}
    }
  },
  {
    "$addFields": {
      "user_type": {
        "$cond": {
          "if": "$_id",
          "then": "Influencers",
          "else": "Regular Users"
        }
      }
    }
  },
  {
    "$sort": {"_id": -1}
  }
]
```

### 3️⃣ Boris Q3 - Self-labeled Influencers
```json
[
  {
    "$group": {
      "_id": "$has_influencer_title",
      "user_count": {"$sum": 1},
      "avg_engagement": {"$avg": "$total_engagement"},
      "total_engagement": {"$sum": "$total_engagement"}
    }
  },
  {
    "$addFields": {
      "title_type": {
        "$cond": {
          "if": "$_id",
          "then": "Has Influencer Title",
          "else": "No Influencer Title"
        }
      }
    }
  },
  {
    "$sort": {"_id": -1}
  }
]
```

### 4️⃣ Boris Q4 - Account Age Analysis
```json
[
  {
    "$group": {
      "_id": "$account_age_category",
      "user_count": {"$sum": 1},
      "avg_engagement": {"$avg": "$total_engagement"},
      "total_engagement": {"$sum": "$total_engagement"}
    }
  },
  {
    "$sort": {"_id": 1}
  }
]
```

### 5️⃣ Boris Q5 - Location Consistency Analysis
```json
[
  {
    "$group": {
      "_id": "$is_location_trustworthy",
      "user_count": {"$sum": 1},
      "avg_engagement": {"$avg": "$total_engagement"},
      "total_engagement": {"$sum": "$total_engagement"}
    }
  },
  {
    "$addFields": {
      "location_type": {
        "$cond": {
          "if": "$_id",
          "then": "Trustworthy Location Data",
          "else": "Incomplete Location Data"
        }
      }
    }
  },
  {
    "$sort": {"_id": -1}
  }
]
```

## 🌍 STEFAN QUERIES

### 1️⃣ Stefan Q1 - Swing State Tweet Activity
```json
[
  {
    "$match": {
      "state": {
        "$in": ["Florida", "Pennsylvania", "Michigan", "Wisconsin", "Arizona", "Georgia", "North Carolina"]
      }
    }
  },
  {
    "$group": {
      "_id": "$state",
      "tweet_count": {"$sum": 1},
      "avg_engagement": {"$avg": "$total_engagement"},
      "total_engagement": {"$sum": "$total_engagement"}
    }
  },
  {
    "$sort": {"tweet_count": -1}
  },
  {
    "$limit": 10
  }
]
```

### 2️⃣ Stefan Q2 - Election Day Tweet Spike
```json
[
  {
    "$group": {
      "_id": "$is_election_day",
      "tweet_count": {"$sum": 1},
      "avg_engagement": {"$avg": "$total_engagement"},
      "total_engagement": {"$sum": "$total_engagement"}
    }
  },
  {
    "$addFields": {
      "day_type": {
        "$cond": {
          "if": "$_id",
          "then": "Election Day (Nov 3, 2020)",
          "else": "Other Days"
        }
      }
    }
  },
  {
    "$sort": {"_id": -1}
  }
]
```

### 3️⃣ Stefan Q3 - Hourly Activity Patterns
```json
[
  {
    "$group": {
      "_id": "$hour",
      "tweet_count": {"$sum": 1},
      "avg_engagement": {"$avg": "$total_engagement"},
      "total_engagement": {"$sum": "$total_engagement"}
    }
  },
  {
    "$sort": {"_id": 1}
  },
  {
    "$limit": 24
  }
]
```

### 4️⃣ Stefan Q4 - Top Cities by Tweet Engagement
```json
[
  {
    "$match": {
      "city": {"$ne": null, "$ne": ""}
    }
  },
  {
    "$group": {
      "_id": "$city",
      "tweet_count": {"$sum": 1},
      "total_engagement": {"$sum": "$total_engagement"},
      "avg_engagement": {"$avg": "$total_engagement"}
    }
  },
  {
    "$sort": {"total_engagement": -1}
  },
  {
    "$limit": 20
  }
]
```

### 5️⃣ Stefan Q5 - High-Impact Users by State (using user_analytics_v3)
**⚠️ Note: Switch to `user_analytics_v3` collection for this query**
```json
[
  {
    "$group": {
      "_id": "$state",
      "avg_user_followers": {"$avg": "$avg_followers"},
      "total_state_engagement": {"$sum": "$total_engagement"},
      "user_count": {"$sum": 1},
      "high_impact_users": {
        "$sum": {
          "$cond": ["$is_high_impact", 1, 0]
        }
      },
      "avg_engagement_per_user": {"$avg": "$total_engagement"},
      "max_user_engagement": {"$max": "$total_engagement"}
    }
  },
  {
    "$sort": {"total_state_engagement": -1}
  },
  {
    "$limit": 15
  }
]
```

---

## 📋 INSTRUKCIJE ZA KORIŠĆENJE:

### Korak 1: Otvori Metabase
- Idi na http://localhost:3000
- Klikni na "New" → "Question"

### Korak 2: Izaberi Native Query
- Klikni "Native query"
- Izaberi database: "MongoDB"

### Korak 3: Podesi Collection
- **Za Boris Q1-Q5 i Stefan Q1-Q4**: Koristi `all_tweets_v3_final`
- **Za Stefan Q5**: Prebaci na `user_analytics_v3`

### Korak 4: Unesi Query
- Kopiraj JSON iz file-a iznad
- Zalepi u query editor
- Klikni "Run query"

### Korak 5: Kreiraj Visualization
- Izaberi tip grafica (Bar, Pie, Line, Table)
- Konfiguriši axes i labels
- Sačuvaj kao "Question"

## 🎯 PREPORUČENI CHART TYPES:

- **Boris Q1-Q3, Q5**: **Pie Chart** ili **Bar Chart**
- **Boris Q4**: **Bar Chart** (Account age categories)
- **Stefan Q1**: **Bar Chart** (Swing states)
- **Stefan Q2**: **Pie Chart** (Election day vs Other)
- **Stefan Q3**: **Line Chart** (Hourly patterns)
- **Stefan Q4**: **Bar Chart** (Top cities)
- **Stefan Q5**: **Table** ili **Bar Chart** (State analysis)

## 💡 TIPS:
1. **Rename rezultate** za bolje labeling (npr. "_id" → "State", "tweet_count" → "Tweet Count")
2. **Group related queries** u Dashboard
3. **Add filters** za interaktivnost
4. **Use consistent color schemes** preko dashboard-a