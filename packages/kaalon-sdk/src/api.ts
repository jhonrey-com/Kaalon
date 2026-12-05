export interface ApiClientConfig {
  baseUrl: string;
  tenantId?: string;
  tenantHeader?: string;
  bearerToken?: string;
  maxRetries?: number;
  minIntervalMs?: number;
  fetcher?: typeof fetch;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** Multi-tenant API client with tenant header enforcement, cooldown throttling, and bounded retries. */
export function createKaalonApiClient(cfg: ApiClientConfig) {
  const headerName = cfg.tenantHeader ?? 'X-Tenant-Id';
  const maxRetries = Math.max(0, Math.min(4, cfg.maxRetries ?? 2));
  const minInterval = Math.max(0, cfg.minIntervalMs ?? 0);
  const fetcher = cfg.fetcher ?? fetch;
  let lastRequestAt = 0;

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const now = Date.now();
    if (minInterval > 0 && now - lastRequestAt < minInterval) {
      throw new Error('Client request rate cooldown active');
    }
    lastRequestAt = now;

    const url = `${cfg.baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
    const headers = new Headers(init.headers ?? {});
    headers.set('Content-Type', 'application/json');
    if (cfg.tenantId) headers.set(headerName, cfg.tenantId);
    if (cfg.bearerToken) headers.set('Authorization', `Bearer ${cfg.bearerToken}`);

    let lastErr: unknown;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const res = await fetcher(url, { ...init, headers });
        if (res.status >= 500 && attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, 120 * (attempt + 1)));
          continue;
        }
        if (!res.ok) throw new Error(`API HTTP ${res.status}`);
        return (await res.json()) as T;
      } catch (err) {
        lastErr = err;
        if (attempt >= maxRetries) break;
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error('Request failed');
  }

  return {
    request,
    list: <T>(resource: string, page = 1, pageSize = 25) =>
      request<PaginatedResponse<T>>(`${resource}?page=${Math.max(1, page)}&pageSize=${Math.min(100, Math.max(1, pageSize))}`),
    create: <T>(resource: string, payload: unknown) =>
      request<T>(resource, { method: 'POST', body: JSON.stringify(payload) }),
    update: <T>(resource: string, id: string, payload: unknown) =>
      request<T>(`${resource}/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    remove: (resource: string, id: string) =>
      request<void>(`${resource}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  };
}

/** Signs a JSON payload using WebCrypto HMAC-SHA256 for outbound CRM webhooks. */
export async function signWebhookPayload(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Constant-time verification of an HMAC-SHA256 webhook signature header. */
export async function verifyWebhookSignature(payload: string, secret: string, expectedHex: string): Promise<boolean> {
  const actual = await signWebhookPayload(payload, secret);
  if (actual.length !== expectedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) {
    diff |= actual.charCodeAt(i) ^ expectedHex.charCodeAt(i);
  }
  return diff === 0;
}

/** Builds a SCIM 2.0 User provisioning JSON payload compatible with /scim/v2/Users. */
export function buildScimUserPayload(input: {
  externalId: string;
  email: string;
  displayName?: string;
  active?: boolean;
}) {
  return {
    schemas: ['urn:ietf:params:scim:schemas:core:2.0:User'],
    externalId: input.externalId,
    userName: input.email.trim().toLowerCase(),
    displayName: input.displayName ?? input.email,
    active: input.active !== false,
    emails: [{ value: input.email.trim().toLowerCase(), primary: true }],
  };
}
