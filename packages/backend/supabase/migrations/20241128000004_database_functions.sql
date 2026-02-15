-- Database Functions Migration
-- Creates stored functions for atomic operations
-- Requirements: 9.1, 10.1

-- ============================================================================
-- FUNCTION: record_purchase
-- Atomically records a purchase and updates user credits
-- Premium products (containing 'premium' in product_id) get 2x credits
-- Requirements: 9.1
-- ============================================================================
CREATE OR REPLACE FUNCTION public.record_purchase(
  p_user_id UUID,
  p_product_id TEXT,
  p_quantity INTEGER
)
RETURNS TABLE (
  purchase_id UUID,
  credits_added INTEGER,
  new_balance INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_purchase_id UUID;
  v_credits_added INTEGER;
  v_new_balance INTEGER;
  v_is_premium BOOLEAN;
BEGIN
  -- Check if product is premium (2x credits)
  v_is_premium := p_product_id ILIKE '%premium%';
  
  -- Calculate credits to add
  IF v_is_premium THEN
    v_credits_added := p_quantity * 2;
  ELSE
    v_credits_added := p_quantity;
  END IF;
  
  -- Insert purchase record
  INSERT INTO purchases (user_id, product_id, quantity, credits_added, purchase_date)
  VALUES (p_user_id, p_product_id, p_quantity, v_credits_added, NOW())
  RETURNING id INTO v_purchase_id;
  
  -- Update user credits atomically
  UPDATE users
  SET 
    credits = credits + v_credits_added,
    updated_at = NOW()
  WHERE id = p_user_id
  RETURNING credits INTO v_new_balance;
  
  -- Return results
  RETURN QUERY SELECT v_purchase_id, v_credits_added, v_new_balance;
END;
$$;

-- ============================================================================
-- FUNCTION: grant_initial_credits
-- Grants initial credits to a user for a new device
-- Only grants if the device hasn't received a grant before
-- Handles credit transfer between users on same device
-- Requirements: 10.1
-- ============================================================================
CREATE OR REPLACE FUNCTION public.grant_initial_credits(
  p_user_id UUID,
  p_device_id TEXT,
  p_grant_type TEXT DEFAULT 'initial_tier',
  p_credits_amount INTEGER DEFAULT 25
)
RETURNS TABLE (
  granted BOOLEAN,
  credits_added INTEGER,
  new_balance INTEGER,
  previous_user_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_grant RECORD;
  v_granted BOOLEAN := false;
  v_credits_added INTEGER := 0;
  v_new_balance INTEGER;
  v_previous_user_id UUID := NULL;
BEGIN
  -- Check for existing grant on this device
  SELECT * INTO v_existing_grant
  FROM device_grants
  WHERE device_id = p_device_id AND grant_type = p_grant_type
  LIMIT 1;
  
  IF v_existing_grant IS NULL THEN
    -- No existing grant - create new grant and add credits
    INSERT INTO device_grants (device_id, user_id, grant_type, granted_at)
    VALUES (p_device_id, p_user_id, p_grant_type, NOW());
    
    -- Add credits to user
    UPDATE users
    SET 
      credits = credits + p_credits_amount,
      updated_at = NOW()
    WHERE id = p_user_id
    RETURNING credits INTO v_new_balance;
    
    v_granted := true;
    v_credits_added := p_credits_amount;
    
  ELSIF v_existing_grant.user_id IS NULL OR v_existing_grant.user_id != p_user_id THEN
    -- Grant exists but for different user - transfer credits
    v_previous_user_id := v_existing_grant.user_id;
    
    -- If previous user exists, remove credits from them
    IF v_previous_user_id IS NOT NULL THEN
      UPDATE users
      SET 
        credits = GREATEST(0, credits - p_credits_amount),
        updated_at = NOW()
      WHERE id = v_previous_user_id;
    END IF;
    
    -- Update grant to new user
    UPDATE device_grants
    SET 
      user_id = p_user_id,
      granted_at = NOW()
    WHERE id = v_existing_grant.id;
    
    -- Add credits to new user
    UPDATE users
    SET 
      credits = credits + p_credits_amount,
      updated_at = NOW()
    WHERE id = p_user_id
    RETURNING credits INTO v_new_balance;
    
    v_granted := true;
    v_credits_added := p_credits_amount;
    
  ELSE
    -- Same user, same device - no additional credits
    SELECT credits INTO v_new_balance
    FROM users
    WHERE id = p_user_id;
    
    v_granted := false;
    v_credits_added := 0;
  END IF;
  
  RETURN QUERY SELECT v_granted, v_credits_added, v_new_balance, v_previous_user_id;
END;
$$;

-- ============================================================================
-- FUNCTION: deduct_credits
-- Atomically deducts credits from a user
-- Returns false if insufficient credits
-- ============================================================================
CREATE OR REPLACE FUNCTION public.deduct_credits(
  p_user_id UUID,
  p_amount INTEGER
)
RETURNS TABLE (
  success BOOLEAN,
  new_balance INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_credits INTEGER;
  v_new_balance INTEGER;
BEGIN
  -- Get current credits with row lock
  SELECT credits INTO v_current_credits
  FROM users
  WHERE id = p_user_id
  FOR UPDATE;
  
  IF v_current_credits IS NULL THEN
    RETURN QUERY SELECT false, 0;
    RETURN;
  END IF;
  
  IF v_current_credits < p_amount THEN
    RETURN QUERY SELECT false, v_current_credits;
    RETURN;
  END IF;
  
  -- Deduct credits
  UPDATE users
  SET 
    credits = credits - p_amount,
    updated_at = NOW()
  WHERE id = p_user_id
  RETURNING credits INTO v_new_balance;
  
  RETURN QUERY SELECT true, v_new_balance;
END;
$$;

-- ============================================================================
-- FUNCTION: cleanup_expired_password_reset_tokens
-- Removes expired and used password reset tokens
-- Can be called periodically via pg_cron or manually
-- ============================================================================
CREATE OR REPLACE FUNCTION public.cleanup_expired_password_reset_tokens()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted_count INTEGER;
BEGIN
  DELETE FROM password_reset_tokens
  WHERE expires_at < NOW() OR used = true;
  
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RETURN v_deleted_count;
END;
$$;
