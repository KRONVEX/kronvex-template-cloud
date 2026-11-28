-- no-transaction
-- KRONVEX Cloud Core — Zero-Downtime Concurrent Foreign Key & Reporting Indexes
SET lock_timeout = '2s';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_wallets_tenant_id
  ON wallets (tenant_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_usage_events_tenant_metric_time
  ON usage_events (tenant_id, metric_code, ingested_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_credit_ledger_tenant_id
  ON credit_ledger (tenant_id, created_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_credit_ledger_wallet_id
  ON credit_ledger (wallet_id);
