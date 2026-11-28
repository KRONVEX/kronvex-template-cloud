import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { renderCommandConsole } from './console/html.js';
import { createRateLimiter } from './middleware/rate-limit.js';
import {
  BILLABLE_METRICS,
  BillingEngine,
  IngestEventSchema,
  TopupWalletSchema,
} from './modules/billing/engine.js';
import { CLOUD_TARGETS, estimateAllClouds } from './modules/finops/calculator.js';
import { buildOpenApiSpec, buildPostmanCollection } from './modules/openapi/spec.js';
import { WebhookGateway, type WebhookProvider } from './modules/webhooks/gateway.js';

export interface CloudAppOptions {
  runtimeName?: string;
  webhookSecret?: string;
  rateLimitCapacity?: number;
}

export function createCloudApp(opts: CloudAppOptions = {}) {
  const app = new Hono();
  const billing = new BillingEngine();
  const webhooks = new WebhookGateway(opts.webhookSecret);
  const startedAt = Date.now();
  const runtimeName = opts.runtimeName ?? 'node-multi-cloud';

  app.use('*', requestId());
  app.use(
    '*',
    secureHeaders({
      xFrameOptions: 'DENY',
      xContentTypeOptions: 'nosniff',
      referrerPolicy: 'strict-origin-when-cross-origin',
      strictTransportSecurity: 'max-age=63072000; includeSubDomains; preload',
    }),
  );
  app.use(
    '/v1/*',
    cors({
      origin: '*',
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization', 'X-Kronvex-Signature', 'X-Customer-Id'],
    }),
  );
  app.use('/v1/*', createRateLimiter({ capacity: opts.rateLimitCapacity ?? 120, refillPerSec: 10 }));

  // Live OptixZero Interactive Multi-Cloud & Billing Command Console
  app.get('/', (c) => c.html(renderCommandConsole()));

  // SRE Probes
  app.get('/healthz', (c) =>
    c.json({
      status: 'ok',
      service: 'kronvex-cloud-core',
      version: '1.0.0',
      runtime: runtimeName,
      uptime_seconds: Math.floor((Date.now() - startedAt) / 1000),
      timestamp: new Date().toISOString(),
    }),
  );

  app.get('/readyz', (c) =>
    c.json({
      ready: true,
      runtime: runtimeName,
      supported_clouds: CLOUD_TARGETS.map((t) => t.id),
      metrics_registered: Object.keys(BILLABLE_METRICS).length,
      zero_downtime_sql: true,
    }),
  );

  // Machine-Readable API Contracts
  app.get('/openapi.json', (c) => {
    const url = new URL(c.req.url);
    return c.json(buildOpenApiSpec(`${url.protocol}//${url.host}`));
  });

  app.get('/postman-collection.json', (c) => {
    const url = new URL(c.req.url);
    return c.json(buildPostmanCollection(`${url.protocol}//${url.host}`));
  });

  // Billing & Metering Endpoints
  app.get('/v1/metrics', (c) => c.json({ metrics: Object.values(BILLABLE_METRICS) }));

  app.get('/v1/events', (c) =>
    c.json({
      events: billing.listRecentEvents(25),
      ledger: billing.listLedger(15),
    }),
  );

  app.post('/v1/events', async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = IngestEventSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'validation_error', issues: parsed.error.flatten() }, 400);
    }
    const result = billing.ingestEvent(parsed.data);
    return c.json(
      {
        status: result.deduplicated ? 'deduplicated' : 'ingested',
        deduplicated: result.deduplicated,
        event: result.event,
        invoice_preview: billing.previewInvoice(parsed.data.customer_id),
      },
      result.deduplicated ? 200 : 201,
    );
  });

  app.post('/v1/wallets/topup', async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = TopupWalletSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'validation_error', issues: parsed.error.flatten() }, 400);
    }
    const wallet = billing.topupWallet(parsed.data.customer_id, parsed.data.amount_usd, parsed.data.note);
    return c.json({
      wallet,
      invoice_preview: billing.previewInvoice(parsed.data.customer_id),
    });
  });

  app.get('/v1/invoices/preview/:customerId', (c) => {
    const customerId = c.req.param('customerId');
    return c.json(billing.previewInvoice(customerId));
  });

  // HTTP 402 Payment Required Agentic Metered API Gate (x402 pattern)
  app.post('/v1/metered/inference', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as { customer_id?: string; cost_usd?: number; prompt?: string };
    const customerId = body.customer_id || 'cust_acme';
    const costUsd = typeof body.cost_usd === 'number' && body.cost_usd > 0 ? body.cost_usd : 0.5;
    const charge = billing.chargeMeteredCall(customerId, costUsd, '402 Metered AI Inference Call');

    if (!charge.ok) {
      c.header('WWW-Authenticate', `Payment realm="kronvex-metered", amount="${charge.required_usd}", currency="USD"`);
      return c.json(
        {
          error: 'payment_required',
          code: 402,
          message: `Insufficient prepaid credits ($${charge.current_usd.toFixed(2)} available, $${charge.required_usd.toFixed(2)} required).`,
          topup_endpoint: '/v1/wallets/topup',
          customer_id: customerId,
        },
        402,
      );
    }

    billing.ingestEvent({
      transaction_id: `tx_402_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
      customer_id: customerId,
      metric_code: 'ai_tokens_1k',
      value: Math.round(costUsd * 20),
    });

    return c.json({
      status: 'completed',
      charged_usd: costUsd,
      remaining_wallet_usd: charge.remaining_usd,
      output: `Edge inference executed on [${runtimeName}] for "${(body.prompt || 'default-workload').slice(0, 64)}".`,
      invoice_preview: billing.previewInvoice(customerId),
    });
  });

  // Signed Multi-Provider Webhook Gateway
  app.get('/v1/webhooks/receipts', (c) => c.json({ receipts: webhooks.listReceipts(20) }));

  app.post('/v1/webhooks/simulate/:provider', async (c) => {
    const provider = c.req.param('provider') as WebhookProvider;
    const allowed: WebhookProvider[] = ['stripe', 'polar', 'lemonsqueezy', 'paytabs'];
    if (!allowed.includes(provider)) {
      return c.json({ error: 'unsupported_provider', allowed }, 400);
    }
    const body = (await c.req.json().catch(() => ({}))) as { event_id?: string; type?: string; topup_usd?: number };
    const payload = JSON.stringify({
      id: body.event_id ?? `evt_${provider}_${Date.now()}`,
      type: body.type ?? 'wallet.credited',
      provider,
      amount_usd: body.topup_usd ?? 25,
    });
    const signature = await webhooks.signPayload(payload);
    const verified = await webhooks.verifyAndRecord(provider, payload, `sha256=${signature}`);
    if (verified.ok && verified.receipt && !verified.receipt.replayed && (body.topup_usd ?? 0) > 0) {
      billing.topupWallet('cust_acme', body.topup_usd!, `Signed ${provider} webhook ${verified.receipt.event_id}`);
    }
    return c.json({
      signed_header: `sha256=${signature}`,
      result: verified,
      invoice_preview: billing.previewInvoice('cust_acme'),
    });
  });

  app.post('/v1/webhooks/:provider', async (c) => {
    const provider = c.req.param('provider') as WebhookProvider;
    const allowed: WebhookProvider[] = ['stripe', 'polar', 'lemonsqueezy', 'paytabs'];
    if (!allowed.includes(provider)) {
      return c.json({ error: 'unsupported_provider', allowed }, 400);
    }
    const rawBody = await c.req.text();
    const sig = c.req.header('x-kronvex-signature') ?? c.req.header('stripe-signature');
    const result = await webhooks.verifyAndRecord(provider, rawBody, sig);
    if (!result.ok) {
      return c.json({ error: result.error }, result.status as 400 | 401);
    }
    return c.json(result.receipt, 200);
  });

  // 9-Cloud FinOps Estimator Endpoint
  app.get('/v1/finops/estimate', (c) => {
    const monthlyRequestsMillions = Math.max(1, Number(c.req.query('requests') ?? 12));
    const vcpu = Math.max(1, Number(c.req.query('vcpu') ?? 4));
    const ramGb = Math.max(2, Number(c.req.query('ram') ?? 16));
    const dbStorageGb = Math.max(10, Number(c.req.query('storage') ?? 100));
    const input = { monthlyRequestsMillions, vcpu, ramGb, dbStorageGb };
    return c.json({
      input,
      clouds: estimateAllClouds(input),
    });
  });

  app.onError((err, c) => {
    return c.json(
      {
        error: 'internal_server_error',
        request_id: c.get('requestId'),
        message: err instanceof Error ? err.message : 'Unexpected server error',
      },
      500,
    );
  });

  return app;
}
