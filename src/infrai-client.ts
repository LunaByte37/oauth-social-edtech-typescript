import { z } from "zod";

const envelope = z.object({ ok: z.boolean(), data: z.unknown().optional(), error: z.unknown().optional(), metadata: z.unknown().optional() });
export class InfraiError extends Error {
  detail: unknown;
  status: number;
  constructor(detail: unknown, status: number) { super("Infrai request rejected"); this.detail = detail; this.status = status; }
}

export class InfraiClient {
  private key: string | undefined;
  private base: string;
  constructor(key = process.env.INFRAI_API_KEY, base = "https://api.infrai.cc") {
    if (!key) throw new Error("INFRAI_API_KEY is required");
    this.key = key;
    this.base = base;
  }
  private async request(path: string, init: RequestInit, attempt = 0): Promise<unknown> {
    const response = await fetch(`${this.base}${path}`, { ...init, headers: { Authorization: `Bearer ${this.key}`, "content-type": "application/json", ...(init.headers ?? {}) } });
    const body = envelope.parse(await response.json());
    if (!body.ok) {
      if (response.status === 429 && attempt < 3) {
        const retryAfter = Number(response.headers.get("retry-after") ?? 0);
        const wait = retryAfter > 0 ? retryAfter * 1000 : 250 * 2 ** attempt;
        await new Promise(resolve => setTimeout(resolve, wait));
        return this.request(path, init, attempt + 1);
      }
      throw new InfraiError(body.error, response.status);
    }
    if (response.status >= 500) throw new Error(`Infrai transport failure: ${response.status}`);
    return body.data;
  }
  async oauthAuthorizeUrl(provider: "google" | "github", returnTo: string, redirectUri: string) {
    const query = new URLSearchParams({ provider, return_to: returnTo, redirect_uri: redirectUri });
    return this.request(`/v1/auth/oauth/authorize_url?${query}`, { method: "GET" });
  }
  async verifyCaptcha(widgetRecordId: string, token: string, action: string) {
    return this.request("/v1/captcha/verify", { method: "POST", body: JSON.stringify({ widget_record_id: widgetRecordId, token, action }) });
  }
  async createSession(userId: string) {
    return this.request("/v1/auth/session/create", { method: "POST", body: JSON.stringify({ user_id: userId, method: "oauth", require_mfa: false }) });
  }
}
