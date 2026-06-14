-- Migration: 001_create_merchants.sql
-- Creates the merchants table for merchant-service.

CREATE TABLE IF NOT EXISTS merchants (
    id          VARCHAR(36) PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    address     TEXT NOT NULL,
    description TEXT,
    rating      DOUBLE PRECISION DEFAULT 0.0,
    is_open     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_merchants_name ON merchants(name);
