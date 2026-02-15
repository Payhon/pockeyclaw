/**
 * Property-based tests for Users Service
 *
 * **Feature: supabase-backend, Property 2: Viewer Returns Authenticated User**
 * **Feature: supabase-backend, Property 3: Credits Query Accuracy**
 *
 * These tests verify the correctness properties of the users service.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import fc from 'fast-check';
import { getCurrentUser, getUserCredits } from './users';
import type { SupabaseClientType } from '../lib/supabase';
import type { User } from '../types';

// Helper to create a mock Supabase client
function createMockSupabaseClient(options: {
  authUser?: { id: string } | null;
  authError?: Error | null;
  userData?: User | null;
  userError?: { code?: string; message: string } | null;
}): SupabaseClientType {
  const { authUser, authError, userData, userError } = options;

  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: authUser ? { user: authUser } : { user: null },
        error: authError || null,
      }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: userData,
            error: userError || null,
          }),
        }),
      }),
    }),
  } as unknown as SupabaseClientType;
}

// Arbitrary for generating valid user data
const userArbitrary = fc.record({
  id: fc.uuid(),
  email: fc.option(fc.emailAddress(), { nil: null }),
  name: fc.option(fc.string({ minLength: 1, maxLength: 100 }), { nil: null }),
  phone: fc.option(fc.string({ minLength: 10, maxLength: 15 }), { nil: null }),
  image: fc.option(fc.webUrl(), { nil: null }),
  email_verified_at: fc.option(fc.date().map((d) => d.toISOString()), { nil: null }),
  is_anonymous: fc.boolean(),
  credits: fc.nat({ max: 1000000 }),
  created_at: fc.date().map((d) => d.toISOString()),
  updated_at: fc.date().map((d) => d.toISOString()),
});

describe('Users Service Property Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * **Feature: supabase-backend, Property 2: Viewer Returns Authenticated User**
   *
   * *For any* authenticated user, calling the viewer query SHALL return
   * that user's complete profile record.
   *
   * **Validates: Requirements 3.1**
   */
  describe('Property 2: Viewer Returns Authenticated User', () => {
    it('should return the complete user profile for any authenticated user', async () => {
      await fc.assert(
        fc.asyncProperty(userArbitrary, async (userData) => {
          // Setup: create mock client with authenticated user
          const mockClient = createMockSupabaseClient({
            authUser: { id: userData.id },
            userData: userData as User,
          });

          // Act: call getCurrentUser (viewer query)
          const result = await getCurrentUser(mockClient);

          // Assert: should return success with complete user data
          expect(result.success).toBe(true);
          expect(result.user).toBeDefined();
          expect(result.user?.id).toBe(userData.id);
          expect(result.user?.email).toBe(userData.email);
          expect(result.user?.name).toBe(userData.name);
          expect(result.user?.credits).toBe(userData.credits);
          expect(result.user?.is_anonymous).toBe(userData.is_anonymous);
        }),
        { numRuns: 100 }
      );
    });

    it('should return error when user is not authenticated', async () => {
      await fc.assert(
        fc.asyncProperty(fc.constant(null), async () => {
          // Setup: create mock client with no authenticated user
          const mockClient = createMockSupabaseClient({
            authUser: null,
          });

          // Act: call getCurrentUser
          const result = await getCurrentUser(mockClient);

          // Assert: should return error
          expect(result.success).toBe(false);
          expect(result.error).toBe('Not authenticated');
          expect(result.user).toBeUndefined();
        }),
        { numRuns: 10 }
      );
    });

    it('should return error when auth returns an error', async () => {
      await fc.assert(
        fc.asyncProperty(fc.string({ minLength: 1 }), async (errorMessage) => {
          // Setup: create mock client with auth error
          const mockClient = createMockSupabaseClient({
            authError: new Error(errorMessage),
          });

          // Act: call getCurrentUser
          const result = await getCurrentUser(mockClient);

          // Assert: should return error
          expect(result.success).toBe(false);
          expect(result.error).toBe('Not authenticated');
        }),
        { numRuns: 20 }
      );
    });
  });

  /**
   * **Feature: supabase-backend, Property 3: Credits Query Accuracy**
   *
   * *For any* user with credits balance C, calling getUserCredits SHALL return exactly C.
   *
   * **Validates: Requirements 3.2, 9.3**
   */
  describe('Property 3: Credits Query Accuracy', () => {
    it('should return exact credits balance for any user', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.nat({ max: 1000000 }),
          async (userId, credits) => {
            // Setup: create mock client with user having specific credits
            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
              userData: { credits } as User,
            });

            // Act: call getUserCredits
            const result = await getUserCredits(mockClient);

            // Assert: should return exact credits value
            expect(result.success).toBe(true);
            expect(result.credits).toBe(credits);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle zero credits correctly', async () => {
      await fc.assert(
        fc.asyncProperty(fc.uuid(), async (userId) => {
          // Setup: create mock client with user having zero credits
          const mockClient = createMockSupabaseClient({
            authUser: { id: userId },
            userData: { credits: 0 } as User,
          });

          // Act: call getUserCredits
          const result = await getUserCredits(mockClient);

          // Assert: should return exactly 0
          expect(result.success).toBe(true);
          expect(result.credits).toBe(0);
        }),
        { numRuns: 20 }
      );
    });

    it('should return error when user is not authenticated', async () => {
      await fc.assert(
        fc.asyncProperty(fc.constant(null), async () => {
          // Setup: create mock client with no authenticated user
          const mockClient = createMockSupabaseClient({
            authUser: null,
          });

          // Act: call getUserCredits
          const result = await getUserCredits(mockClient);

          // Assert: should return error
          expect(result.success).toBe(false);
          expect(result.error).toBe('Not authenticated');
          expect(result.credits).toBeUndefined();
        }),
        { numRuns: 10 }
      );
    });

    it('should return error when database query fails', async () => {
      await fc.assert(
        fc.asyncProperty(fc.uuid(), async (userId) => {
          // Setup: create mock client with database error
          const mockClient = createMockSupabaseClient({
            authUser: { id: userId },
            userError: { message: 'Database error' },
          });

          // Act: call getUserCredits
          const result = await getUserCredits(mockClient);

          // Assert: should return error
          expect(result.success).toBe(false);
          expect(result.error).toBe('Failed to get credits');
        }),
        { numRuns: 20 }
      );
    });
  });
});
