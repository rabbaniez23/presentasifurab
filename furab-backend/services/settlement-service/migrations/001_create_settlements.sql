-- Migration: 001_create_settlements.sql
-- Creates the settlements table for settlement-service.

CREATE TABLE IF NOT EXISTS settlements (
    settlement_id   VARCHAR(36) PRIMARY KEY,
    payment_id      VARCHAR(36) NOT NULL,
    order_id        VARCHAR(36) NOT NULL,
    total_amount    DOUBLE PRECISION NOT NULL,
    driver_amount   DOUBLE PRECISION NOT NULL,
    merchant_amount DOUBLE PRECISION NOT NULL,
    platform_fee    DOUBLE PRECISION NOT NULL,
    status          VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'success', 'failed')),
    idempotency_key VARCHAR(255) NOT NULL UNIQUE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_settlements_payment_id ON settlements(payment_id);
CREATE INDEX IF NOT EXISTS idx_settlements_idempotency_key ON settlements(idempotency_key);
