const DEFAULT_API_URL = "http://localhost:8000";

export function getApiUrl(): string {
  return process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL;
}
