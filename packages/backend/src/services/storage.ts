/**
 * Storage Service
 *
 * Handles file storage operations including uploadFile, getSignedUrl, and deleteFile.
 * All files are stored with user-scoped paths to ensure data isolation.
 *
 * Requirements: 8.1, 8.2, 8.3
 */

import type { SupabaseClientType } from '../lib/supabase';

/**
 * Available storage buckets
 */
export type StorageBucket =
  | 'avatars'
  | 'chat-attachments'
  | 'generated-images'
  | 'recordings';

export interface UploadFileInput {
  bucket: StorageBucket;
  file: File | Blob | ArrayBuffer;
  fileName: string;
  contentType?: string;
  upsert?: boolean;
}

export interface UploadFileResult {
  success: boolean;
  path?: string;
  fullPath?: string;
  error?: string;
}

export interface GetSignedUrlResult {
  success: boolean;
  signedUrl?: string;
  error?: string;
}

export interface DeleteFileResult {
  success: boolean;
  error?: string;
}

export interface ListFilesResult {
  success: boolean;
  files?: Array<{
    name: string;
    id: string | null;
    created_at: string | null;
    updated_at: string | null;
    metadata: Record<string, unknown> | null;
  }>;
  error?: string;
}

export interface GetPublicUrlResult {
  success: boolean;
  publicUrl?: string;
  error?: string;
}

/**
 * Default signed URL expiration time in seconds (1 hour)
 */
const DEFAULT_SIGNED_URL_EXPIRY = 3600;

/**
 * Generate a user-scoped file path
 *
 * All files are stored under a folder named with the user's ID to ensure
 * data isolation via RLS policies.
 *
 * @param userId - The user's ID
 * @param fileName - The original file name
 * @returns User-scoped path in format: {userId}/{fileName}
 */
