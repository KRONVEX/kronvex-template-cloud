import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createCloudApp } from '../src/app.js';
import { hmacSha256Hex } from '../src/lib/crypto.js';
import { CLOUD_TARGETS, estimateAllClouds } from '../src/modules/finops/calculator.js';

const ROOT = process.cwd();

describe('KRONVEX Cloud Core — SRE Probes, OpenAPI 3.1 & Console', () => {
  it('serves live HTML console, SRE probes, OpenAPI 3.1, and Postman Collection v2.1', async () => {
    const app = createCloudApp({ runtimeName: 'vitest-edge' });

    const home = await app.request('/');
    expect(home.status).toBe(200);
    expect(await home.text()).toContain('KRONVEX CLOUD CORE');

    const health = await app.request('/healthz');
    expect(health.status).toBe(200);
    expect((await health.json()).status).toBe('ok');

    const ready = await app.request('/readyz');
    const readyBody = await ready.json();
    expect(ready.status).toBe(200);
    expect(readyBody.supported_clouds).toHaveLength(9);

    const spec = await (await app.request('/openapi.json')).json();
    expect(spec.openapi).toBe('3.1.0');
    expect(spec.paths['/v1/events']).toBeDefined();

    const postman = await (await app.request('/postman-collection.json')).json();
    expect(postman.info.name).toContain('KRONVEX');
    expect(postman.item.length).toBeGreaterThanOrEqual(5);
  });
});

describe('KRONVEX Cloud Core — Idempotent Usage Billing & HTTP 402 Paywall', () => {
  it('deduplicates repeated transaction_id events without double-billing', async () => {
    const app = createCloudApp();
    const payload = {
      transaction_id: 'tx_test_dedup_999',
      customer_id: 'cust_acme',
      metric_code: 'ai_tokens_1k',
      value: 1000,
    };

    const first = await app.request('/v1/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(first.status).toBe(201);
    const firstJson = await first.json();
    expect(firstJson.deduplicated).toBe(false);

    const replay = await app.request('/v1/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(replay.status).toBe(200);
    const replayJson = await replay.json();
    expect(replayJson.deduplicated).toBe(true);
    expect(replayJson.invoice_preview.usage_subtotal_usd).toBe(firstJson.invoice_preview.usage_subtotal_usd);
  });

  it('enforces HTTP 402 Payment Required when prepaid wallet balance is insufficient', async () => {
    const app = createCloudApp();

    const okRes = await app.request('/v1/metered/inference', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_id: 'cust_acme', cost_usd: 1.5 }),
    });
    expect(okRes.status).toBe(200);

    const failRes = await app.request('/v1/metered/inference', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_id: 'cust_acme', cost_usd: 99999 }),
    });
    expect(failRes.status).toBe(402);
    expect(failRes.headers.get('www-authenticate')).toContain('Payment');
  });
});

describe('KRONVEX Cloud Core — Signed Multi-Provider Webhooks & Rate Limit', () => {
  it('rejects unsigned webhooks and verifies HMAC-SHA256 with replay detection', async () => {
    const secret = 'test_hmac_secret_2026';
    const app = createCloudApp({ webhookSecret: secret });
    const raw = JSON.stringify({ id: 'evt_stripe_101', type: 'invoice.paid' });

    const missing = await app.request('/v1/webhooks/stripe', { method: 'POST', body: raw });
    expect(missing.status).toBe(401);

    const sig = await hmacSha256Hex(secret, raw);
    const valid = await app.request('/v1/webhooks/stripe', {
      method: 'POST',
      headers: { 'X-Kronvex-Signature': `sha256=${sig}` },
      body: raw,
    });
    expect(valid.status).toBe(200);
    expect((await valid.json()).replayed).toBe(false);

    const replay = await app.request('/v1/webhooks/stripe', {
      method: 'POST',
      headers: { 'X-Kronvex-Signature': `sha256=${sig}` },
      body: raw,
    });
    expect(replay.status).toBe(200);
    expect((await replay.json()).replayed).toBe(true);
  });

  it('enforces token-bucket 429 rate limiting with Retry-After header', async () => {
    const app = createCloudApp({ rateLimitCapacity: 2 });
    expect((await app.request('/v1/metrics')).status).toBe(200);
    expect((await app.request('/v1/metrics')).status).toBe(200);
    const blocked = await app.request('/v1/metrics');
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('retry-after')).toBeTruthy();
  });
});

describe('KRONVEX Cloud Core — 9-Cloud FinOps & IaC Completeness', () => {
  it('models all 9 cloud providers including GCP, Azure, AWS, Oracle OCI, Contabo & Firebase', () => {
    const ids = CLOUD_TARGETS.map((c) => c.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'gcp',
        'azure',
        'aws',
        'oracle-oci',
        'contabo',
        'firebase',
        'cloudflare',
        'vercel',
        'kubernetes',
      ]),
    );

    const freeTier = estimateAllClouds({ monthlyRequestsMillions: 5, vcpu: 4, ramGb: 24, dbStorageGb: 100 });
    const oci = freeTier.find((c) => c.id === 'oracle-oci');
    const contabo = freeTier.find((c) => c.id === 'contabo');
    expect(oci?.estimatedMonthlyUsd).toBe(0);
    expect(contabo?.estimatedMonthlyUsd).toBeLessThan(25);
  });

  it('ships complete IaC manifests for every single advertised cloud target', () => {
    for (const c of CLOUD_TARGETS) {
      expect(fs.existsSync(path.join(ROOT, c.iacPath))).toBe(true);
    }
    expect(fs.existsSync(path.join(ROOT, 'Dockerfile'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'sql', '001_init_billing_core.sql'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'sql', '002_indexes_concurrently.sql'))).toBe(true);
  });
});
