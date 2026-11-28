/**
 * Live OptixZero Interactive Multi-Cloud FinOps & Usage Billing Command Console
 * Served directly from GET / at 0ms build overhead with Dark/Light + 6 Languages (EN, AR RTL, FR, ES, DE, ZH).
 */
export function renderCommandConsole(): string {
  return `<!doctype html>
<html lang="en" dir="ltr" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KRONVEX Cloud Core — 9-Cloud Edge API, Usage Billing & FinOps Console</title>
  <style>
    :root {
      --bg: #f6f9fc; --surface: #ffffff; --muted: #ebf2f9; --ink: #0a1220; --ink-muted: #475569;
      --border: #d1deec; --border-strong: #9fb7d3; --cyan: #0369a1; --green: #15803d;
      --gold: #b45309; --azure: #1d4ed8; --ruby: #c81e3a; --grid: rgba(15,23,42,0.045);
      --rim: rgba(255,255,255,0.92); --shadow: 0 1px 2px rgba(10,18,32,0.06), 0 18px 36px -22px rgba(10,18,32,0.16);
    }
    .dark {
      --bg: #050912; --surface: #0b1324; --muted: #111e36; --ink: #f8fafc; --ink-muted: #94a3b8;
      --border: #1c2f4f; --border-strong: #2c4875; --cyan: #00d4ff; --green: #22e53a;
      --gold: #ffe024; --azure: #3898ff; --ruby: #ff4760; --grid: rgba(0,212,255,0.045);
      --rim: rgba(255,255,255,0.08); --shadow: inset 0 1px 0 rgba(255,255,255,0.04), 0 24px 52px -24px rgba(0,0,0,0.75);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, system-ui, sans-serif;
      color: var(--ink); background-color: var(--bg);
      background-image:
        radial-gradient(ellipse 68% 40% at 15% -5%, color-mix(in srgb, var(--cyan) 14%, transparent), transparent 65%),
        radial-gradient(ellipse 50% 34% at 88% 5%, color-mix(in srgb, var(--green) 9%, transparent), transparent 62%),
        linear-gradient(to right, var(--grid) 1px, transparent 1px),
        linear-gradient(to bottom, var(--grid) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 40px 40px, 40px 40px;
      min-height: 100vh;
    }
    .mono { font-family: 'JetBrains Mono', 'Fira Code', Consolas, monospace; }
    .tabular { font-variant-numeric: tabular-nums; }
    header {
      position: sticky; top: 0; z-index: 40; border-bottom: 1px solid var(--border);
      background: color-mix(in srgb, var(--bg) 92%, transparent); backdrop-filter: blur(10px);
    }
    .wrap { max-width: 1260px; margin: 0 auto; padding: 0 20px; }
    .hbar { height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-title { font-weight: 900; font-size: 14px; letter-spacing: 0.06em; }
    .brand-sub { font-size: 10px; color: var(--ink-muted); }
    .controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      border-radius: 10px; border: 1px solid var(--border-strong); background: var(--surface);
      color: var(--ink); padding: 8px 13px; font-size: 12px; font-weight: 700; cursor: pointer;
      text-decoration: none; transition: filter 140ms ease, transform 120ms ease, border-color 140ms ease;
    }
    .btn:hover { border-color: var(--cyan); }
    .btn:active { transform: scale(0.98); }
    .btn-primary {
      background: var(--cyan); color: #03101f; border-color: transparent; font-weight: 800;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 20px -8px color-mix(in srgb, var(--cyan) 60%, transparent);
    }
    .btn-primary:hover { filter: brightness(1.06); }
    .btn-danger { background: #d11938; color: #fff; border-color: transparent; }
    .btn-green { background: color-mix(in srgb, var(--green) 16%, var(--surface)); border-color: color-mix(in srgb, var(--green) 45%, var(--border)); color: var(--green); }
    select, input {
      border-radius: 9px; border: 1px solid var(--border-strong); background: var(--muted);
      color: var(--ink); padding: 7px 10px; font-size: 12px; font-family: inherit;
    }
    main { padding: 34px 0 60px; }
    .eyebrow {
      display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px;
      border: 1px solid var(--border-strong); background: var(--surface);
      font-size: 11px; font-weight: 700; color: var(--cyan); letter-spacing: 0.05em;
    }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--green); }
    h1 { font-size: clamp(28px, 4vw, 44px); font-weight: 900; line-height: 1.1; margin: 14px 0 12px; letter-spacing: -0.02em; }
    .sub { font-size: 15px; color: var(--ink-muted); max-width: 780px; line-height: 1.6; margin: 0 0 22px; }
    .tabs { display: flex; flex-wrap: wrap; gap: 8px; padding: 6px; border-radius: 14px; border: 1px solid var(--border); background: var(--muted); margin-bottom: 24px; }
    .tab-btn {
      border: 1px solid transparent; background: transparent; color: var(--ink-muted);
      padding: 9px 14px; border-radius: 10px; font-size: 12px; font-weight: 800; cursor: pointer;
    }
    .tab-btn.active { background: var(--surface); color: var(--cyan); border-color: var(--border); }
    .panel {
      background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
      box-shadow: inset 0 1px 0 var(--rim), var(--shadow); padding: 20px;
    }
    .inset { background: var(--muted); border: 1px solid var(--border); border-radius: 12px; padding: 14px; }
    .grid { display: grid; gap: 18px; }
    .g-2 { grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); }
    .g-3 { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
    .g-4 { grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
    .kpi-val { font-size: 24px; font-weight: 900; margin-top: 4px; }
    .kpi-lbl { font-size: 11px; color: var(--ink-muted); text-transform: uppercase; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid var(--border); text-align: start; }
    th { font-size: 10px; text-transform: uppercase; color: var(--ink-muted); background: var(--muted); }
    .pill {
      display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 10px; font-weight: 800;
      border: 1px solid var(--border); background: var(--muted); color: var(--cyan);
    }
    .pill-green { color: var(--green); border-color: color-mix(in srgb, var(--green) 45%, var(--border)); }
    .pill-gold { color: var(--gold); border-color: color-mix(in srgb, var(--gold) 45%, var(--border)); }
    .pill-ruby { color: var(--ruby); border-color: color-mix(in srgb, var(--ruby) 45%, var(--border)); }
    pre {
      margin: 0; padding: 14px; border-radius: 12px; border: 1px solid var(--border);
      background: var(--muted); font-size: 11.5px; line-height: 1.55; overflow-x: auto; white-space: pre-wrap;
    }
    .hidden { display: none !important; }
    .cloud-card { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; }
    .cloud-price { font-size: 26px; font-weight: 900; color: var(--green); }
    .banner { margin-top: 32px; border-color: color-mix(in srgb, var(--cyan) 45%, var(--border)); }
    footer { border-top: 1px solid var(--border); padding: 22px 0; font-size: 12px; color: var(--ink-muted); }
  </style>
</head>
<body>
  <header>
    <div class="wrap hbar">
      <div class="brand">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="#08101E" stroke="#00D4FF" stroke-width="2" />
          <polygon points="10,13 13,11 15,13 13,15" fill="#22E53A" />
          <polygon points="22,13 19,11 17,13 19,15" fill="#22E53A" />
          <polygon points="14,17 18,17 16,21" fill="#FFE024" />
          <polygon points="16,22 18.5,24.5 16,27 13.5,24.5" fill="#FF2E4C" />
        </svg>
        <div>
          <div class="brand-title mono">KRONVEX CLOUD CORE</div>
          <div class="brand-sub mono">Hono 4 · 9 Clouds · Usage Billing · OpenAPI 3.1</div>
        </div>
      </div>

      <div class="controls">
        <a class="btn mono" href="/openapi.json" target="_blank">OpenAPI 3.1</a>
        <a class="btn mono" href="/postman-collection.json" target="_blank">Postman</a>
        <select id="lang-sel" aria-label="Language" class="mono">
          <option value="en">EN</option>
          <option value="ar">العربية</option>
          <option value="fr">FR</option>
          <option value="es">ES</option>
          <option value="de">DE</option>
          <option value="zh-CN">中文</option>
        </select>
        <button id="theme-btn" class="btn mono" type="button" aria-label="Toggle theme">◐</button>
        <a class="btn btn-primary" href="https://kronvex.org/services" target="_blank" rel="noreferrer" data-i18n="hireCta">Hire KRONVEX</a>
      </div>
    </div>
  </header>

  <main class="wrap">
    <div class="eyebrow mono"><span class="dot"></span><span data-i18n="eyebrow">WRITE ONCE · DEPLOY TO GCP · AZURE · AWS · ORACLE OCI · CONTABO · FIREBASE · CLOUDFLARE · VERCEL · K8S</span></div>
    <h1 data-i18n="title">Multi-Cloud Edge API, Idempotent Usage Billing & 9-Cloud FinOps Core.</h1>
    <p class="sub" data-i18n="subtitle">One Web-Standards Hono 4 backend with real-time metering, HTTP 402 agentic paywalls, HMAC-SHA256 webhooks, zero-downtime PostgreSQL DDL, and InfraPulse-audited IaC across 9 clouds.</p>

    <div class="tabs mono" role="tablist">
      <button class="tab-btn active" data-tab="billing" data-i18n="tabBilling">1. Live Metering, 402 & Webhooks</button>
      <button class="tab-btn" data-tab="finops" data-i18n="tabFinops">2. 9-Cloud FinOps & IaC</button>
      <button class="tab-btn" data-tab="api" data-i18n="tabApi">3. OpenAPI 3.1 Live Runner</button>
      <button class="tab-btn" data-tab="sre" data-i18n="tabSre">4. Zero-Downtime SQL & Security</button>
    </div>

    <!-- TAB 1: LIVE USAGE BILLING, 402 PAYWALL & SIGNED WEBHOOKS -->
    <section id="pane-billing" class="grid" style="gap:20px;">
      <div class="grid g-4">
        <div class="panel">
          <div class="kpi-lbl mono">Gross Period Total</div>
          <div id="kpi-gross" class="kpi-val mono tabular" style="color:var(--cyan);">$0.00</div>
        </div>
        <div class="panel">
          <div class="kpi-lbl mono">Prepaid Wallet Balance</div>
          <div id="kpi-wallet" class="kpi-val mono tabular" style="color:var(--green);">$0.00</div>
        </div>
        <div class="panel">
          <div class="kpi-lbl mono">Wallet Credit Applied</div>
          <div id="kpi-credit" class="kpi-val mono tabular" style="color:var(--gold);">-$0.00</div>
        </div>
        <div class="panel">
          <div class="kpi-lbl mono">Net Invoice Due</div>
          <div id="kpi-due" class="kpi-val mono tabular">$0.00</div>
        </div>
      </div>

      <div class="grid g-2">
        <div class="panel" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:15px;">Idempotent Metering Ingestion (POST /v1/events)</strong>
            <span class="pill pill-green mono">DEDUP BY tx_id</span>
          </div>
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <label class="kpi-lbl mono" for="ev-metric">Billable Metric</label>
              <select id="ev-metric" style="width:100%;margin-top:4px;">
                <option value="ai_tokens_1k">ai_tokens_1k (SUM · $0.015/1K)</option>
                <option value="api_requests">api_requests (COUNT · $0.002/req)</option>
                <option value="storage_gb_peak">storage_gb_peak (MAX · $0.25/GB)</option>
                <option value="active_seats">active_seats (UNIQUE · $12/seat)</option>
              </select>
            </div>
            <div>
              <label class="kpi-lbl mono" for="ev-val">Usage Value</label>
              <input id="ev-val" type="number" value="450" style="width:100%;margin-top:4px;" />
            </div>
          </div>
          <div>
            <label class="kpi-lbl mono" for="ev-tx">Idempotency Key (transaction_id)</label>
            <input id="ev-tx" type="text" value="tx_demo_live_001" class="mono" style="width:100%;margin-top:4px;" />
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button id="btn-ingest" class="btn btn-primary" type="button">Send New Event</button>
            <button id="btn-replay" class="btn" type="button">Replay Same tx_id (Test Dedup)</button>
            <button id="btn-topup" class="btn btn-green" type="button">+ Top Up Wallet ($50)</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:6px;border-top:1px solid var(--border);">
            <button id="btn-402-ok" class="btn" type="button">Run 402 AI Call ($0.50)</button>
            <button id="btn-402-fail" class="btn btn-danger" type="button">Trigger HTTP 402 ($9,999)</button>
          </div>
          <pre id="billing-log" class="mono">Ready — click any action above to call the live Hono 4 backend on localhost:8787.</pre>
        </div>

        <div class="panel" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:15px;">Real-Time Invoice Preview & Signed Webhooks</strong>
            <span id="inv-num" class="pill mono">KVX-LIVE</span>
          </div>
          <div style="overflow-x:auto;">
            <table>
              <thead>
                <tr><th>Metric</th><th>Agg</th><th>Total</th><th>Billable</th><th>Subtotal</th></tr>
              </thead>
              <tbody id="inv-rows"></tbody>
            </table>
          </div>
          <div style="border-top:1px solid var(--border);padding-top:12px;">
            <div class="kpi-lbl mono" style="margin-bottom:8px;">Simulate HMAC-SHA256 Signed Payment Webhooks</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button class="btn wh-sim" data-provider="stripe" type="button">Stripe (+$25)</button>
              <button class="btn wh-sim" data-provider="polar" type="button">Polar (+$25)</button>
              <button class="btn wh-sim" data-provider="lemonsqueezy" type="button">LemonSqueezy (+$25)</button>
              <button class="btn wh-sim" data-provider="paytabs" type="button">PayTabs MENA (+$25)</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 2: 9-CLOUD FINOPS & IAC COMPARATOR -->
    <section id="pane-finops" class="hidden grid" style="gap:20px;">
      <div class="panel grid g-4">
        <div>
          <div style="display:flex;justify-content:space-between;" class="mono"><span class="kpi-lbl">Requests / mo</span><strong id="lbl-req" style="color:var(--cyan);">12M</strong></div>
          <input id="sl-req" type="range" min="1" max="100" value="12" style="width:100%;margin-top:8px;" />
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;" class="mono"><span class="kpi-lbl">Compute vCPU</span><strong id="lbl-cpu" style="color:var(--cyan);">4 vCPU</strong></div>
          <input id="sl-cpu" type="range" min="1" max="16" value="4" style="width:100%;margin-top:8px;" />
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;" class="mono"><span class="kpi-lbl">Memory RAM</span><strong id="lbl-ram" style="color:var(--cyan);">16 GB</strong></div>
          <input id="sl-ram" type="range" min="2" max="64" step="2" value="16" style="width:100%;margin-top:8px;" />
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;" class="mono"><span class="kpi-lbl">DB Storage</span><strong id="lbl-sto" style="color:var(--cyan);">100 GB</strong></div>
          <input id="sl-sto" type="range" min="10" max="500" step="10" value="100" style="width:100%;margin-top:8px;" />
        </div>
      </div>

      <div id="clouds-grid" class="grid g-3"></div>
    </section>

    <!-- TAB 3: LIVE OPENAPI 3.1 RUNNER -->
    <section id="pane-api" class="hidden grid g-2">
      <div class="panel" style="display:flex;flex-direction:column;gap:10px;">
        <strong style="font-size:15px;">Live Contract Endpoints (Execute Against localhost:8787)</strong>
        <button class="btn api-run" data-url="/healthz" type="button" style="justify-content:space-between;"><span class="mono">GET /healthz</span><span class="pill pill-green mono">SRE</span></button>
        <button class="btn api-run" data-url="/readyz" type="button" style="justify-content:space-between;"><span class="mono">GET /readyz</span><span class="pill pill-green mono">9 CLOUDS</span></button>
        <button class="btn api-run" data-url="/v1/metrics" type="button" style="justify-content:space-between;"><span class="mono">GET /v1/metrics</span><span class="pill mono">BILLING</span></button>
        <button class="btn api-run" data-url="/v1/invoices/preview/cust_acme" type="button" style="justify-content:space-between;"><span class="mono">GET /v1/invoices/preview/cust_acme</span><span class="pill pill-gold mono">INVOICE</span></button>
        <button class="btn api-run" data-url="/v1/finops/estimate?requests=12&vcpu=4&ram=16&storage=100" type="button" style="justify-content:space-between;"><span class="mono">GET /v1/finops/estimate</span><span class="pill mono">FINOPS</span></button>
        <button class="btn api-run" data-url="/openapi.json" type="button" style="justify-content:space-between;"><span class="mono">GET /openapi.json</span><span class="pill mono">SPEC 3.1</span></button>
        <button class="btn api-run" data-url="/postman-collection.json" type="button" style="justify-content:space-between;"><span class="mono">GET /postman-collection.json</span><span class="pill pill-gold mono">POSTMAN</span></button>
      </div>
      <div class="panel" style="display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong class="mono" id="api-status">Click an endpoint to execute</strong>
          <button id="btn-copy-api" class="btn mono" type="button">Copy JSON</button>
        </div>
        <pre id="api-output" class="mono" style="min-height:320px;max-height:460px;">{}</pre>
      </div>
    </section>

    <!-- TAB 4: ZERO-DOWNTIME SQL & INFRAPULSE SECURITY -->
    <section id="pane-sre" class="hidden grid g-2">
      <div class="panel" style="display:flex;flex-direction:column;gap:12px;">
        <strong style="font-size:15px;">InfraPulse Zero-Downtime SQL & Container Guarantees</strong>
        <div class="inset mono" style="font-size:12px;line-height:1.7;">
          <div>✔ <strong style="color:var(--green);">SET lock_timeout = '2s'</strong> on every migration (sql/001 &amp; 002)</div>
          <div>✔ <strong style="color:var(--green);">CREATE INDEX CONCURRENTLY</strong> outside transaction locks</div>
          <div>✔ <strong style="color:var(--green);">PostgreSQL Row-Level Security</strong> on tenant billing tables</div>
          <div>✔ <strong style="color:var(--green);">Pinned Multi-Stage Dockerfile</strong> (non-root USER node + HEALTHCHECK)</div>
          <div>✔ <strong style="color:var(--green);">Hardened Kubernetes</strong> (readOnlyRootFilesystem + HPA + PDB)</div>
          <div>✔ <strong style="color:var(--green);">Zero 0.0.0.0/0 DB/SSH Ingress</strong> across GCP, Azure, AWS &amp; OCI Terraform</div>
        </div>
      </div>
      <div class="panel" style="display:flex;flex-direction:column;gap:12px;">
        <strong style="font-size:15px;">Included Multi-Cloud IaC Directory Map</strong>
        <pre class="mono">deploy/gcp/main.tf             # Cloud Run v2 + Cloud SQL + Secret Manager
deploy/azure/main.tf           # Azure Container Apps + Flexible PG + Key Vault
deploy/aws/main.tf             # ECS Fargate + Encrypted RDS + Secrets Manager
deploy/oracle-oci/main.tf      # Always-Free ARM Ampere A1 + VCN + OCI Vault
deploy/contabo/                # docker-compose.prod.yml + Caddy Auto-TLS + UFW
deploy/firebase/               # firebase.json + apphosting.yaml + Functions v2
deploy/kubernetes/             # Hardened Deployment + Service + HPA + PDB
wrangler.jsonc + vercel.json   # Cloudflare Workers &amp; Vercel Fluid Edge</pre>
      </div>
    </section>

    <!-- Dual Reference / Turnkey Agency Banner -->
    <section class="panel banner">
      <div class="mono" style="font-size:11px;font-weight:800;color:var(--green);letter-spacing:0.08em;" data-i18n="bannerEye">APACHE-2.0 OPEN BLUEPRINT · TURNKEY MULTI-CLOUD ARCHITECTURE</div>
      <h2 style="margin:8px 0 10px;font-size:24px;font-weight:900;" data-i18n="bannerTitle">Deploy on any of the 9 clouds yourself — or hire KRONVEX to architect, harden &amp; operate your backend.</h2>
      <p class="sub" style="margin-bottom:16px;" data-i18n="bannerSub">GCP, Azure, AWS, Oracle Cloud, Contabo bare-metal/VPS, Firebase, Cloudflare &amp; Kubernetes — with zero-downtime migrations, OWASP security hardening, and 100% IP transfer.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <a class="btn btn-primary" href="https://kronvex.org/services" target="_blank" rel="noreferrer" data-i18n="hireCta">Hire KRONVEX →</a>
        <a class="btn mono" href="/openapi.json" target="_blank">Download OpenAPI 3.1</a>
        <a class="btn mono" href="/postman-collection.json" target="_blank">Export Postman Collection</a>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;" class="mono">
      <span class="mono">KRONVEX Cloud Core · Apache-2.0 Universal Multi-Cloud Backend &amp; Billing Engine</span>
      <span class="mono">GCP · Azure · AWS · Oracle OCI · Contabo · Firebase · Cloudflare · Vercel · K8s</span>
    </div>
  </footer>

  <script>
    const I18N = {
      en: {
        hireCta: 'Hire KRONVEX',
        eyebrow: 'WRITE ONCE · DEPLOY TO GCP · AZURE · AWS · ORACLE OCI · CONTABO · FIREBASE · CLOUDFLARE · VERCEL · K8S',
        title: 'Multi-Cloud Edge API, Idempotent Usage Billing & 9-Cloud FinOps Core.',
        subtitle: 'One Web-Standards Hono 4 backend with real-time metering, HTTP 402 agentic paywalls, HMAC-SHA256 webhooks, zero-downtime PostgreSQL DDL, and InfraPulse-audited IaC across 9 clouds.',
        tabBilling: '1. Live Metering, 402 & Webhooks',
        tabFinops: '2. 9-Cloud FinOps & IaC',
        tabApi: '3. OpenAPI 3.1 Live Runner',
        tabSre: '4. Zero-Downtime SQL & Security',
        bannerEye: 'APACHE-2.0 OPEN BLUEPRINT · TURNKEY MULTI-CLOUD ARCHITECTURE',
        bannerTitle: 'Deploy on any of the 9 clouds yourself — or hire KRONVEX to architect, harden & operate your backend.',
        bannerSub: 'GCP, Azure, AWS, Oracle Cloud, Contabo bare-metal/VPS, Firebase, Cloudflare & Kubernetes — with zero-downtime migrations, OWASP security hardening, and 100% IP transfer.'
      },
      ar: {
        hireCta: 'تعاقد مع KRONVEX',
        eyebrow: 'كود واحد · نشر على GCP · AZURE · AWS · ORACLE OCI · CONTABO · FIREBASE · CLOUDFLARE · VERCEL · K8S',
        title: 'نواة السحابة وEdge والفوترة بالاستهلاك عبر 9 سحابات عالمية.',
        subtitle: 'باك-إند موحد بـ Hono 4 يجمع قياس الاستهلاك المقاوم للتكرار، بوابة 402 لوكلاء AI، Webhooks موقّعة، هجرات PostgreSQL بدون توقف، وحزم IaC جاهزة لجميع السحابات التسع.',
        tabBilling: '1. الفوترة الحية وبوابة 402',
        tabFinops: '2. حاسبة FinOps للـ 9 سحابات',
        tabApi: '3. مختبر OpenAPI 3.1 الحي',
        tabSre: '4. أمان SQL وInfraPulse',
        bannerEye: 'نواة مفتوحة بترخيص APACHE-2.0 · هندسة سحابية متكاملة',
        bannerTitle: 'انشر على أي من السحابات التسع بنفسك — أو استأجر KRONVEX لتصميم وتحصين البنية التحتية بالكامل.',
        bannerSub: 'Google Cloud وAzure وAWS وOracle Cloud وContabo وFirebase وCloudflare وKubernetes مع ملكية كاملة للكود وأمان OWASP.'
      },
      fr: {
        hireCta: 'Engager KRONVEX',
        eyebrow: 'UN CODE · 9 CLOUDS : GCP · AZURE · AWS · ORACLE OCI · CONTABO · FIREBASE · CLOUDFLARE · VERCEL · K8S',
        title: 'API Edge Multi-Cloud, Facturation à l’Usage & Console FinOps 9 Clouds.',
        subtitle: 'Backend Hono 4 unifié avec metering idempotent, paywall HTTP 402, webhooks HMAC-SHA256, SQL sans interruption et IaC audité.',
        tabBilling: '1. Facturation, 402 & Webhooks',
        tabFinops: '2. FinOps 9 Clouds & IaC',
        tabApi: '3. Runner OpenAPI 3.1',
        tabSre: '4. SQL Zéro-Arrêt & Sécurité',
        bannerEye: 'ARCHITECTURE APACHE-2.0 · LIVRAISON CLÉ EN MAIN',
        bannerTitle: 'Déployez sur l’un des 9 clouds ou confiez votre infrastructure à KRONVEX.',
        bannerSub: 'GCP, Azure, AWS, Oracle Cloud, Contabo, Firebase, Cloudflare et Kubernetes avec transfert IP 100%.'
      },
      es: {
        hireCta: 'Contratar KRONVEX',
        eyebrow: 'UN CÓDIGO · 9 NUBES: GCP · AZURE · AWS · ORACLE OCI · CONTABO · FIREBASE · CLOUDFLARE · VERCEL · K8S',
        title: 'API Edge Multi-Nube, Facturación por Uso y Consola FinOps 9 Nubes.',
        subtitle: 'Backend Hono 4 con medición idempotente, paywall HTTP 402, webhooks HMAC-SHA256 y despliegue IaC auditado.',
        tabBilling: '1. Medición, 402 y Webhooks',
        tabFinops: '2. FinOps 9 Nubes e IaC',
        tabApi: '3. Probador OpenAPI 3.1',
        tabSre: '4. SQL Sin Cortes y Seguridad',
        bannerEye: 'BASE APACHE-2.0 · INGENIERÍA MULTI-NUBE',
        bannerTitle: 'Despliega en cualquiera de las 9 nubes o contrata a KRONVEX.',
        bannerSub: 'GCP, Azure, AWS, Oracle Cloud, Contabo, Firebase, Cloudflare y Kubernetes con propiedad 100% del código.'
      },
      de: {
        hireCta: 'KRONVEX buchen',
        eyebrow: 'EIN CODE · 9 CLOUDS: GCP · AZURE · AWS · ORACLE OCI · CONTABO · FIREBASE · CLOUDFLARE · VERCEL · K8S',
        title: 'Multi-Cloud Edge API, Nutzungsabrechnung & 9-Cloud FinOps-Konsole.',
        subtitle: 'Einheitliches Hono-4-Backend mit idempotentem Metering, HTTP-402-Paywall, signierten Webhooks und auditiertem IaC.',
        tabBilling: '1. Metering, 402 & Webhooks',
        tabFinops: '2. 9-Cloud FinOps & IaC',
        tabApi: '3. OpenAPI 3.1 Runner',
        tabSre: '4. Zero-Downtime SQL & SRE',
        bannerEye: 'APACHE-2.0 BLAUPAUSE · MULTI-CLOUD-ARCHITEKTUR',
        bannerTitle: 'Auf jeder der 9 Clouds selbst deployen — oder KRONVEX beauftragen.',
        bannerSub: 'GCP, Azure, AWS, Oracle Cloud, Contabo, Firebase, Cloudflare & Kubernetes inklusive 100% IP-Übergabe.'
      },
      'zh-CN': {
        hireCta: '委托 KRONVEX',
        eyebrow: '一套代码 · 9 大云平台：GCP · AZURE · AWS · ORACLE OCI · CONTABO · FIREBASE · CLOUDFLARE · VERCEL · K8S',
        title: '多云边缘 API、幂等按量计费引擎与 9 云 FinOps 成本控制台。',
        subtitle: '基于 Hono 4 打造，内置按量计量、HTTP 402 代理付费墙、HMAC-SHA256 Webhook、零停机 PostgreSQL DDL 与 9 云 IaC。',
        tabBilling: '1. 实时计费与 402 付费墙',
        tabFinops: '2. 9 云 FinOps 与 IaC',
        tabApi: '3. OpenAPI 3.1 实时测试',
        tabSre: '4. 零停机 SQL 与安全',
        bannerEye: 'APACHE-2.0 开源蓝图 · 企业级多云交付',
        bannerTitle: '自由部署至任意 9 大云平台 — 或委托 KRONVEX 全权构建与加固您的后端架构。',
        bannerSub: '全面覆盖 GCP、Azure、AWS、Oracle Cloud、Contabo、Firebase、Cloudflare 与 Kubernetes，100% 源码归属。'
      }
    };

    function applyLocale(loc) {
      const dict = I18N[loc] || I18N.en;
      document.documentElement.lang = loc;
      document.documentElement.dir = loc === 'ar' ? 'rtl' : 'ltr';
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.textContent = dict[key];
      });
    }

    document.getElementById('lang-sel').addEventListener('change', (e) => applyLocale(e.target.value));
    document.getElementById('theme-btn').addEventListener('click', () => document.documentElement.classList.toggle('dark'));

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        ['billing', 'finops', 'api', 'sre'].forEach((id) => {
          document.getElementById('pane-' + id).classList.toggle('hidden', id !== target);
        });
      });
    });

    function renderInvoice(inv) {
      document.getElementById('inv-num').textContent = inv.invoice_number;
      document.getElementById('kpi-gross').textContent = '$' + inv.gross_total_usd.toFixed(2);
      document.getElementById('kpi-wallet').textContent = '$' + (inv.wallet_credit_applied_usd + inv.remaining_wallet_usd).toFixed(2);
      document.getElementById('kpi-credit').textContent = '-$' + inv.wallet_credit_applied_usd.toFixed(2);
      document.getElementById('kpi-due').textContent = '$' + inv.net_amount_due_usd.toFixed(2);
      document.getElementById('inv-rows').innerHTML = inv.lines.map((l) =>
        '<tr><td class="mono">' + l.metric_code + '</td><td><span class="pill mono">' + l.aggregation + '</span></td><td class="mono tabular">' + l.total_units + '</td><td class="mono tabular">' + l.billable_units + '</td><td class="mono tabular" style="color:var(--green);font-weight:800;">$' + l.subtotal_usd.toFixed(2) + '</td></tr>'
      ).join('');
    }

    async function refreshInvoice() {
      const res = await fetch('/v1/invoices/preview/cust_acme');
      renderInvoice(await res.json());
    }

    async function sendEvent(txId) {
      const metric = document.getElementById('ev-metric').value;
      const val = Number(document.getElementById('ev-val').value) || 1;
      const res = await fetch('/v1/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transaction_id: txId, customer_id: 'cust_acme', metric_code: metric, value: val, distinct_key: 'usr_' + Math.floor(Math.random() * 12) })
      });
      const data = await res.json();
      document.getElementById('billing-log').textContent = 'HTTP ' + res.status + ' · ' + JSON.stringify({ status: data.status, deduplicated: data.deduplicated, tx: data.event?.transaction_id }, null, 2);
      if (data.invoice_preview) renderInvoice(data.invoice_preview);
    }

    document.getElementById('btn-ingest').addEventListener('click', () => {
      const nextTx = 'tx_live_' + Date.now();
      document.getElementById('ev-tx').value = nextTx;
      sendEvent(nextTx);
    });
    document.getElementById('btn-replay').addEventListener('click', () => {
      sendEvent(document.getElementById('ev-tx').value);
    });
    document.getElementById('btn-topup').addEventListener('click', async () => {
      const res = await fetch('/v1/wallets/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: 'cust_acme', amount_usd: 50, note: 'Console Top-Up' })
      });
      const data = await res.json();
      document.getElementById('billing-log').textContent = 'HTTP ' + res.status + ' · Wallet topped up to $' + data.wallet.balance_usd.toFixed(2);
      renderInvoice(data.invoice_preview);
    });

    async function run402(costUsd) {
      const res = await fetch('/v1/metered/inference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: 'cust_acme', cost_usd: costUsd, prompt: 'multi-cloud-finops-agent' })
      });
      const data = await res.json();
      document.getElementById('billing-log').textContent = 'HTTP ' + res.status + ' · ' + JSON.stringify(data, null, 2);
      if (data.invoice_preview) renderInvoice(data.invoice_preview);
    }
    document.getElementById('btn-402-ok').addEventListener('click', () => run402(0.5));
    document.getElementById('btn-402-fail').addEventListener('click', () => run402(9999));

    document.querySelectorAll('.wh-sim').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const provider = btn.getAttribute('data-provider');
        const res = await fetch('/v1/webhooks/simulate/' + provider, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'wallet.credited', topup_usd: 25 })
        });
        const data = await res.json();
        document.getElementById('billing-log').textContent = 'SIGNED WEBHOOK (' + provider.toUpperCase() + ') · ' + JSON.stringify({ header: data.signed_header.slice(0, 34) + '...', verified: data.result.ok, receipt: data.result.receipt }, null, 2);
        if (data.invoice_preview) renderInvoice(data.invoice_preview);
      });
    });

    // 9-Cloud FinOps Estimator
    async function refreshFinops() {
      const req = document.getElementById('sl-req').value;
      const cpu = document.getElementById('sl-cpu').value;
      const ram = document.getElementById('sl-ram').value;
      const sto = document.getElementById('sl-sto').value;
      document.getElementById('lbl-req').textContent = req + 'M';
      document.getElementById('lbl-cpu').textContent = cpu + ' vCPU';
      document.getElementById('lbl-ram').textContent = ram + ' GB';
      document.getElementById('lbl-sto').textContent = sto + ' GB';

      const res = await fetch('/v1/finops/estimate?requests=' + req + '&vcpu=' + cpu + '&ram=' + ram + '&storage=' + sto);
      const data = await res.json();
      document.getElementById('clouds-grid').innerHTML = data.clouds.map((c, idx) => {
        const badge = idx === 0 ? '<span class="pill pill-green mono">LOWEST COST</span>' : '<span class="pill mono">' + c.category + '</span>';
        return '<div class="panel cloud-card">' +
          '<div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><strong style="font-size:15px;">' + c.name + '</strong>' + badge + '</div>' +
            '<div class="cloud-price mono tabular" style="margin:10px 0 4px;">$' + c.estimatedMonthlyUsd.toFixed(2) + '<span style="font-size:12px;color:var(--ink-muted);font-weight:600;"> /mo</span></div>' +
            '<div style="font-size:12px;color:var(--ink-muted);line-height:1.5;">' + c.highlight + '</div>' +
          '</div>' +
          '<div class="inset mono" style="font-size:11px;line-height:1.6;">' +
            '<div><strong>Runtime:</strong> ' + c.runtime + '</div>' +
            '<div><strong>DB:</strong> ' + c.database + '</div>' +
            '<div><strong>IaC:</strong> <span style="color:var(--cyan);">' + c.iacPath + '</span></div>' +
          '</div>' +
          '<button class="btn mono copy-deploy" data-cmd="' + c.deployCmd.replace(/"/g, '&quot;') + '" type="button">Copy Deploy Command</button>' +
        '</div>';
      }).join('');

      document.querySelectorAll('.copy-deploy').forEach((b) => {
        b.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(b.getAttribute('data-cmd'));
            const old = b.textContent;
            b.textContent = '✓ Copied Command';
            setTimeout(() => { b.textContent = old; }, 1400);
          } catch {}
        });
      });
    }

    ['sl-req', 'sl-cpu', 'sl-ram', 'sl-sto'].forEach((id) => document.getElementById(id).addEventListener('input', refreshFinops));

    // OpenAPI Live Runner
    document.querySelectorAll('.api-run').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = btn.getAttribute('data-url');
        const t0 = performance.now();
        const res = await fetch(url);
        const json = await res.json();
        const ms = (performance.now() - t0).toFixed(1);
        document.getElementById('api-status').textContent = 'GET ' + url + ' · HTTP ' + res.status + ' (' + ms + 'ms)';
        document.getElementById('api-output').textContent = JSON.stringify(json, null, 2);
      });
    });

    document.getElementById('btn-copy-api').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(document.getElementById('api-output').textContent);
      } catch {}
    });

    refreshInvoice();
    refreshFinops();
  </script>
</body>
</html>`;
}
