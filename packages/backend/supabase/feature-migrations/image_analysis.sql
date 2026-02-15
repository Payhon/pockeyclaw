-- Image Analysis Feature Migration
-- Creates tables for AI image analysis results
-- Run this migration when adding the image-analysis feature via CLI

-- ============================================================================
-- IMAGE_ANALYSES TABLE
-- Stores AI image analysis requests and results
-- ============================================================================
CREATE TABLE IF NOT EXISTS image_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('processing', 'completed', 'failed')),
  image_storage_ids TEXT[] NOT NULL,
  analysis_config_id TEXT,
  preferences JSONB NOT NULL,
  results JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_image_analyses_user_id ON image_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_image_analyses_status ON image_analyses(status);

-- ============================================================================
-- RLS POLICIES
-- ============================================================================
ALTER TABLE image_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "image_analyses_select_own" ON image_analyses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "image_analyses_insert_own" ON image_analyses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "image_analyses_update_own" ON image_analyses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "image_analyses_delete_own" ON image_analyses
  FOR DELETE USING (auth.uid() = user_id);
