-- Furab Database Initialization Script
-- Run with: psql -U furab -h localhost -f scripts/init-db.sql

-- 1. auth_service
\c auth_service;

CREATE TABLE IF NOT EXISTS sessions (
    session_id VARCHAR(36) PRIMARY KEY,
    user_id    VARCHAR(36) NOT NULL,
    token      VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);

-- 2. otp_service
\c otp_service;

CREATE TABLE IF NOT EXISTS otps (
    otp_id     VARCHAR(36) PRIMARY KEY,
    target     VARCHAR(100) NOT NULL,
    otp_code   VARCHAR(10) NOT NULL,
    expired_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otps_target ON otps(target);
CREATE INDEX IF NOT EXISTS idx_otps_created_at ON otps(created_at DESC);

-- 3. user_service
\c user_service;

CREATE TABLE IF NOT EXISTS users (
    user_id    VARCHAR(36) PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    phone      VARCHAR(20) NOT NULL UNIQUE,
    email      VARCHAR(100) NOT NULL UNIQUE,
    status     VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 4. driver_service
\c driver_service;

CREATE TABLE IF NOT EXISTS drivers (
    driver_id    VARCHAR(36) PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    phone        VARCHAR(20) NOT NULL UNIQUE,
    vehicle_type VARCHAR(50) NOT NULL,
    status       VARCHAR(20) NOT NULL DEFAULT 'OFFLINE' CHECK (status IN ('ONLINE', 'OFFLINE', 'BUSY')),
    created_at   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS driver_locations (
    driver_id VARCHAR(36) PRIMARY KEY REFERENCES drivers(driver_id) ON DELETE CASCADE,
    latitude  DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_drivers_phone ON drivers(phone);
CREATE INDEX IF NOT EXISTS idx_drivers_status ON drivers(status);

-- 5. ride_order_service
\c ride_order_service;

CREATE TABLE IF NOT EXISTS ride_orders (
    id                 VARCHAR(36) PRIMARY KEY,
    user_id            VARCHAR(36) NOT NULL,
    driver_id          VARCHAR(36),
    pickup_lat         DOUBLE PRECISION NOT NULL,
    pickup_lng         DOUBLE PRECISION NOT NULL,
    pickup_address     TEXT NOT NULL,
    dropoff_lat        DOUBLE PRECISION NOT NULL,
    dropoff_lng        DOUBLE PRECISION NOT NULL,
    dropoff_address    TEXT NOT NULL,
    status             VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    payment_status     VARCHAR(20) NOT NULL DEFAULT 'NONE',
    fare               DOUBLE PRECISION NOT NULL DEFAULT 0,
    distance           DOUBLE PRECISION NOT NULL DEFAULT 0,
    estimated_duration INTEGER NOT NULL DEFAULT 0,
    cancelled_by       VARCHAR(20),
    cancel_reason      TEXT,
    created_at         TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ride_orders_user_id ON ride_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_ride_orders_driver_id ON ride_orders(driver_id);
CREATE INDEX IF NOT EXISTS idx_ride_orders_status ON ride_orders(status);
CREATE INDEX IF NOT EXISTS idx_ride_orders_created_at ON ride_orders(created_at DESC);

ALTER TABLE ride_orders DROP CONSTRAINT IF EXISTS chk_ride_status;
ALTER TABLE ride_orders ADD CONSTRAINT chk_ride_status CHECK (status IN ('PENDING', 'ASSIGNED', 'PICKING_UP', 'ON_THE_WAY', 'COMPLETED', 'CANCELLED'));

ALTER TABLE ride_orders DROP CONSTRAINT IF EXISTS chk_ride_payment_status;
ALTER TABLE ride_orders ADD CONSTRAINT chk_ride_payment_status CHECK (payment_status IN ('NONE', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED'));

-- 6. food_order_service
\c food_order_service;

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

-- 7. payment_service
\c payment_service;

CREATE TABLE IF NOT EXISTS payment_methods (
    id                 VARCHAR(36) PRIMARY KEY,
    method_name        VARCHAR(100) NOT NULL,
    provider           VARCHAR(50) NOT NULL,
    created_at         TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
    id                      VARCHAR(36) PRIMARY KEY,
    order_id                VARCHAR(36) NOT NULL,
    user_id                 VARCHAR(36) NOT NULL,
    amount                  DOUBLE PRECISION NOT NULL,
    final_amount            DOUBLE PRECISION NOT NULL,
    method_id               VARCHAR(36) NOT NULL REFERENCES payment_methods(id),
    payment_detail          TEXT NOT NULL,
    payment_status          VARCHAR(20) NOT NULL DEFAULT 'pending',
    transaction_reference   VARCHAR(100) NOT NULL,
    idempotency_key         VARCHAR(100) UNIQUE,
    transaction_time        TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payment_logs (
    id              SERIAL PRIMARY KEY,
    payment_id      VARCHAR(36) NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    status          VARCHAR(20) NOT NULL,
    timestamp       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_payments_idempotency_key ON payments(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_payments_transaction_reference ON payments(transaction_reference);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_payment_logs_payment_id ON payment_logs(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_logs_status ON payment_logs(status);
CREATE INDEX IF NOT EXISTS idx_payment_logs_timestamp ON payment_logs(timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_payment_methods_provider ON payment_methods(provider);

ALTER TABLE payments DROP CONSTRAINT IF EXISTS chk_payment_status;
ALTER TABLE payments ADD CONSTRAINT chk_payment_status CHECK (payment_status IN ('pending', 'authorized', 'captured', 'refunded', 'failed', 'cancelled'));

ALTER TABLE payment_logs DROP CONSTRAINT IF EXISTS chk_payment_log_status;
ALTER TABLE payment_logs ADD CONSTRAINT chk_payment_log_status CHECK (status IN ('pending', 'authorized', 'captured', 'refunded', 'failed', 'cancelled'));

ALTER TABLE payments DROP CONSTRAINT IF EXISTS chk_payment_amounts;
ALTER TABLE payments ADD CONSTRAINT chk_payment_amounts CHECK (amount > 0 AND final_amount > 0 AND final_amount <= amount);

-- 8. wallet_service
\c wallet_service;

CREATE TABLE IF NOT EXISTS wallets (
    wallet_id  VARCHAR(36) PRIMARY KEY,
    user_id    VARCHAR(36) NOT NULL UNIQUE,
    balance    DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
    transaction_id  VARCHAR(36) PRIMARY KEY,
    wallet_id       VARCHAR(36) NOT NULL REFERENCES wallets(wallet_id) ON DELETE CASCADE,
    reference_id    VARCHAR(36) NOT NULL,
    amount          DOUBLE PRECISION NOT NULL,
    type            VARCHAR(20) NOT NULL CHECK (type IN ('hold', 'release', 'debit', 'credit', 'refund')),
    status          VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'success', 'failed', 'cancelled')),
    current_balance DOUBLE PRECISION NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_wallet_id ON wallet_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_reference_id ON wallet_transactions(reference_id);

-- 9. settlement_service
\c settlement_service;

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

-- 10. pricing_service
\c pricing_service;

CREATE TABLE IF NOT EXISTS pricing_rules (
    rule_id     VARCHAR(50) PRIMARY KEY,
    type        VARCHAR(50) NOT NULL,
    value       DOUBLE PRECISION NOT NULL,
    description TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_pricing_rules_type ON pricing_rules(type);

-- 11. promo_service
\c promo_service;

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

-- 12. merchant_service
\c merchant_service;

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

-- 13. menu_service
\c menu_service;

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

-- 14. rating_service
\c rating_service;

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

-- 15. review_service
\c review_service;

CREATE TABLE IF NOT EXISTS reviews (
    id          VARCHAR(36) PRIMARY KEY,
    user_id     VARCHAR(36) NOT NULL,
    merchant_id VARCHAR(36) NOT NULL,
    order_id    VARCHAR(36) NOT NULL,
    rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    image_url   TEXT,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_merchant ON reviews(merchant_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_order ON reviews(order_id);

-- 16. audit_log_service
\c audit_log_service;

CREATE TABLE IF NOT EXISTS audit_logs (
    id          VARCHAR(36) PRIMARY KEY,
    user_id     VARCHAR(36),
    action      VARCHAR(50) NOT NULL,
    entity      VARCHAR(50) NOT NULL,
    entity_id   VARCHAR(36),
    old_data    TEXT,
    new_data    TEXT,
    ip_address  VARCHAR(45),
    user_agent  TEXT,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
