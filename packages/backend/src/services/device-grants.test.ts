/**
 * Property-based tests for Device Grants Service
 *
 * **Feature: supabase-backend, Property 15: Device Grant Idempotency**
 *
 * These tests verify the correctness properties of the device grants service.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import fc from 'fast-check';
import { checkAndGrantInitialTier } from './device-grants';
import type { SupabaseClientType } from '../lib/supabase';

const DEFAULT_INITIAL_CREDITS = 25;

// Helper to create a mock Supabase client for device grants
function createMockSupabaseClient(options: {
  authUser?: { id: string } | null;
  authError?: Error | null;
  rpcResults?: Array<{
    granted: boolean;
    credits_added: number;
    new_balance: number;
    previous_user_id: string | null;
  }>;
  rpcError?: { code?: string; message: string } | null;
}): SupabaseClientType {
  const { authUser, authError, rpcResults = [], rpcError } = options;

  let callCount = 0;

  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: authUser ? { user: authUser } : { user: null },
        error: authError || null,
      }),
    },
    rpc: vi.fn().mockImplementation(() => {
      const result = rpcResults[callCount] || rpcResults[rpcResults.length - 1];
      callCount++;
      return Promise.resolve({
        data: result ? [result] : null,
        error: rpcError || null,
      });
    }),
  } as unknown as SupabaseClientType;
}

// Arbitrary for generating valid device IDs
const validDeviceIdArbitrary = fc
  .string({ minLength: 1, maxLength: 100 })
  .filter((s) => s.trim().length > 0);

describe('Device Grants Service Property Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * **Feature: supabase-backend, Property 15: Device Grant Idempotency**
   *
   * *For any* device that has already received a grant, calling checkAndGrantInitialTier
   * again SHALL not add additional credits.
   *
   * **Validates: Requirements 10.2**
   */
  describe('Property 15: Device Grant Idempotency', () => {
    it('should not add additional credits when called multiple times for the same device and user', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validDeviceIdArbitrary,
          fc.integer({ min: 0, max: 1000 }),
          async (userId, deviceId, initialBalance) => {
            // First call: grants credits (new device)
            // Subsequent calls: no additional credits (same user, same device)
            const firstCallResult = {
              granted: true,
              credits_added: DEFAULT_INITIAL_CREDITS,
              new_balance: initialBalance + DEFAULT_INITIAL_CREDITS,
              previous_user_id: null,
            };

            const subsequentCallResult = {
              granted: false,
              credits_added: 0,
              new_balance: initialBalance + DEFAULT_INITIAL_CREDITS,
              previous_user_id: null,
            };

            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
              rpcResults: [firstCallResult, subsequentCallResult, subsequentCallResult],
            });

            // First call - should grant credits
            const result1 = await checkAndGrantInitialTier(mockClient, deviceId);
            expect(result1.success).toBe(true);
            expect(result1.granted).toBe(true);
            expect(result1.creditsAdded).toBe(DEFAULT_INITIAL_CREDITS);

            // Second call - should NOT grant additional credits (idempotent)
            const result2 = await checkAndGrantInitialTier(mockClient, deviceId);
            expect(result2.success).toBe(true);
            expect(result2.granted).toBe(false);
            expect(result2.creditsAdded).toBe(0);

            // Third call - should still NOT grant additional credits
            const result3 = await checkAndGrantInitialTier(mockClient, deviceId);
            expect(result3.success).toBe(true);
            expect(result3.granted).toBe(false);
            expect(result3.creditsAdded).toBe(0);

            // Balance should remain the same after first grant
            expect(result2.newBalance).toBe(result1.newBalance);
            expect(result3.newBalance).toBe(result1.newBalance);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return granted=false and creditsAdded=0 for already-granted devices', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validDeviceIdArbitrary,
          fc.integer({ min: 25, max: 10000 }),
          async (userId, deviceId, currentBalance) => {
            // Simulate a device that has already received a grant
            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
              rpcResults: [
                {
                  granted: false,
                  credits_added: 0,
                  new_balance: currentBalance,
                  previous_user_id: null,
                },
              ],
            });

            const result = await checkAndGrantInitialTier(mockClient, deviceId);

            expect(result.success).toBe(true);
            expect(result.granted).toBe(false);
            expect(result.creditsAdded).toBe(0);
            expect(result.newBalance).toBe(currentBalance);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should grant credits only once per device regardless of call count', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validDeviceIdArbitrary,
          fc.integer({ min: 2, max: 10 }),
          async (userId, deviceId, callCount) => {
            // First call grants, all subsequent calls do not
            const rpcResults = [
              {
                granted: true,
                credits_added: DEFAULT_INITIAL_CREDITS,
                new_balance: DEFAULT_INITIAL_CREDITS,
                previous_user_id: null,
              },
              ...Array(callCount - 1).fill({
                granted: false,
                credits_added: 0,
                new_balance: DEFAULT_INITIAL_CREDITS,
                previous_user_id: null,
              }),
            ];

            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
              rpcResults,
            });

            let totalCreditsAdded = 0;

            for (let i = 0; i < callCount; i++) {
              const result = await checkAndGrantInitialTier(mockClient, deviceId);
              expect(result.success).toBe(true);
              totalCreditsAdded += result.creditsAdded;
            }

            // Total credits added should equal exactly one grant (25 credits)
            expect(totalCreditsAdded).toBe(DEFAULT_INITIAL_CREDITS);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should fail when user is not authenticated', async () => {
      await fc.assert(
        fc.asyncProperty(validDeviceIdArbitrary, async (deviceId) => {
          const mockClient = createMockSupabaseClient({
            authUser: null,
          });

          const result = await checkAndGrantInitialTier(mockClient, deviceId);

          expect(result.success).toBe(false);
          expect(result.granted).toBe(false);
          expect(result.creditsAdded).toBe(0);
          expect(result.error).toBe('Not authenticated');
        }),
        { numRuns: 50 }
      );
    });

    it('should fail when device ID is empty', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          fc.constantFrom('', '   ', '\t', '\n'),
          async (userId, emptyDeviceId) => {
            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
            });

            const result = await checkAndGrantInitialTier(mockClient, emptyDeviceId);

            expect(result.success).toBe(false);
            expect(result.granted).toBe(false);
            expect(result.creditsAdded).toBe(0);
            expect(result.error).toBe('Device ID is required');
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should handle RPC errors gracefully', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          validDeviceIdArbitrary,
          fc.string({ minLength: 1, maxLength: 100 }),
          async (userId, deviceId, errorMessage) => {
            const mockClient = createMockSupabaseClient({
              authUser: { id: userId },
              rpcError: { message: errorMessage },
            });

            const result = await checkAndGrantInitialTier(mockClient, deviceId);

            expect(result.success).toBe(false);
            expect(result.granted).toBe(false);
            expect(result.creditsAdded).toBe(0);
            expect(result.error).toContain(errorMessage);
          }
        ),
        { numRuns: 50 }
      );
    });
  });
});
