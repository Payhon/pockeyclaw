-- Harden RLS policies to restrict to authenticated users while supporting anonymous sessions
-- Anonymous users still get a user_id; we scope policies to authenticated role + auth.uid()

-- USERS
DROP POLICY IF EXISTS "users_select_own" ON users;
CREATE POLICY "users_select_own" ON users
  FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "users_insert_own" ON users;
CREATE POLICY "users_insert_own" ON users
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "users_update_own" ON users;
CREATE POLICY "users_update_own" ON users
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- DEVICE_GRANTS (remove null user_id access; require authenticated)
DROP POLICY IF EXISTS "device_grants_select_own" ON device_grants;
CREATE POLICY "device_grants_select_own" ON device_grants
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "device_grants_insert" ON device_grants;
CREATE POLICY "device_grants_insert" ON device_grants
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "device_grants_update_own" ON device_grants;
CREATE POLICY "device_grants_update_own" ON device_grants
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- PUSH_TOKENS
DROP POLICY IF EXISTS "push_tokens_select_own" ON push_tokens;
CREATE POLICY "push_tokens_select_own" ON push_tokens
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "push_tokens_insert_own" ON push_tokens;
CREATE POLICY "push_tokens_insert_own" ON push_tokens
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "push_tokens_update_own" ON push_tokens;
CREATE POLICY "push_tokens_update_own" ON push_tokens
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "push_tokens_delete_own" ON push_tokens;
CREATE POLICY "push_tokens_delete_own" ON push_tokens
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- PASSWORD_RESET_TOKENS (allow reset flow pre-auth; tokens are hashed)
DROP POLICY IF EXISTS "password_reset_tokens_select_own" ON password_reset_tokens;
DROP POLICY IF EXISTS "password_reset_tokens_insert_own" ON password_reset_tokens;
DROP POLICY IF EXISTS "password_reset_tokens_update_own" ON password_reset_tokens;
CREATE POLICY "password_reset_tokens_manage" ON password_reset_tokens
  FOR ALL TO public USING (true) WITH CHECK (true);
