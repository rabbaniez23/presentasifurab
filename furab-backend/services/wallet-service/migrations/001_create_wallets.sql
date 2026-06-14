-- Migration: 001_create_wallets.sql
-- Creates wallets and wallet_transactions tables for the wallet-service.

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
