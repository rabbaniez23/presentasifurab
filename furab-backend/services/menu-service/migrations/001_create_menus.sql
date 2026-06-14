-- Migration: 001_create_menus.sql
-- Creates the menus table for menu-service.

CREATE TABLE IF NOT EXISTS menus (
    id           VARCHAR(36) PRIMARY KEY,
    merchant_id  VARCHAR(36) NOT NULL,
    name         VARCHAR(100) NOT NULL,
    description  TEXT,
    price        DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    category     VARCHAR(50) NOT NULL,
    image_url    TEXT,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_menus_merchant_id ON menus(merchant_id);
CREATE INDEX IF NOT EXISTS idx_menus_category ON menus(category);
