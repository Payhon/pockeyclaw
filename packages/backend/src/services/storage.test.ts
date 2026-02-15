/**
 * Property-based tests for Storage Service
 *
 * **Feature: supabase-backend, Property 12: File Upload Path Scoping**
 *
 * These tests verify the correctness properties of the storage service.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import fc from 'fast-check';
import {
  uploadFile,
  generateUserScopedPath,
  getSignedUrl,
  deleteFile,
  type StorageBucket,
} from './storage';
import type { SupabaseClientType } from '../lib/supabase';

// Helper to create a mock Supabase client for storage
function createMockSupabaseClient(options: {
  authUser?: { id: string } | null;
  authError?: Error | null;
  uploadSuccess?: boolean;
  uploadError?: { message: string } | null;
  uploadedPath?: string;
}): SupabaseClientType {
  const {
    authUser,
    authError,
    uploadSuccess = true,
    uploadError,
    uploadedPath,
  } = options;

  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: authUser ? { user: authUser } : { user: null },
        error: authError || null,
      }),
    },
    storage: {
      from: vi.fn().mockImplementation(() => ({
        upload: vi.fn().mockResolvedValue({
          data: uploadSuccess ? { path: uploadedPath, fullPath: `bucket/${uploadedPath}` } : null,
          error: uploadError || null,
        }),
        createSignedUrl: vi.fn().mockResolvedValue({
          data: { signedUrl: 'https://example.com/signed-url' },
          error: null,
        }),
        remove: vi.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      })),
    },
  } as unknown as SupabaseClientType;
}

// Arbitrary for generating valid file names
const validFileNameArbitrary = fc
  .string({ minLength: 1, maxLength: 50 })
  .filter((s) => s.trim().length > 0)
  .map((s) => s.replace(/[^a-zA-Z0-9._-]/g, '_') + '.txt');

// Arbitrary for storage buckets
const storageBucketArbitrary = fc.constantFrom<StorageBucket>(
  'avatars',
  'chat-attachments',
  'generated-images',
  'recordings'
);

describe('Storage Service Property Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * **Feature: supabase-backend, Property 12: File Upload Path Scoping**
   *
   * *For any* file uploaded by user A, the storage path SHALL contain user A's ID.
   *
   * **Validates: Requirements 8.2**
   */
  describe('Property 12: File Upload Path Scoping', () => {
    it('generateUserScopedPath should always include user ID as prefix', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validFileNameArbitrary,
          async (userId, fileName) => {
            const path = generateUserScopedPath(userId, fileName);

            // Property: path must start with userId followed by /
            expect(path.startsWith(`${userId}/`)).toBe(true);

            // Property: path must contain the sanitized filename
            const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
            expect(path).toBe(`${userId}/${sanitizedFileName}`);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('uploadFile should store files with user-scoped paths', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validFileNameArbitrary,
          storageBucketArbitrary,
          async (userId, fileName, bucket) => {
            const expectedPath = generateUserScopedPath(userId, fileName);

            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
              uploadSuccess: true,
              uploadedPath: expectedPath,
            });

            // Create a mock file
            const mockFile = new Blob(['test content'], { type: 'text/plain' });

            const result = await uploadFile(mockClient, {
              bucket,
              file: mockFile,
              fileName,
            });

            expect(result.success).toBe(true);
            expect(result.path).toBeDefined();

            // Property: the returned path must contain the user's ID
            expect(result.path?.startsWith(`${userId}/`)).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('uploaded path should never contain another user ID', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.uuid(),
          validFileNameArbitrary,
          storageBucketArbitrary,
          async (userAId, userBId, fileName, bucket) => {
            // Ensure different users
            fc.pre(userAId !== userBId);

            const expectedPath = generateUserScopedPath(userAId, fileName);

            const mockClient = createMockSupabaseClient({
              authUser: { id: userAId },
              uploadSuccess: true,
              uploadedPath: expectedPath,
            });

            const mockFile = new Blob(['test content'], { type: 'text/plain' });

            const result = await uploadFile(mockClient, {
              bucket,
              file: mockFile,
              fileName,
            });

            expect(result.success).toBe(true);

            // Property: path must contain user A's ID, not user B's ID
            expect(result.path?.startsWith(`${userAId}/`)).toBe(true);
            expect(result.path?.startsWith(`${userBId}/`)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('generateUserScopedPath should sanitize filenames to prevent path traversal', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.string({ minLength: 1, maxLength: 100 }),
          async (userId, rawFileName) => {
            const path = generateUserScopedPath(userId, rawFileName);

            // Property: path should never contain path traversal sequences
            expect(path).not.toContain('..');
            expect(path).not.toContain('//');

            // Property: path should always start with userId/
            expect(path.startsWith(`${userId}/`)).toBe(true);

            // Property: the filename portion should only contain safe characters
            const fileNamePortion = path.substring(userId.length + 1);
            expect(fileNamePortion).toMatch(/^[a-zA-Z0-9._-]*$/);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should fail upload when user is not authenticated', async () => {
      await fc.assert(
        fc.asyncProperty(
          validFileNameArbitrary,
          storageBucketArbitrary,
          async (fileName, bucket) => {
            const mockClient = createMockSupabaseClient({
              authUser: null,
            });

            const mockFile = new Blob(['test content'], { type: 'text/plain' });

            const result = await uploadFile(mockClient, {
              bucket,
              file: mockFile,
              fileName,
            });

            expect(result.success).toBe(false);
            expect(result.error).toBe('Not authenticated');
          }
        ),
        { numRuns: 50 }
      );
    });

    it('getSignedUrl should only allow access to user-owned files', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.uuid(),
          validFileNameArbitrary,
          storageBucketArbitrary,
          async (ownerUserId, otherUserId, fileName, bucket) => {
            // Ensure different users
            fc.pre(ownerUserId !== otherUserId);

            const ownerPath = generateUserScopedPath(ownerUserId, fileName);

            // User trying to access another user's file
            const mockClient = createMockSupabaseClient({
              authUser: { id: otherUserId },
            });

            const result = await getSignedUrl(mockClient, bucket, ownerPath);

            // Property: should deny access to files not owned by the user
            expect(result.success).toBe(false);
            expect(result.error).toBe('Access denied: file does not belong to user');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('getSignedUrl should allow access to user-owned files', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validFileNameArbitrary,
          storageBucketArbitrary,
          async (userId, fileName, bucket) => {
            const userPath = generateUserScopedPath(userId, fileName);

            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
            });

            const result = await getSignedUrl(mockClient, bucket, userPath);

            // Property: should allow access to user's own files
            expect(result.success).toBe(true);
            expect(result.signedUrl).toBeDefined();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('deleteFile should only allow deletion of user-owned files', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.uuid(),
          validFileNameArbitrary,
          storageBucketArbitrary,
          async (ownerUserId, otherUserId, fileName, bucket) => {
            // Ensure different users
            fc.pre(ownerUserId !== otherUserId);

            const ownerPath = generateUserScopedPath(ownerUserId, fileName);

            // User trying to delete another user's file
            const mockClient = createMockSupabaseClient({
              authUser: { id: otherUserId },
            });

            const result = await deleteFile(mockClient, bucket, ownerPath);

            // Property: should deny deletion of files not owned by the user
            expect(result.success).toBe(false);
            expect(result.error).toBe('Access denied: file does not belong to user');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('deleteFile should allow deletion of user-owned files', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validFileNameArbitrary,
          storageBucketArbitrary,
          async (userId, fileName, bucket) => {
            const userPath = generateUserScopedPath(userId, fileName);

            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
            });

            const result = await deleteFile(mockClient, bucket, userPath);

            // Property: should allow deletion of user's own files
            expect(result.success).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
