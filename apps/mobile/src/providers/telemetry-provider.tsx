import type { ReactNode } from 'react';

// --- @vibefast:telemetry:imports:start ---
// --- @vibefast:telemetry:imports:end ---

interface TelemetryProviderProps {
  children: ReactNode;
}

export function TelemetryProvider({ children }: TelemetryProviderProps) {
  let content = children;

  // --- @vibefast:telemetry:wraps:start ---
  // --- @vibefast:telemetry:wraps:end ---

  return <>{content}</>;
}
