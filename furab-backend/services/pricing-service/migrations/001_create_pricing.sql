-- Migration: 001_create_pricing.sql
-- Creates the pricing_rules table for pricing-service.

CREATE TABLE IF NOT EXISTS pricing_rules (
    rule_id     VARCHAR(50) PRIMARY KEY,
    type        VARCHAR(50) NOT NULL,
    value       DOUBLE PRECISION NOT NULL,
    description TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_pricing_rules_type ON pricing_rules(type);
