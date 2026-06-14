-- Migration: 001_create_promos.sql
-- Creates the promos table for promo-service.

CREATE TABLE IF NOT EXISTS promos (
    promo_id       VARCHAR(36) PRIMARY KEY,
    code           VARCHAR(50) NOT NULL UNIQUE,
    discount_type  VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value DOUBLE PRECISION NOT NULL,
    min_purchase   DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    max_discount   DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    expiry_date    TIMESTAMP WITH TIME ZONE NOT NULL,
    usage_limit    INTEGER NOT NULL DEFAULT 0,
    usage_count    INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_promos_code ON promos(code);
