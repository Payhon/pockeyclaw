import type { DeviceItem, PairRequestResult } from "./types";

const DEFAULT_SERVER_URL = "http://localhost:8080";

function getServerUrl(): string {
  const value = process.env.EXPO_PUBLIC_SERVER_CORE_URL;
  return value && value.length > 0 ? value : DEFAULT_SERVER_URL;
}

export async function createSession(payload: { userId?: string; email?: string }) {
  const response = await fetch(`${getServerUrl()}/v1/auth/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("failed_to_create_session");
  return response.json() as Promise<{ userId: string; email?: string; token: string }>;
}

export async function requestPairCode(userId: string): Promise<PairRequestResult> {
  const response = await fetch(`${getServerUrl()}/v1/devices/pair/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  if (!response.ok) throw new Error("failed_to_request_pair_code");
  return response.json() as Promise<PairRequestResult>;
}

export async function confirmPair(payload: {
  code: string;
  deviceId?: string;
  name?: string;
  platform?: string;
}): Promise<DeviceItem> {
  const response = await fetch(`${getServerUrl()}/v1/devices/pair/confirm`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("failed_to_confirm_pair");
  return response.json() as Promise<DeviceItem>;
}

export async function listDevices(userId: string): Promise<DeviceItem[]> {
  const query = new URLSearchParams({ userId });
  const response = await fetch(`${getServerUrl()}/v1/devices?${query.toString()}`);
  if (!response.ok) throw new Error("failed_to_list_devices");
  const body = (await response.json()) as { devices: DeviceItem[] };
  return body.devices;
}
