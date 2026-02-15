import { ConfigService } from '@/core/config';
import { error as logError } from '@/core/logging';

/**
 * Generates a full URL for backend HTTP API based on the configured backend URL.
 *
 * @param relativePath - The relative path to the HTTP action (e.g., '/chat/stream')
 * @returns The complete URL for the backend HTTP action
 *
 * @example
 * const chatUrl = generateBackendHttpApiUrl('/chat/stream');
 * // Returns: 'https://<your-backend-url>/api/http/chat/stream'
 */
export const generateBackendHttpApiUrl = (relativePath: string): string => {
  const backendUrl = ConfigService.getSupabaseUrl();

  if (!backendUrl) {
    logError(new Error('SUPABASE_URL is not configured'), {
      feature: 'backend.http',
    });
    throw new Error('SUPABASE_URL is not configured');
  }

  // Ensure relativePath starts with '/'
  const normalizedPath = relativePath.startsWith('/')
    ? relativePath
    : `/${relativePath}`;
  // Construct the full HTTP API URL
  return `${backendUrl}/functions/v1${normalizedPath}`;
};

export const generateSupabaseHttpApiUrl = generateBackendHttpApiUrl;
