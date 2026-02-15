/**
 * VibeFast Supabase Clean Backend
 *
 * This package provides the Supabase backend implementation for VibeFast Clean.
 * It uses Supabase for database, auth, storage, and edge functions.
 *
 * Core services only - additional feature services are added via CLI.
 *
 * Usage:
 * ```typescript
 * import { initSupabase, getSupabase, usersService } from '@vibefast/backend';
 *
 * // Initialize once at app startup
 * initSupabase(SUPABASE_URL, SUPABASE_ANON_KEY);
 *
 * // Then use services anywhere
 * const user = await usersService.getCurrentUser(getSupabase());
 * ```
 */

// Core Supabase client
export {
  initSupabase,
  initSupabaseAdmin,
  getSupabase,
  getSupabaseAdmin,
  createSupabaseClient,
  createSupabaseAdmin,
  createSupabaseClientWithAuth,
  resetSupabaseClients,
  type SupabaseClientType,
} from './lib/supabase';

// Types
export type {
  Database,
  Tables,
  TablesInsert,
  TablesUpdate,
} from './types/database';
export type { User, DeviceGrant, PushToken, PaginatedResponse } from './types';

// ============================================================================
// CORE SERVICES
// These are always available in the clean baseline
// ============================================================================

export {
  passwordResetService,
  requestPasswordReset,
  verifyToken,
  resetPassword,
} from './services/password-reset';
export type {
  RequestResetResult,
  VerifyTokenResult,
  ResetPasswordResult,
  PasswordResetToken,
} from './services/password-reset';

export {
  usersService,
  getCurrentUser,
  getUserCredits,
  getUserById,
  getUserByEmail,
  updateCurrentUser,
  updateUserCredits,
  markEmailVerified,
} from './services/users';
export type {
  GetUserResult,
  GetCreditsResult,
  UpdateUserResult,
} from './services/users';

export {
  deviceGrantsService,
  checkAndGrantInitialTier,
  getDeviceGrant,
  listUserDeviceGrants,
  hasDeviceReceivedGrant,
} from './services/device-grants';
export type {
  CheckAndGrantResult,
  GetDeviceGrantResult,
  ListDeviceGrantsResult,
} from './services/device-grants';

export {
  pushNotificationsService,
  recordPushToken,
  togglePushNotifications,
  getNotificationStatus,
  getPushToken,
  deletePushToken,
} from './services/push-notifications';
export type {
  RecordPushTokenInput,
  RecordPushTokenResult,
  ToggleNotificationsResult,
  NotificationStatusResult,
  GetPushTokenResult,
} from './services/push-notifications';

export {
  storageService,
  uploadFile,
  getSignedUrl,
  getPublicUrl,
  deleteFile,
  deleteFiles,
  listFiles,
  downloadFile,
  generateUserScopedPath,
} from './services/storage';
export type {
  StorageBucket,
  UploadFileInput,
  UploadFileResult,
  GetSignedUrlResult,
  DeleteFileResult,
  ListFilesResult,
  GetPublicUrlResult,
} from './services/storage';

// ============================================================================
// FEATURE SERVICES (CLI-addable)
// These exports are added when features are installed via CLI:
//
// vf add chatbot    → conversationsService, messagesService
// vf add payments   → paymentsService
// vf add audio-recorder → recordingsService
// vf add image-analysis → imageAnalysesService
// ============================================================================

// --- @vibefast:backend:exports:start ---
// --- @vibefast:backend:exports:end ---
