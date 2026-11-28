<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg" />
    <img src="./assets/hero-dark.svg" alt="KRONVEX Cloud Core — Universal 9-Cloud Backend & Usage Billing Engine" width="100%" />
  </picture>
</p>

<p align="center">
  <strong>Write Once, Deploy Everywhere — Universal Hono 4 Edge/Backend API, Clean-Room Usage Metering, HTTP 402 Paywall & 9-Cloud IaC Pack</strong><br/>
  <strong>Google Cloud</strong> · <strong>Microsoft Azure</strong> · <strong>AWS</strong> · <strong>Oracle Cloud (OCI)</strong> · <strong>Contabo VPS</strong> · <strong>Firebase</strong> · <strong>Cloudflare Workers</strong> · <strong>Vercel</strong> · <strong>Kubernetes</strong>
</p>

---

## Multi-Cloud Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/architecture-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/architecture-light.svg" />
    <img src="./assets/architecture-dark.svg" alt="KRONVEX Cloud Core Architecture Diagram" width="100%" />
  </picture>
</p>

---

## All 9 Cloud & Self-Hosted Deployment Packs Included

| Cloud / Host | IaC / Config Included | Highlights |
| :--- | :--- | :--- |
| **Google Cloud (GCP)** | [`deploy/gcp/main.tf`](./deploy/gcp/main.tf) + [`cloudbuild.yaml`](./deploy/gcp/cloudbuild.yaml) | Cloud Run v2 + Private Cloud SQL PG16 + Secret Manager |
| **Microsoft Azure** | [`deploy/azure/main.tf`](./deploy/azure/main.tf) | Azure Container Apps + Private Flexible PG16 + System Identity |
| **Amazon Web Services (AWS)** | [`deploy/aws/main.tf`](./deploy/aws/main.tf) + [`src/adapters/aws-lambda.ts`](./src/adapters/aws-lambda.ts) | ECS Fargate + Encrypted Multi-AZ RDS + AWS Lambda Web Standards |
| **Oracle Cloud (OCI)** | [`deploy/oracle-oci/main.tf`](./deploy/oracle-oci/main.tf) | Always-Free ARM Ampere A1 (4 OCPU / 24GB RAM) + Hardened VCN |
| **Contabo (VPS / Bare Metal)** | [`deploy/contabo/docker-compose.prod.yml`](./deploy/contabo/docker-compose.prod.yml) + `Caddyfile` + `setup-contabo.sh` | Auto-HTTPS TLS, UFW + Fail2Ban hardening, flat predictable cost |
| **Firebase (Google)** | [`deploy/firebase/firebase.json`](./deploy/firebase/firebase.json) + `apphosting.yaml` + [`src/adapters/firebase.ts`](./src/adapters/firebase.ts) | Cloud Functions v2 Hono bridge + Firebase App Hosting |
| **Cloudflare Workers** | [`wrangler.jsonc`](./wrangler.jsonc) + [`src/adapters/cloudflare.ts`](./src/adapters/cloudflare.ts) | 300+ PoPs sub-10ms global edge isolates |
| **Vercel Edge / Fluid** | [`vercel.json`](./vercel.json) + [`src/adapters/vercel.ts`](./src/adapters/vercel.ts) | Instant Git preview deploys & Fluid Compute |
| **Kubernetes & Docker** | [`Dockerfile`](./Dockerfile) + [`deploy/kubernetes/`](./deploy/kubernetes/deployment.yaml) | Pinned multi-stage non-root container + HPA + PDB + probes |

---

## Core Backend & Billing Capabilities

- **Idempotent Usage-Based Metering (`POST /v1/events`):** Deduplicates by `transaction_id` across 4 real aggregations (`SUM`, `COUNT`, `MAX`, `UNIQUE_COUNT`) with prepaid credit wallets and real-time invoice previews (`GET /v1/invoices/preview/:customerId`).
- **HTTP `402 Payment Required` Agentic Paywall (`POST /v1/metered/inference`):** Charges per-call AI/API credits atomically and issues standards-compliant `402` + `WWW-Authenticate` payment challenges when credits hit zero.
- **HMAC-SHA256 Signed Multi-Provider Webhooks (`POST /v1/webhooks/:provider`):** Timing-safe cryptographic verification & atomic replay deduplication for **Stripe**, **Polar**, **LemonSqueezy**, and **PayTabs (MENA)**.
- **Auto-Generated API Contracts:** Live OpenAPI 3.1 (`/openapi.json`) + Postman Collection v2.1 (`/postman-collection.json`).
- **Zero-Downtime PostgreSQL 16 Migrations (`sql/`):** Enforces `SET lock_timeout = '2s'`, `CREATE INDEX CONCURRENTLY`, and strict Row-Level Security (RLS).
- **Live 6-Language FinOps & Billing Console (`http://localhost:8787/`):** Compare costs across all 9 clouds interactively, test billing/402/webhooks live, and switch between `EN`, `AR (Native RTL)`, `FR`, `ES`, `DE`, and `ZH`.

---

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Run multi-cloud SRE readiness check, strict TypeScript & Vitest suite
pnpm doctor && pnpm typecheck && pnpm test && pnpm build

# 3. Start live local API & Command Console (http://localhost:8787/)
pnpm dev
```

---

## License & Turnkey Multi-Cloud Engineering

- **License:** [Apache-2.0](./LICENSE) — 100% clean-room open source.
- **Hire KRONVEX:** Need multi-cloud architecture, GCP/Azure/AWS/OCI/Contabo migration, usage-based billing, or OWASP/SRE hardening? Visit [kronvex.org/services](https://kronvex.org/services).
