import { hmacSha256Hex, timingSafeEqualStr } from '../../lib/crypto.js';

export type WebhookProvider = 'stripe' | 'polar' | 'lemonsqueezy' | 'paytabs';

export interface WebhookReceipt {
  id: string;
  provider: WebhookProvider;
  event_id: string;
  event_type: string;
  verified: boolean;
  replayed: boolean;
  received_at: string;
}

export class WebhookGateway {
  private processedIds = new Set<string>();
  private receipts: WebhookReceipt[] = [];
  private secret: string;

  constructor(secret = 'kvx_demo_webhook_signing_secret_2026') {
    this.secret = secret;
  }

  async signPayload(rawBody: string): Promise<string> {
    return hmacSha256Hex(this.secret, rawBody);
  }

  async verifyAndRecord(
    provider: WebhookProvider,
    rawBody: string,
    providedSignature: string | undefined,
  ): Promise<{ ok: boolean; status: number; receipt?: WebhookReceipt; error?: string }> {
    if (!providedSignature) {
      return { ok: false, status: 401, error: 'Missing X-Kronvex-Signature HMAC-SHA256 header.' };
    }

    const expected = await this.signPayload(rawBody);
    const normalized = providedSignature.replace(/^sha256=/i, '').trim().toLowerCase();

    if (!timingSafeEqualStr(normalized, expected.toLowerCase())) {
      return { ok: false, status: 401, error: 'Invalid HMAC-SHA256 webhook signature.' };
    }

    let parsed: { id?: string; type?: string };
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return { ok: false, status: 400, error: 'Malformed JSON webhook body.' };
    }

    const eventId = parsed.id ?? `evt_${Date.now()}`;
    const eventType = parsed.type ?? 'invoice.paid';
    const dedupKey = `${provider}:${eventId}`;
    const replayed = this.processedIds.has(dedupKey);
    if (!replayed) {
      this.processedIds.add(dedupKey);
    }

    const receipt: WebhookReceipt = {
      id: `wh_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
      provider,
      event_id: eventId,
      event_type: eventType,
      verified: true,
      replayed,
      received_at: new Date().toISOString(),
    };
    this.receipts.unshift(receipt);
    if (this.receipts.length > 50) this.receipts.pop();

    return { ok: true, status: 200, receipt };
  }

  listReceipts(limit = 15): WebhookReceipt[] {
    return this.receipts.slice(0, limit);
  }
}
