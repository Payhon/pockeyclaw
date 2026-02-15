-- Auth Triggers Migration
-- Creates triggers to sync auth.users with public.users table
-- Requirements: 2.1

-- ============================================================================
-- FUNCTION: handle_new_user
-- Called when a new user is created in auth.users
-- Creates corresponding record in public.users with credits initialized to 0
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (
    id,
    email,
    name,
    is_anonymous,
    credits,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name'),
    COALESCE((NEW.raw_user_meta_data->>'is_anonymous')::boolean, false),
    0,  -- Initialize credits to 0
    NOW(),
    NOW()
  );
  RETURN NEW;
END;
$$;

-- ============================================================================
-- TRIGGER: on_auth_user_created
-- Fires after a new user is inserted into auth.users
-- ============================================================================
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- FUNCTION: handle_user_updated
-- Called when a user is updated in auth.users
-- Syncs email and metadata changes to public.users
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_user_updated()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.users
  SET
    email = NEW.email,
    name = COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', users.name),
    email_verified_at = CASE 
      WHEN NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL 
      THEN NEW.email_confirmed_at 
      ELSE users.email_verified_at 
    END,
    updated_at = NOW()
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$;

-- ============================================================================
-- TRIGGER: on_auth_user_updated
-- Fires after a user is updated in auth.users
-- ============================================================================
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_user_updated();

-- ============================================================================
-- FUNCTION: handle_user_deleted
-- Called when a user is deleted from auth.users
-- Note: CASCADE on foreign key handles deletion, but this can be used for cleanup
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_user_deleted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- The CASCADE on the foreign key will handle deletion of public.users
  -- This function can be extended for additional cleanup if needed
  RETURN OLD;
END;
$$;

-- ============================================================================
-- TRIGGER: on_auth_user_deleted
-- Fires after a user is deleted from auth.users
-- ============================================================================
CREATE TRIGGER on_auth_user_deleted
  AFTER DELETE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_user_deleted();
