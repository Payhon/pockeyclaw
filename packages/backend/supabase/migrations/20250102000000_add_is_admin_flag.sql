-- Add admin flag for gated dashboards
-- Requirements: 1.1+

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT false;

COMMENT ON COLUMN users.is_admin IS 'Indicates elevated admin access for internal dashboards';
