-- Migration to fix storage RLS policies for chat-attachments

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own chat attachments" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own chat attachments" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own chat attachments" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own chat attachments" ON storage.objects;

-- Re-create policies with new logic
-- Users can view their own chat attachments
CREATE POLICY "Users can view their own chat attachments"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'chat-attachments' AND
  name LIKE auth.uid() || '/%'
);

-- Users can upload their own chat attachments
CREATE POLICY "Users can upload their own chat attachments"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'chat-attachments' AND
  name LIKE auth.uid() || '/%'
);

-- Users can update their own chat attachments
CREATE POLICY "Users can update their own chat attachments"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'chat-attachments' AND
  name LIKE auth.uid() || '/%'
)
WITH CHECK (
  bucket_id = 'chat-attachments' AND
  name LIKE auth.uid() || '/%'
);

-- Users can delete their own chat attachments
CREATE POLICY "Users can delete their own chat attachments"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'chat-attachments' AND
  name LIKE auth.uid() || '/%'
);
