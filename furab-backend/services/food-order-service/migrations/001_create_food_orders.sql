-- Migration: 001_create_food_orders.sql
-- Creates the food_orders table for food-order-service.

CREATE TABLE IF NOT EXISTS food_orders (
    id               VARCHAR(36) PRIMARY KEY,
    user_id          VARCHAR(36) NOT NULL,
    merchant_id      VARCHAR(36) NOT NULL,
    driver_id        VARCHAR(36),
    items            JSONB NOT NULL,
    status           VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'PICKED_UP', 'DELIVERING', 'COMPLETED', 'CANCELLED')),
    payment_status   VARCHAR(20) NOT NULL DEFAULT 'NONE' CHECK (payment_status IN ('NONE', 'AUTHORIZED', 'CAPTURED', 'REFUNDED')),
    sub_total        DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    delivery_fee     DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    discount         DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    total_amount     DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    delivery_lat     DOUBLE PRECISION NOT NULL,
    delivery_lng     DOUBLE PRECISION NOT NULL,
    delivery_address TEXT NOT NULL,
    merchant_lat     DOUBLE PRECISION NOT NULL,
    merchant_lng     DOUBLE PRECISION NOT NULL,
    merchant_address TEXT NOT NULL,
    cancelled_by     VARCHAR(36),
    cancel_reason    TEXT,
    notes            TEXT,
    created_at       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_food_orders_user_id ON food_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_food_orders_merchant_id ON food_orders(merchant_id);
CREATE INDEX IF NOT EXISTS idx_food_orders_driver_id ON food_orders(driver_id);
CREATE INDEX IF NOT EXISTS idx_food_orders_created_at ON food_orders(created_at DESC);
