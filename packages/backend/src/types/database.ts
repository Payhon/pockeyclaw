/**
 * Database types for VibeFast Supabase Clean backend
 *
 * This file contains manually defined types that match the core database schema.
 * Feature table types are added when features are installed via CLI.
 *
 * Once the Supabase project is set up, regenerate this file by running:
 *   pnpm db:generate-types
 *
 * The manual types below match the schema defined in:
 *   supabase/migrations/20241128000001_initial_schema.sql
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      devices: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          platform: string;
          online: boolean;
          last_seen_at: string;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          name: string;
          platform: string;
          online?: boolean;
          last_seen_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          platform?: string;
          online?: boolean;
          last_seen_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'devices_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      users: {
        Row: {
          id: string;
          email: string | null;
          name: string | null;
          phone: string | null;
          image: string | null;
          email_verified_at: string | null;
          is_anonymous: boolean;
          is_admin: boolean;
          credits: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          name?: string | null;
          phone?: string | null;
          image?: string | null;
          email_verified_at?: string | null;
          is_anonymous?: boolean;
          is_admin?: boolean;
          credits?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          name?: string | null;
          phone?: string | null;
          image?: string | null;
          email_verified_at?: string | null;
          is_anonymous?: boolean;
          is_admin?: boolean;
          credits?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      device_grants: {
        Row: {
          id: string;
          device_id: string;
          user_id: string | null;
          grant_type: string;
          granted_at: string;
        };
        Insert: {
          id?: string;
          device_id: string;
          user_id?: string | null;
          grant_type: string;
          granted_at?: string;
        };
        Update: {
          id?: string;
          device_id?: string;
          user_id?: string | null;
          grant_type?: string;
          granted_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'device_grants_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      push_tokens: {
        Row: {
          id: string;
          user_id: string;
          token: string;
          paused: boolean;
          device_info: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          token: string;
          paused?: boolean;
          device_info?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          token?: string;
          paused?: boolean;
          device_info?: Json | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'push_tokens_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      password_reset_tokens: {
        Row: {
          id: string;
          user_id: string;
          token: string;
          expires_at: string;
          used: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          token: string;
          expires_at: string;
          used?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          token?: string;
          expires_at?: string;
          used?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'password_reset_tokens_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      pair_requests: {
        Row: {
          id: string;
          user_id: string;
          code: string;
          expires_at: string;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          code: string;
          expires_at: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          code?: string;
          expires_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'pair_requests_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {};
    Functions: {
      grant_initial_credits: {
        Args: {
          p_user_id: string;
          p_device_id: string;
          p_grant_type?: string;
          p_credits_amount?: number;
        };
        Returns: {
          granted: boolean;
          credits_added: number;
          new_balance: number;
          previous_user_id: string | null;
        }[];
      };
      deduct_credits: {
        Args: {
          p_user_id: string;
          p_amount: number;
        };
        Returns: {
          success: boolean;
          new_balance: number;
        }[];
      };
      cleanup_expired_password_reset_tokens: {
        Args: Record<string, never>;
        Returns: number;
      };
    };
    Enums: {};
    CompositeTypes: {};
  };
}

// Helper types for table operations
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
