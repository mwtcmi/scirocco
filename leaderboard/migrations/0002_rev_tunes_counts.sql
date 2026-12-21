CREATE TABLE IF NOT EXISTS rev_tunes_counts (day TEXT NOT NULL, event TEXT NOT NULL, song TEXT NOT NULL, device TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, event, song, device));
