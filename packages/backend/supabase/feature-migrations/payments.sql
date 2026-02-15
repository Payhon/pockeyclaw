-- Payments Feature Migration
-- Creates tables for purchases/credits tracking
-- Run this migration when adding the payments feature via CLI

-- ============================================================================
-- PURCHASES TABLE
-- Records credit purchases and transactions
-- ============================================================================
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  credits_added INTEGER NOT NULL,
  purchase_date TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_purchases_user_id ON purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_purchases_purchase_date ON purchases(purchase_date);

-- ============================================================================
-- RLS POLICIES
-- ============================================================================
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "purchases_select_own" ON purchases
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "purchases_insert_own" ON purchases
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Note: UPDATE and DELETE not allowed for purchases (immutable records)
