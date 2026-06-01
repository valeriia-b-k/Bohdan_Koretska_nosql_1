
use("spotify");

// Завдання 1. Треки для вечірки

print("\n--- Завдання 1. Треки для вечірки ---");

db.tracks.find(
  {
    "audio_features.danceability": { $gt: 0.7 },
    "audio_features.energy": { $gt: 0.7 },
    duration_ms: { $gte: 180000, $lte: 300000 }
  },
  {
    _id: 0,
    track_name: 1,
    artists: 1,
    popularity: 1,
    duration_ms: 1,
    "audio_features.danceability": 1,
    "audio_features.energy": 1
  }
).limit(5).forEach(doc => printjson(doc));


// Завдання 2. Виконавці, у яких усі треки популярні

print("\n--- Завдання 2. Виконавці, у яких усі треки популярні ---");

db.tracks.aggregate([
  {
    $unwind: "$artists"
  },
  {
    $group: {
      _id: "$artists",
      track_count: { $sum: 1 },
      min_popularity: { $min: "$popularity" },
      avg_popularity: { $avg: "$popularity" }
    }
  },
  {
    $match: {
      track_count: { $gte: 3 },
      min_popularity: { $gte: 60 }
    }
  },
  {
    $project: {
      _id: 0,
      artist: "$_id",
      track_count: 1,
      min_popularity: 1,
      avg_popularity: { $round: ["$avg_popularity", 1] }
    }
  },
  {
    $sort: {
      avg_popularity: -1
    }
  },
  {
    $limit: 5
  }
]).forEach(doc => printjson(doc));


// Завдання 3. Нетипові треки

print("\n--- Завдання 3. Нетипові треки ---");

db.tracks.aggregate([
  {
    $group: {
      _id: "$track_genre",
      avg_tempo: { $avg: "$audio_features.tempo" },
      std_tempo: { $stdDevPop: "$audio_features.tempo" },
      tracks: {
        $push: {
          track_name: "$track_name",
          popularity: "$popularity",
          artists: "$artists",
          tempo: "$audio_features.tempo"
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      genre: "$_id",
      avg_tempo: { $round: ["$avg_tempo", 1] },
      outlier_threshold: {
        $round: [
          { $add: ["$avg_tempo", { $multiply: [2, "$std_tempo"] }] },
          1
        ]
      },
      outlier_tracks: {
        $filter: {
          input: "$tracks",
          as: "track",
          cond: {
            $gt: [
              "$$track.tempo",
              { $add: ["$avg_tempo", { $multiply: [2, "$std_tempo"] }] }
            ]
          }
        }
      }
    }
  },
  {
    $match: {
      "outlier_tracks.0": { $exists: true }
    }
  },
  {
    $project: {
      genre: 1,
      avg_tempo: 1,
      outlier_threshold: 1,
      example_outlier_track: { $arrayElemAt: ["$outlier_tracks", 0] }
    }
  },
  {
    $sort: {
      genre: 1
    }
  },
  {
    $limit: 5
  }
]).forEach(doc => printjson(doc));


// Завдання 4. Треки для фонової роботи

print("\n--- Завдання 4. Треки для фонової роботи ---");

db.tracks.find(
  {
    "audio_features.loudness": { $lt: -10 },
    "audio_features.speechiness": { $lt: 0.1 },
    "audio_features.instrumentalness": { $gt: 0.5 },
    explicit: false
  },
  {
    _id: 0,
    track_name: 1,
    artists: 1,
    track_genre: 1,
    popularity: 1,
    explicit: 1,
    "audio_features.loudness": 1,
    "audio_features.speechiness": 1,
    "audio_features.instrumentalness": 1
  }
).limit(5).forEach(doc => printjson(doc));