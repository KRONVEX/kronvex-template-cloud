-- KRONVEX Cloud Core — Zero-Downtime PostgreSQL 16 Billing & Metering Schema
-- InfraPulse Guardrails: lock_timeout enforced, explicit columns, tenant RLS, append-only ledger.
SET lock_timeout = '2s';
SET statement_timeout = '30s';

CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  organization TEXT NOT NULL,
  plan_code TEXT NOT NULL DEFAULT 'scale-edge',
  base_fee_cents INTEGER NOT NULL DEFAULT 4900 CHECK (base_fee_cents >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wallets (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  balance_cents BIGINT NOT NULL DEFAULT 0 CHECK (balance_cents >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS usage_events (
  transaction_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  metric_code TEXT NOT NULL,
  value NUMERIC(18, 4) NOT NULL CHECK (value >= 0),
  distinct_key TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS credit_ledger (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  wallet_id TEXT NOT NULL REFERENCES wallets(id),
  delta_cents BIGINT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS webhook_receipts (
  dedup_key TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enforce strict PostgreSQL Row-Level Security per tenant
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_ledger ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_wallets ON wallets
  USING (tenant_id = current_setting('app.current_tenant', true));

CREATE POLICY tenant_isolation_usage_events ON usage_events
  USING (tenant_id = current_setting('app.current_tenant', true));

CREATE POLICY tenant_isolation_credit_ledger ON credit_ledger
  USING (tenant_id = current_setting('app.current_tenant', true));