export function generateUserScopedPath(userId: string, fileName: string): string {
  // Sanitize filename to remove any path traversal attempts
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${userId}/${sanitizedFileName}`;
}

/**
 * Upload a file to storage
 *
 * Files are stored with user-scoped paths to ensure data isolation.
 * The path format is: {userId}/{fileName}
 *
 * @param supabase - Supabase client (authenticated)
 * @param input - Upload parameters
 * @returns The storage path of the uploaded file
 *
 * Requirements: 8.2
 */
export async function uploadFile(
  supabase: SupabaseClientType,
  input: UploadFileInput
): Promise<UploadFileResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  if (!input.bucket) {
    return { success: false, error: 'Bucket is required' };
  }

  if (!input.file) {
    return { success: false, error: 'File is required' };
  }

  if (!input.fileName) {
    return { success: false, error: 'File name is required' };
  }

  // Generate user-scoped path
  const path = generateUserScopedPath(authData.user.id, input.fileName);

  // Upload the file
  const { data, error: uploadError } = await supabase.storage
    .from(input.bucket)
    .upload(path, input.file, {
      contentType: input.contentType,
      upsert: input.upsert ?? false,
    });

  if (uploadError) {
    return { success: false, error: `Failed to upload file: ${uploadError.message}` };
  }

  return {
    success: true,
    path: data.path,
    fullPath: data.fullPath,
  };
}


/**
 * Get a signed URL for a private file
 *
 * Generates a time-limited URL that can be used to access a private file.
 * The URL expires after the specified duration (default: 1 hour).
 *
 * @param supabase - Supabase client (authenticated)
 * @param bucket - The storage bucket
 * @param path - The file path (should include user ID prefix)
 * @param expiresIn - URL expiration time in seconds (default: 3600)
 * @returns A signed URL for the file
 *
 * Requirements: 8.3
 */
export async function getSignedUrl(
  supabase: SupabaseClientType,
  bucket: StorageBucket,
  path: string,
  expiresIn: number = DEFAULT_SIGNED_URL_EXPIRY
): Promise<GetSignedUrlResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  if (!bucket) {
    return { success: false, error: 'Bucket is required' };
  }

  if (!path) {
    return { success: false, error: 'Path is required' };
  }

  // Verify the path belongs to the current user (starts with their user ID)
  const userId = authData.user.id;
  if (!path.startsWith(`${userId}/`)) {
    return { success: false, error: 'Access denied: file does not belong to user' };
  }

  // Generate signed URL
  const { data, error: signedUrlError } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);

  if (signedUrlError) {
    return { success: false, error: `Failed to create signed URL: ${signedUrlError.message}` };
  }

  return {
    success: true,
    signedUrl: data.signedUrl,
  };
}

/**
 * Get a public URL for a file in a public bucket
 *
 * Only works for public buckets like 'avatars'.
 *
 * @param supabase - Supabase client
 * @param bucket - The storage bucket (should be public)
 * @param path - The file path
 * @returns A public URL for the file
 */
export async function getPublicUrl(
  supabase: SupabaseClientType,
  bucket: StorageBucket,
  path: string
): Promise<GetPublicUrlResult> {
  if (!bucket) {
    return { success: false, error: 'Bucket is required' };
  }

  if (!path) {
    return { success: false, error: 'Path is required' };
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);

  return {
    success: true,
    publicUrl: data.publicUrl,
  };
}

/**
 * Delete a file from storage
 *
 * Removes a file from the specified bucket. Only the file owner can delete
 * their files due to RLS policies.
 *
 * @param supabase - Supabase client (authenticated)
 * @param bucket - The storage bucket
 * @param path - The file path to delete
 * @returns Success or error
 *
 * Requirements: 8.2 (implied - file management)
 */
export async function deleteFile(
  supabase: SupabaseClientType,
  bucket: StorageBucket,
  path: string
): Promise<DeleteFileResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  if (!bucket) {
    return { success: false, error: 'Bucket is required' };
  }

  if (!path) {
    return { success: false, error: 'Path is required' };
  }

  // Verify the path belongs to the current user
  const userId = authData.user.id;
  if (!path.startsWith(`${userId}/`)) {
    return { success: false, error: 'Access denied: file does not belong to user' };
  }

  // Delete the file
  const { error: deleteError } = await supabase.storage
    .from(bucket)
    .remove([path]);

  if (deleteError) {
    return { success: false, error: `Failed to delete file: ${deleteError.message}` };
  }

  return { success: true };
}

/**
 * Delete multiple files from storage
 *
 * Removes multiple files from the specified bucket. Only files owned by
 * the current user will be deleted.
 *
 * @param supabase - Supabase client (authenticated)
 * @param bucket - The storage bucket
 * @param paths - Array of file paths to delete
 * @returns Success or error
 */
export async function deleteFiles(
  supabase: SupabaseClientType,
  bucket: StorageBucket,
  paths: string[]
): Promise<DeleteFileResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  if (!bucket) {
    return { success: false, error: 'Bucket is required' };
  }

  if (!paths || paths.length === 0) {
    return { success: false, error: 'Paths are required' };
  }

  // Verify all paths belong to the current user
  const userId = authData.user.id;
  const invalidPaths = paths.filter(path => !path.startsWith(`${userId}/`));
  if (invalidPaths.length > 0) {
    return { success: false, error: 'Access denied: some files do not belong to user' };
  }

  // Delete the files
  const { error: deleteError } = await supabase.storage
    .from(bucket)
    .remove(paths);

  if (deleteError) {
    return { success: false, error: `Failed to delete files: ${deleteError.message}` };
  }

  return { success: true };
}

/**
 * List files in a user's folder
 *
 * Lists all files in the user's folder within the specified bucket.
 *
 * @param supabase - Supabase client (authenticated)
 * @param bucket - The storage bucket
 * @param options - List options (limit, offset, search)
 * @returns List of files
 */
export async function listFiles(
  supabase: SupabaseClientType,
  bucket: StorageBucket,
  options?: {
    limit?: number;
    offset?: number;
    search?: string;
  }
): Promise<ListFilesResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  if (!bucket) {
    return { success: false, error: 'Bucket is required' };
  }

  // List files in the user's folder
  const { data, error: listError } = await supabase.storage
    .from(bucket)
    .list(authData.user.id, {
      limit: options?.limit ?? 100,
      offset: options?.offset ?? 0,
      search: options?.search,
    });

  if (listError) {
    return { success: false, error: `Failed to list files: ${listError.message}` };
  }

  return {
    success: true,
    files: data.map(file => ({
      name: file.name,
      id: file.id,
      created_at: file.created_at,
      updated_at: file.updated_at,
      metadata: file.metadata,
    })),
  };
}

/**
 * Download a file from storage
 *
 * Downloads a file as a Blob. Only the file owner can download their files.
 *
 * @param supabase - Supabase client (authenticated)
 * @param bucket - The storage bucket
 * @param path - The file path
 * @returns The file as a Blob
 */
export async function downloadFile(
  supabase: SupabaseClientType,
  bucket: StorageBucket,
  path: string
): Promise<{ success: boolean; data?: Blob; error?: string }> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  if (!bucket) {
    return { success: false, error: 'Bucket is required' };
  }

  if (!path) {
    return { success: false, error: 'Path is required' };
  }

  // For private buckets, verify the path belongs to the current user
  if (bucket !== 'avatars' && !path.startsWith(`${authData.user.id}/`)) {
    return { success: false, error: 'Access denied: file does not belong to user' };
  }

  // Download the file
  const { data, error: downloadError } = await supabase.storage
    .from(bucket)
    .download(path);

  if (downloadError) {
    return { success: false, error: `Failed to download file: ${downloadError.message}` };
  }

  return { success: true, data };
}

export const storageService = {
  uploadFile,
  getSignedUrl,
  getPublicUrl,
  deleteFile,
  deleteFiles,
  listFiles,
  downloadFile,
  generateUserScopedPath,
};
