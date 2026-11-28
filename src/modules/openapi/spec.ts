/**
 * Auto-Generated OpenAPI 3.1 Specification & Postman Collection v2.1 Exporter
 */
export function buildOpenApiSpec(baseUrl = 'http://localhost:8787') {
  return {
    openapi: '3.1.0',
    info: {
      title: 'KRONVEX Cloud Core — Multi-Cloud Edge API & Usage Billing',
      version: '1.0.0',
      description:
        'Universal Web-Standards Hono 4 backend deployable across GCP, Azure, AWS, Oracle OCI, Contabo, Firebase, Cloudflare Workers, Vercel, and Kubernetes.',
      license: { name: 'Apache-2.0', url: 'https://www.apache.org/licenses/LICENSE-2.0' },
      contact: { name: 'KRONVEX Engineering', url: 'https://kronvex.org/services', email: 'kronvex1@gmail.com' },
    },
    servers: [{ url: baseUrl, description: 'Active Runtime Endpoint' }],
    paths: {
      '/healthz': {
        get: {
          tags: ['SRE'],
          summary: 'Liveness probe',
          responses: { '200': { description: 'Service is alive' } },
        },
      },
      '/readyz': {
        get: {
          tags: ['SRE'],
          summary: 'Readiness probe & active cloud runtime telemetry',
          responses: { '200': { description: 'Service is ready to accept traffic' } },
        },
      },
      '/v1/events': {
        get: {
          tags: ['Metering & Billing'],
          summary: 'List recent ingested usage events',
          responses: { '200': { description: 'Recent usage events array' } },
        },
        post: {
          tags: ['Metering & Billing'],
          summary: 'Ingest idempotent usage event (deduplicated by transaction_id)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['transaction_id', 'metric_code'],
                  properties: {
                    transaction_id: { type: 'string', example: 'tx_2026_demo_001' },
                    customer_id: { type: 'string', example: 'cust_acme' },
                    metric_code: {
                      type: 'string',
                      enum: ['ai_tokens_1k', 'api_requests', 'storage_gb_peak', 'active_seats'],
                    },
                    value: { type: 'number', example: 250 },
                    distinct_key: { type: 'string', example: 'usr_engineer_9' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'Event ingested' },
            '200': { description: 'Idempotent replay safely deduplicated' },
          },
        },
      },
      '/v1/wallets/topup': {
        post: {
          tags: ['Metering & Billing'],
          summary: 'Credit prepaid customer wallet balance',
          responses: { '200': { description: 'Updated wallet balance' } },
        },
      },
      '/v1/invoices/preview/{customerId}': {
        get: {
          tags: ['Metering & Billing'],
          summary: 'Compute real-time invoice preview with wallet credit deduction',
          parameters: [{ name: 'customerId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Computed invoice breakdown' } },
        },
      },
      '/v1/metered/inference': {
        post: {
          tags: ['Agentic 402 Paywall'],
          summary: 'Metered AI endpoint charging $0.50 per call or returning HTTP 402 Payment Required',
          responses: {
            '200': { description: 'Metered execution succeeded' },
            '402': { description: 'Payment Required — insufficient wallet credits' },
          },
        },
      },
      '/v1/webhooks/{provider}': {
        post: {
          tags: ['Webhooks'],
          summary: 'Verify HMAC-SHA256 signed webhook (stripe | polar | lemonsqueezy | paytabs)',
          parameters: [
            {
              name: 'provider',
              in: 'path',
              required: true,
              schema: { type: 'string', enum: ['stripe', 'polar', 'lemonsqueezy', 'paytabs'] },
            },
          ],
          responses: {
            '200': { description: 'Signature verified & idempotently recorded' },
            '401': { description: 'Invalid or missing HMAC signature' },
          },
        },
      },
      '/v1/finops/estimate': {
        get: {
          tags: ['Multi-Cloud FinOps'],
          summary: 'Compare estimated monthly cost across all 9 clouds (GCP, Azure, AWS, Oracle OCI, Contabo, Firebase, Cloudflare, Vercel, K8s)',
          responses: { '200': { description: 'Sorted 9-cloud FinOps comparison' } },
        },
      },
    },
  };
}

export function buildPostmanCollection(baseUrl = '{{baseUrl}}') {
  return {
    info: {
      name: 'KRONVEX Cloud Core API v1',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      description: 'Multi-Cloud Edge API, Idempotent Usage Metering, 402 Paywall, Signed Webhooks & 9-Cloud FinOps.',
    },
    variable: [{ key: 'baseUrl', value: 'http://localhost:8787' }],
    item: [
      {
        name: 'SRE Health Check',
        request: { method: 'GET', url: `${baseUrl}/healthz` },
      },
      {
        name: 'Ingest Idempotent Usage Event',
        request: {
          method: 'POST',
          header: [{ key: 'Content-Type', value: 'application/json' }],
          url: `${baseUrl}/v1/events`,
          body: {
            mode: 'raw',
            raw: JSON.stringify(
              {
                transaction_id: 'tx_postman_001',
                customer_id: 'cust_acme',
                metric_code: 'ai_tokens_1k',
                value: 400,
              },
              null,
              2,
            ),
          },
        },
      },
      {
        name: 'Real-Time Invoice Preview',
        request: { method: 'GET', url: `${baseUrl}/v1/invoices/preview/cust_acme` },
      },
      {
        name: 'Agentic 402 Metered Inference',
        request: {
          method: 'POST',
          header: [{ key: 'Content-Type', value: 'application/json' }],
          url: `${baseUrl}/v1/metered/inference`,
          body: { mode: 'raw', raw: JSON.stringify({ customer_id: 'cust_acme', cost_usd: 0.5 }) },
        },
      },
      {
        name: '9-Cloud FinOps Cost Comparison',
        request: {
          method: 'GET',
          url: `${baseUrl}/v1/finops/estimate?requests=15&vcpu=4&ram=16&storage=100`,
        },
      },
    ],
  };
}
