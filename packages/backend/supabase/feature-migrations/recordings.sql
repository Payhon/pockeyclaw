-- Audio Recorder Feature Migration
-- Creates tables for recording metadata and storage
-- Run this migration when adding the audio-recorder feature via CLI

-- ============================================================================
-- RECORDINGS TABLE
-- Stores audio recording metadata
-- ============================================================================
CREATE TABLE IF NOT EXISTS recordings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT,
  file_uri TEXT NOT NULL,
  duration INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'completed')),
  metering JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_recordings_user_id_status ON recordings(user_id, status);

-- ============================================================================
-- RLS POLICIES
-- ============================================================================
ALTER TABLE recordings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "recordings_select_own" ON recordings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "recordings_insert_own" ON recordings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "recordings_update_own" ON recordings
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "recordings_delete_own" ON recordings
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- STORAGE BUCKET - recordings
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'recordings',
  'recordings',
  false,
  104857600,  -- 100MB limit
  ARRAY['audio/mpeg', 'audio/wav', 'audio/m4a', 'audio/aac', 'audio/ogg']
) ON CONFLICT (id) DO NOTHING;

-- Storage RLS for recordings
CREATE POLICY "Users can view their own recordings"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'recordings' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can upload their own recordings"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'recordings' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can update their own recordings"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'recordings' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'recordings' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete their own recordings"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'recordings' AND (storage.foldername(name))[1] = auth.uid()::text);
