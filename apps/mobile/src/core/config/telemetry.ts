import { ConfigService, type TelemetryMode } from '@/core/config';

export type { TelemetryMode };

/**
 * Returns the configured telemetry mode for chat latency instrumentation.
 */
export function getChatTelemetryMode(): TelemetryMode {
  return ConfigService.getChatLatencyTelemetryMode();
}

/**
 * Indicates whether chat latency telemetry is enabled in any capacity.
 */
export function isChatTelemetryEnabled(): boolean {
  return getChatTelemetryMode() !== 'off';
}

/**
 * Utility for probabilistic sampling. Returns true when the current mode allows
 * telemetry capture for the supplied sampling probability (0-1 range).
 *
 * - `debug`: always true
 * - `sample`: true when Math.random() < probability (defaults to 0.1)
 * - `off`: always false
 */
export function shouldSampleChatTelemetry(probability = 0.1): boolean {
  const mode = getChatTelemetryMode();
  if (mode === 'off') {
    return false;
  }
  if (mode === 'debug') {
    return true;
  }

  const clampedProbability = Math.min(Math.max(probability, 0), 1);
  return Math.random() < clampedProbability;
}
