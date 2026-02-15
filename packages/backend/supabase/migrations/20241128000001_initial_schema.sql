-- Core Schema Migration
-- Creates core tables for VibeFast Supabase Clean baseline
-- Feature tables are added via CLI when features are installed

-- ============================================================================
-- USERS TABLE
-- Extends Supabase auth.users with application-specific fields
-- ============================================================================
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  name TEXT,
  phone TEXT,
  image TEXT,
  email_verified_at TIMESTAMPTZ,
  is_anonymous BOOLEAN DEFAULT false,
  credits INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- DEVICE_GRANTS TABLE
-- Tracks initial credit grants per device
-- ============================================================================
CREATE TABLE device_grants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  grant_type TEXT NOT NULL,
  granted_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- PUSH_TOKENS TABLE
-- Stores push notification tokens and preferences
-- ============================================================================
CREATE TABLE push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  paused BOOLEAN DEFAULT false,
  device_info JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- PASSWORD_RESET_TOKENS TABLE
-- Stores password reset tokens with expiration
-- ============================================================================
CREATE TABLE password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- INDEXES
-- Performance indexes for common query patterns
-- ============================================================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_device_grants_device_id ON device_grants(device_id);
CREATE INDEX idx_device_grants_device_grant_type ON device_grants(device_id, grant_type);
CREATE INDEX idx_device_grants_user_id ON device_grants(user_id);
CREATE INDEX idx_push_tokens_user_id ON push_tokens(user_id);
CREATE INDEX idx_push_tokens_token ON push_tokens(token);
CREATE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
