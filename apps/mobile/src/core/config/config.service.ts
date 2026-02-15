import Constants from 'expo-constants';

import { error, warn } from '@/core/logging';

/**
 * Defines the structure of the extra configuration loaded from app.config.ts.
 * These are typically sourced from .env files.
 */
export type TelemetryMode = 'off' | 'sample' | 'debug';

type AppConfigExtra = {
  APP_ENV: 'local' | 'staging' | 'production';
  VERSION: string;
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  REVENUECAT_API_KEY_APPLE?: string;
  REVENUECAT_API_KEY_GOOGLE?: string;
  CHAT_LATENCY_TELEMETRY_MODE?: TelemetryMode;
};

/**
 * Provides a type-safe way to access application configurations.
 * Configurations are sourced from .env files via env.js and app.config.ts,
 * and made available through Constants.expoConfig.extra.
 */
class ConfigServiceController {
  private config: AppConfigExtra;

  constructor() {
    // It's crucial that env.js has already validated these.
    // If Constants.expoConfig.extra is undefined or doesn't match AppConfigExtra,
    // there's a problem earlier in the config loading pipeline.
    this.config = Constants.expoConfig?.extra as AppConfigExtra;

    if (!this.config) {
      // This should ideally not happen if env.js and app.config.ts are set up correctly.
      error(
        '[ConfigService] Critical: Application configuration (Constants.expoConfig.extra) is not loaded.',
        { feature: 'config', severity: 'critical' },
      );
      // Provide a default fallback or throw to prevent app from running with missing config
      // For now, we'll let it proceed, but this state means getters will fail.
      // A more robust solution might involve a "isConfigLoaded" check or throwing here.
      this.config = {} as AppConfigExtra; // Fallback to prevent immediate crash on access
    }
  }

  /**
   * Retrieves the application environment.
   * @returns The current application environment ('local', 'staging', or 'production').
   */
  public getAppEnv(): 'local' | 'staging' | 'production' {
    return this.config.APP_ENV || 'local'; // Default to 'local' if somehow undefined
  }

  /**
   * Retrieves the application version.
   * @returns The current application version string.
   */
  public getVersion(): string {
    return this.config.VERSION || '0.0.0'; // Default to '0.0.0'
  }

  /**
   * Retrieves the Supabase URL.
   * @returns The Supabase project URL.
   */
  public getSupabaseUrl(): string {
    if (!this.config.SUPABASE_URL) {
      warn('[ConfigService] SUPABASE_URL is not set.', {
        feature: 'config',
        missingConfig: 'SUPABASE_URL',
      });
    }
    return this.config.SUPABASE_URL || '';
  }

  /**
   * Retrieves the Supabase publishable key.
   * @returns The Supabase publishable key.
   */
  public getSupabasePublishableKey(): string {
    if (!this.config.SUPABASE_PUBLISHABLE_KEY) {
      warn('[ConfigService] SUPABASE_PUBLISHABLE_KEY is not set.', {
        feature: 'config',
        missingConfig: 'SUPABASE_PUBLISHABLE_KEY',
      });
    }
    return this.config.SUPABASE_PUBLISHABLE_KEY || '';
  }

  /**
   * Retrieves the RevenueCat API key for Apple.
   * @returns The RevenueCat API key for Apple, or undefined if not set.
   */
  public getRevenueCatApiKeyApple(): string | undefined {
    return this.config.REVENUECAT_API_KEY_APPLE;
  }

  /**
   * Retrieves the RevenueCat API key for Google.
   * @returns The RevenueCat API key for Google, or undefined if not set.
   */
  public getRevenueCatApiKeyGoogle(): string | undefined {
    return this.config.REVENUECAT_API_KEY_GOOGLE;
  }

  public getChatLatencyTelemetryMode(): TelemetryMode {
    const raw = this.config.CHAT_LATENCY_TELEMETRY_MODE ?? 'off';
    if (raw === 'sample' || raw === 'debug') {
      return raw;
    }
    return 'off';
  }
}

/**
 * Singleton instance of the ConfigService.
 * Import this instance to access configuration values throughout the application.
 * @example
 * import { ConfigService } from '@/core/config';
 * import { info } from '@/core/logging';
 * info(ConfigService.getAppEnv(), { feature: 'config' });
 */
export const ConfigService = new ConfigServiceController();
