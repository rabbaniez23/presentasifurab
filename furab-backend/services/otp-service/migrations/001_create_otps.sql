-- Migration: 001_create_otps.sql
-- Creates the otps table for otp-service.

CREATE TABLE IF NOT EXISTS otps (
    otp_id     VARCHAR(36) PRIMARY KEY,
    target     VARCHAR(100) NOT NULL,
    otp_code   VARCHAR(10) NOT NULL,
    expired_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otps_target ON otps(target);
CREATE INDEX IF NOT EXISTS idx_otps_created_at ON otps(created_at DESC);
