// src/helper/util/apiUtils.ts
import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { getAccessToken } from "../../api/authClient"; 

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type SendOptions = {
  url: string;                               
  method: Method;
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
  data?: unknown;                            // body
  auth?: "none" | "oauth";
  baseURLOverride?: string;                  // secondary host if needed
  timeoutMs?: number;
};

async function getAccessTokenIfEnabled(): Promise<string | null> {
  if (process.env.OAUTH_USE !== "true") return null;
  return getAccessToken();
}

export async function send(opts: SendOptions) {
  const baseURL = opts.baseURLOverride ?? process.env.API_BASE_URL ?? undefined;

  const headers: Record<string, string> = { ...(opts.headers ?? {}) };
  if (opts.auth === "oauth") {
    const token = await getAccessTokenIfEnabled();
    if (token) headers.Authorization = 'Bearer ${token}';
  }

  const cfg: AxiosRequestConfig = {
    baseURL,
    url: opts.url,
    method: opts.method,
    headers,
    params: opts.params,
    data: opts.data,
    timeout: Number(process.env.API_TIMEOUT_MS ?? opts.timeoutMs ?? 15000),
    validateStatus: () => true,
  };

  return axios.request(cfg);
}

export function isRetryable(err: unknown): boolean {
  const e = err as AxiosError | undefined;
  // network/dns/timeout vs. ise retry
  if (!e || !e.response) return true;
  const status = e.response.status;
  return status >= 500 && status < 600;
}

export async function sendWithRetry<T>(
  fn: () => Promise<T>,   // the function that makes the API request
  attempts = 3,            // how many times to retry
  delayMs = 300            // delay between retries (in milliseconds)
): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      // Try the request
      return await fn();
    } catch (e) {
      lastErr = e;

      // Retry only if it's a network error or 5xx server error
      // If it's a client error (400, 401, etc.), do not retry
      // @ts-ignore
      if (!(e && e.response) || (e.response.status >= 500 && e.response.status < 600)) {
        await new Promise(r => setTimeout(r, delayMs));
        continue;
      }

      // For other errors, stop immediately
      throw e;
    }
  }
  // If all attempts failed, throw the last error
  throw lastErr;
}