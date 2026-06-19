import { API_URL, ApiError } from "@/lib/types/auth";
import { clearAuthCookies, getRefreshTokenFromCookie, syncAuthCookies } from "@/lib/auth/cookies";

type RequestOptions = RequestInit & {
  skipAuth?: boolean;
};

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let workspaceId: number | null = null;

export function setWorkspaceHeader(id: number | null) {
  workspaceId = id;
}

export function getWorkspaceHeader() {
  return workspaceId;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshTokenFromCookie();
  if (!refresh) return null;

  const res = await fetch(`${API_URL}/api/v1/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  if (!res.ok) {
    clearAuthCookies();
    accessToken = null;
    return null;
  }

  const data = (await res.json()) as { access: string; refresh?: string };
  accessToken = data.access;
  if (data.refresh) {
    syncAuthCookies(data.access, data.refresh);
  } else {
    syncAuthCookies(data.access, refresh);
  }
  return data.access;
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { skipAuth = false, headers, ...rest } = options;
  const url = path.startsWith("http") ? path : `${API_URL}${path}`;

  const buildHeaders = (token?: string | null) => ({
    "Content-Type": "application/json",
    ...(headers as Record<string, string>),
    ...(!skipAuth && token ? { Authorization: `Bearer ${token}` } : {}),
    ...(workspaceId ? { "X-Workspace-ID": String(workspaceId) } : {}),
  });

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: buildHeaders(accessToken),
    });
  } catch {
    throw new ApiError(
      `Cannot reach backend at ${API_URL}. Make sure it is running.`,
      0,
    );
  }

  if (response.status === 401 && !skipAuth) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    const newToken = await refreshPromise;
    if (newToken) {
      try {
        response = await fetch(url, {
          ...rest,
          headers: buildHeaders(newToken),
        });
      } catch {
        throw new ApiError(
          `Cannot reach backend at ${API_URL}. Make sure it is running.`,
          0,
        );
      }
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    let message = "Request failed";
    if (typeof data === "object" && data) {
      if ("detail" in data) message = String((data as { detail: string }).detail);
      else {
        const firstKey = Object.keys(data)[0];
        const firstVal = firstKey ? (data as Record<string, string[]>)[firstKey]?.[0] : null;
        if (firstVal) message = firstVal;
      }
    }
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}
