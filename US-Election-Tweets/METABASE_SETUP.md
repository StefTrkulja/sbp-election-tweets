# 📊 Metabase Setup za US Election Tweets Visualizaciju

## 🚀 Quick Start

1. **Otvori Metabase**: http://localhost:3000
2. **Prvi put setup**: Kreiraj admin nalog
3. **Dodaj MongoDB bazu**: Koristi connection details ispod

## 🔧 MongoDB Connection Details

```
Database Type: MongoDB
Host: mongodb (ili localhost)
Port: 27017
Database name: election_tweets
Username: admin  
Password: password123
```

## 📋 Ključne Kolekcije za Vizualizaciju

### 1. `all_tweets_v3_final` (1,747,805 documents)
Glavna optimizovana kolekcija sa svim tweet-ovima.

**Ključna polja:**
- `candidate`: "Trump" ili "Biden"
- `total_engagement`: likes + retweets
- `state`, `city`: geografski podaci
- `hour`, `day_of_week`: temporalni podaci
- `is_election_day`: boolean za dan izbora
- `is_swing_state`: boolean za swing states
- `is_tech_professional`, `is_influencer`: korisničke kategorije
- `account_age_category`: "Veterans", "Established", "Newcomers"

### 2. `user_analytics_v3` (144,479 documents)
Agregirana korisnička analiza.

**Ključna polja:**
- `state`: država korisnika
- `total_engagement`: ukupan engagement korisnika
- `avg_followers`: prosečan broj followera
- `candidate_preference`: "Trump" ili "Biden"
- `is_high_impact`: boolean za high-impact korisnike
- `total_tweets`: broj tweet-ova korisnika

### 3. `location_analytics_v3` (711 documents)
Geografska analiza po državama.

**Ključna polja:**
- `_id`: naziv države
- `total_tweets`: ukupan broj tweet-ova
- `unique_user_count`: broj korisnika
- `total_engagement`: ukupan engagement
- `trump_percentage`, `biden_percentage`: podrška kandidatima
- `is_swing_state`: swing state flag

## 📈 Predlog Dashboard-a

### Dashboard 1: **Geographic Analysis**
1. **Mapa swing states** - tweet activity po državama
2. **Bar chart**: Top 10 država po engagement-u
3. **Pie chart**: Trump vs Biden podela po swing states
4. **Heat map**: Geografska distribucija high-impact users

### Dashboard 2: **Temporal Patterns**  
1. **Line chart**: Hourly tweet activity (peak hours)
2. **Bar chart**: Election Day vs Other Days engagement
3. **Calendar heatmap**: Daily activity patterns
4. **Time series**: Tweet volume preko vremena

### Dashboard 3: **User Behavior Analysis**
1. **Bar chart**: Tech professionals vs Non-tech engagement
2. **Scatter plot**: Followers vs Engagement
3. **Pie chart**: Account age distribution
4. **Bar chart**: Influencer vs Regular user patterns

### Dashboard 4: **City-Level Analysis**
1. **Bar chart**: Top 20 cities by total engagement
2. **Geographic map**: City engagement distribution
3. **Table**: Top cities with engagement metrics
4. **Comparison**: International vs US cities

## 🎯 Korisni Query-jevi za Custom Questions

### Top Swing States:
```javascript
{"state": {"$in": ["Florida", "Pennsylvania", "Michigan", "Wisconsin", "Arizona", "Georgia", "North Carolina"]}}
```

### High Engagement Tweets:
```javascript
{"total_engagement": {"$gte": 100}}
```

### Election Day Analysis:
```javascript
{"is_election_day": true}
```

### Tech Professionals:
```javascript
{"is_tech_professional": true}
```

## 🚀 Nakon Setup-a

1. **Kreiraj Dashboard-ove** koristeći predloge gore
2. **Koristi ready-made queries** iz `METABASE_QUERIES.md`
3. **Eksportuj grafike** za dokumentaciju
4. **Setup automated reports** ako potrebno
5. **Share dashboards** sa timom

## 📝 Ready-Made JSON Queries

Za brz start, koristi pripravljene JSON query-jeve iz `METABASE_QUERIES.md` fajla:
- **10 komplenih query-jeva** za direktno copy-paste u Metabase
- **Optimizovani za V3 kolekcije**  
- **Preporučeni chart types** za svaki query
- **Step-by-step instrukcije** za kreiranje vizualizacija

## 📊 Metrika Performance

Nakon kreiranja vizualizacija, možeš da uporediš:
- **V1 vs V3 query times** direktno kroz Metabase
- **Real-time dashboard performance** 
- **Data freshness** i **accuracy**

Metabase će automatski koristiti V3 optimized collections i indexes za brže loading! 🚀