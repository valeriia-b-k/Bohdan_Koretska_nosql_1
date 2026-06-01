
db = db.getSiblingDB("spotify");

function printExplainSummary(title, explainResult) {
  print("\n--- " + title + " ---");

  print("executionTimeMillis: " + explainResult.executionStats.executionTimeMillis);
  print("totalDocsExamined: " + explainResult.executionStats.totalDocsExamined);
  print("totalKeysExamined: " + explainResult.executionStats.totalKeysExamined);
  print("nReturned: " + explainResult.executionStats.nReturned);

  print("winningPlan:");
  printjson(explainResult.queryPlanner.winningPlan);
}

// Спочатку видаляємо індекси з попередніх запусків
try {
  db.tracks.dropIndex("idx_genre_popularity_danceability");
} catch (e) {
  print("Індекс idx_genre_popularity_danceability ще не існує");
}

try {
  db.tracks.dropIndex("idx_work_music");
} catch (e) {
  print("Індекс idx_work_music ще не існує");
}


// Завдання 1. Аналіз запиту та індексація

print("Завдання 1. Аналіз запиту та індексація");

const query1 = {
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 }
};

const sort1 = {
  popularity: -1
};

const explainBeforeIndex1 = db.tracks
  .find(query1)
  .sort(sort1)
  .explain("executionStats");

printExplainSummary("Завдання 1: ДО створення індексу", explainBeforeIndex1);

// Створення індексу
db.tracks.createIndex(
  {
    track_genre: 1,
    popularity: -1,
    "audio_features.danceability": 1
  },
  {
    name: "idx_genre_popularity_danceability"
  }
);

print("\nСтворено індекс: idx_genre_popularity_danceability");

const explainAfterIndex1 = db.tracks
  .find(query1)
  .sort(sort1)
  .explain("executionStats");

printExplainSummary("Завдання 1: ПІСЛЯ створення індексу", explainAfterIndex1);


// Завдання 2. Індекс для інших полів

print("Завдання 2. Індекс для музики для роботи");

const query2 = {
  explicit: false,
  "audio_features.instrumentalness": { $gt: 0.5 },
  "audio_features.speechiness": { $lt: 0.1 }
};

const explainBeforeIndex2 = db.tracks
  .find(query2)
  .explain("executionStats");

printExplainSummary("Завдання 2: ДО створення індексу", explainBeforeIndex2);

// Створення складеного індексу
db.tracks.createIndex(
  {
    explicit: 1,
    "audio_features.instrumentalness": 1,
    "audio_features.speechiness": 1
  },
  {
    name: "idx_work_music"
  }
);

print("\nСтворено індекс: idx_work_music");

const explainAfterIndex2 = db.tracks
  .find(query2)
  .explain("executionStats");

printExplainSummary("Завдання 2: ПІСЛЯ створення індексу", explainAfterIndex2);


// Перегляд усіх індексів колекції

print("Список індексів колекції tracks");

db.tracks.getIndexes().forEach(index => printjson(index));