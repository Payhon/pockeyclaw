-- Core RLS Policies Migration
-- Enables Row Level Security on core tables
-- Feature-specific RLS policies are added via CLI migrations

-- ============================================================================
-- USERS TABLE RLS
-- Users can only view and update their own data
-- ============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_select_own" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "users_insert_own" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Note: DELETE not allowed for users table (handled by auth.users cascade)

-- ============================================================================
-- DEVICE_GRANTS TABLE RLS
-- Users can view grants for their user_id, insert new grants
-- ============================================================================
ALTER TABLE device_grants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "device_grants_select_own" ON device_grants
  FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "device_grants_insert" ON device_grants
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "device_grants_update_own" ON device_grants
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- PUSH_TOKENS TABLE RLS
-- Users can only manage their own push tokens
-- ============================================================================
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "push_tokens_select_own" ON push_tokens
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "push_tokens_insert_own" ON push_tokens
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "push_tokens_update_own" ON push_tokens
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "push_tokens_delete_own" ON push_tokens
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- PASSWORD_RESET_TOKENS TABLE RLS
-- Users can only access their own reset tokens
-- ============================================================================
ALTER TABLE password_reset_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "password_reset_tokens_select_own" ON password_reset_tokens
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "password_reset_tokens_insert_own" ON password_reset_tokens
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "password_reset_tokens_update_own" ON password_reset_tokens
  FOR UPDATE USING (auth.uid() = user_id);

-- Note: DELETE handled by expiration cleanup
