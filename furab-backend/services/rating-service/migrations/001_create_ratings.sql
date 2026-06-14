-- Migration: 001_create_ratings.sql
-- Creates the ratings table for rating-service.

CREATE TABLE IF NOT EXISTS ratings (
    id          VARCHAR(36) PRIMARY KEY,
    user_id     VARCHAR(36) NOT NULL,
    target_id   VARCHAR(36) NOT NULL,
    target_type VARCHAR(20) NOT NULL,
    score       INTEGER NOT NULL CHECK (score BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ratings_target ON ratings(target_id, target_type);
CREATE INDEX IF NOT EXISTS idx_ratings_user ON ratings(user_id);
