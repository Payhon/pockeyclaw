-- Image Generator Feature Migration
-- Creates tables for AI-generated images
-- Run this migration when adding the image-generator feature via CLI

-- ============================================================================
-- GENERATED_IMAGES TABLE
-- Stores AI-generated images metadata
-- ============================================================================
CREATE TABLE IF NOT EXISTS generated_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  image_url TEXT,
  storage_id TEXT,
  mime_type TEXT,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_generated_images_user_id ON generated_images(user_id);

-- ============================================================================
-- RLS POLICIES
-- ============================================================================
ALTER TABLE generated_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "generated_images_select_own" ON generated_images
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "generated_images_insert_own" ON generated_images
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "generated_images_update_own" ON generated_images
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "generated_images_delete_own" ON generated_images
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- STORAGE BUCKET - generated-images
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'generated-images',
  'generated-images',
  false,
  10485760,  -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Storage RLS for generated-images
CREATE POLICY "Users can view their own generated images"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'generated-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can upload their own generated images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'generated-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can update their own generated images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'generated-images' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'generated-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete their own generated images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'generated-images' AND (storage.foldername(name))[1] = auth.uid()::text);
