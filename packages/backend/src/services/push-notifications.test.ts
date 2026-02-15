/**
 * Property-based tests for Push Notifications Service
 *
 * **Feature: supabase-backend, Property 16: Notification Toggle State**
 *
 * These tests verify the correctness properties of the push notifications service.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import fc from 'fast-check';
import {
  recordPushToken,
  togglePushNotifications,
  getNotificationStatus,
} from './push-notifications';
import type { SupabaseClientType } from '../lib/supabase';

// Helper to create a mock Supabase client for push notifications
function createMockSupabaseClient(options: {
  authUser?: { id: string } | null;
  authError?: Error | null;
  existingToken?: { id: string; paused: boolean; token: string } | null;
  toggledPaused?: boolean;
  insertError?: { message: string } | null;
  updateError?: { message: string } | null;
  fetchError?: { message: string } | null;
}): SupabaseClientType {
  const {
    authUser,
    authError,
    existingToken,
    toggledPaused,
    insertError,
    updateError,
    fetchError,
  } = options;

  // Track the current paused state for simulating toggle behavior
  let currentPausedState = existingToken?.paused ?? false;

  const mockFrom = vi.fn().mockImplementation(() => ({
    select: vi.fn().mockImplementation(() => ({
      eq: vi.fn().mockImplementation(() => ({
        maybeSingle: vi.fn().mockImplementation(() => {
          if (fetchError) {
            return Promise.resolve({ data: null, error: fetchError });
          }
          if (existingToken) {
            return Promise.resolve({
              data: { ...existingToken, paused: currentPausedState },
              error: null,
            });
          }
          return Promise.resolve({ data: null, error: null });
        }),
        single: vi.fn().mockImplementation(() => {
          if (fetchError) {
            return Promise.resolve({ data: null, error: fetchError });
          }
          return Promise.resolve({
            data: existingToken ? { ...existingToken, paused: currentPausedState } : null,
            error: null,
          });
        }),
      })),
    })),
    insert: vi.fn().mockImplementation(() => ({
      select: vi.fn().mockImplementation(() => ({
        single: vi.fn().mockImplementation(() => {
          if (insertError) {
            return Promise.resolve({ data: null, error: insertError });
          }
          return Promise.resolve({
            data: {
              id: 'new-token-id',
              user_id: authUser?.id,
              token: 'test-token',
              paused: false,
              device_info: null,
              created_at: new Date().toISOString(),
            },
            error: null,
          });
        }),
      })),
    })),
    update: vi.fn().mockImplementation((updateData: { paused?: boolean }) => ({
      eq: vi.fn().mockImplementation(() => ({
        select: vi.fn().mockImplementation(() => ({
          single: vi.fn().mockImplementation(() => {
            if (updateError) {
              return Promise.resolve({ data: null, error: updateError });
            }
            // Update the tracked state
            if (updateData.paused !== undefined) {
              currentPausedState = updateData.paused;
            }
            return Promise.resolve({
              data: { paused: currentPausedState },
              error: null,
            });
          }),
        })),
      })),
    })),
  }));

  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: authUser ? { user: authUser } : { user: null },
        error: authError || null,
      }),
    },
    from: mockFrom,
  } as unknown as SupabaseClientType;
}

// Arbitrary for generating valid push tokens
const validPushTokenArbitrary = fc
  .string({ minLength: 10, maxLength: 200 })
  .filter((s) => s.trim().length > 0);

describe('Push Notifications Service Property Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * **Feature: supabase-backend, Property 16: Notification Toggle State**
   *
   * *For any* user with push token, toggling paused to true then querying status
   * SHALL return paused=true, and vice versa.
   *
   * **Validates: Requirements 11.2, 11.3**
   */
  describe('Property 16: Notification Toggle State', () => {
    it('should return paused=true after toggling to true', async () => {
      await fc.assert(
        fc.asyncProperty(fc.uuid(), validPushTokenArbitrary, async (userId, token) => {
          // User has an existing token with paused=false
          const mockClient = createMockSupabaseClient({
            authUser: { id: userId },
            existingToken: { id: 'token-id', paused: false, token },
          });

          // Toggle to paused=true
          const toggleResult = await togglePushNotifications(mockClient, true);
          expect(toggleResult.success).toBe(true);
          expect(toggleResult.paused).toBe(true);

          // Query status should return paused=true
          const statusResult = await getNotificationStatus(mockClient);
          expect(statusResult.success).toBe(true);
          expect(statusResult.hasToken).toBe(true);
          expect(statusResult.paused).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it('should return paused=false after toggling to false', async () => {
      await fc.assert(
        fc.asyncProperty(fc.uuid(), validPushTokenArbitrary, async (userId, token) => {
          // User has an existing token with paused=true
          const mockClient = createMockSupabaseClient({
            authUser: { id: userId },
            existingToken: { id: 'token-id', paused: true, token },
          });

          // Toggle to paused=false
          const toggleResult = await togglePushNotifications(mockClient, false);
          expect(toggleResult.success).toBe(true);
          expect(toggleResult.paused).toBe(false);

          // Query status should return paused=false
          const statusResult = await getNotificationStatus(mockClient);
          expect(statusResult.success).toBe(true);
          expect(statusResult.hasToken).toBe(true);
          expect(statusResult.paused).toBe(false);
        }),
        { numRuns: 100 }
      );
    });

    it('should maintain toggle state consistency across multiple toggles', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validPushTokenArbitrary,
          fc.array(fc.boolean(), { minLength: 1, maxLength: 10 }),
          async (userId, token, toggleSequence) => {
            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
              existingToken: { id: 'token-id', paused: false, token },
            });

            // Apply each toggle in sequence
            for (const pausedValue of toggleSequence) {
              const toggleResult = await togglePushNotifications(mockClient, pausedValue);
              expect(toggleResult.success).toBe(true);
              expect(toggleResult.paused).toBe(pausedValue);

              // Verify status matches the toggled value
              const statusResult = await getNotificationStatus(mockClient);
              expect(statusResult.success).toBe(true);
              expect(statusResult.paused).toBe(pausedValue);
            }

            // Final state should match the last toggle value
            const finalStatus = await getNotificationStatus(mockClient);
            expect(finalStatus.paused).toBe(toggleSequence[toggleSequence.length - 1]);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should fail toggle when user has no push token', async () => {
      await fc.assert(
        fc.asyncProperty(fc.uuid(), fc.boolean(), async (userId, pausedValue) => {
          const mockClient = createMockSupabaseClient({
            authUser: { id: userId },
            existingToken: null, // No token registered
          });

          const result = await togglePushNotifications(mockClient, pausedValue);

          expect(result.success).toBe(false);
          expect(result.error).toBe('No push token registered for this user');
        }),
        { numRuns: 50 }
      );
    });

    it('should return hasToken=false when user has no push token', async () => {
      await fc.assert(
        fc.asyncProperty(fc.uuid(), async (userId) => {
          const mockClient = createMockSupabaseClient({
            authUser: { id: userId },
            existingToken: null,
          });

          const result = await getNotificationStatus(mockClient);

          expect(result.success).toBe(true);
          expect(result.hasToken).toBe(false);
          expect(result.paused).toBe(false);
        }),
        { numRuns: 50 }
      );
    });

    it('should fail when user is not authenticated', async () => {
      await fc.assert(
        fc.asyncProperty(fc.boolean(), async (pausedValue) => {
          const mockClient = createMockSupabaseClient({
            authUser: null,
          });

          const toggleResult = await togglePushNotifications(mockClient, pausedValue);
          expect(toggleResult.success).toBe(false);
          expect(toggleResult.error).toBe('Not authenticated');

          const statusResult = await getNotificationStatus(mockClient);
          expect(statusResult.success).toBe(false);
          expect(statusResult.error).toBe('Not authenticated');
        }),
        { numRuns: 20 }
      );
    });

    it('should handle database errors gracefully during toggle', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validPushTokenArbitrary,
          fc.boolean(),
          fc.string({ minLength: 1, maxLength: 100 }),
          async (userId, token, pausedValue, errorMessage) => {
            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
              existingToken: { id: 'token-id', paused: !pausedValue, token },
              updateError: { message: errorMessage },
            });

            const result = await togglePushNotifications(mockClient, pausedValue);

            expect(result.success).toBe(false);
            expect(result.error).toContain(errorMessage);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should handle database errors gracefully during status query', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.string({ minLength: 1, maxLength: 100 }),
          async (userId, errorMessage) => {
            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
              fetchError: { message: errorMessage },
            });

            const result = await getNotificationStatus(mockClient);

            expect(result.success).toBe(false);
            expect(result.error).toContain(errorMessage);
          }
        ),
        { numRuns: 50 }
      );
    });
  });
});
