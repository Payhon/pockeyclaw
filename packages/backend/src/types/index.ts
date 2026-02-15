import type { Tables } from './database';

// Re-export database types
export type { Database, Tables, TablesInsert, TablesUpdate } from './database';

// Core domain types derived from database tables
export type User = Tables<'users'>;
export type DeviceGrant = Tables<'device_grants'>;
export type PushToken = Tables<'push_tokens'>;

// Pagination response type
export interface PaginatedResponse<T> {
  data: T[];
  hasMore: boolean;
  nextCursor?: string;
}

// ============================================================================
// FEATURE TYPES (CLI-addable)
// These types are added when features are installed via CLI:
//
// vf add chatbot    → Conversation, Message
// vf add payments   → Purchase
// vf add audio-recorder → Recording
// vf add image-analysis → ImageAnalysis
// vf add image-generator → GeneratedImage
// ============================================================================
