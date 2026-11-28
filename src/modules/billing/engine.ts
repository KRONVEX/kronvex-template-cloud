/**
 * Clean-Room Apache-2.0 Usage-Based Metering, Wallet Credit & Real-Time Invoicing Engine
 * Supports:
 * - Idempotent event ingestion (deduplicated by transaction_id)
 * - 4 Aggregation Types: SUM, COUNT, MAX, UNIQUE_COUNT
 * - Graduated Tiered Pricing + Prepaid Credit Wallets
 * - HTTP 402 Payment Required Agentic Paywall debiting
 */
import { z } from 'zod';

export type AggregationType = 'SUM' | 'COUNT' | 'MAX' | 'UNIQUE_COUNT';

export interface BillableMetric {
  code: string;
  name: string;
  aggregation: AggregationType;
  unitLabel: string;
  unitPriceUsd: number;
  includedUnits: number;
}

export interface UsageEvent {
  transaction_id: string;
  customer_id: string;
  metric_code: string;
  value: number;
  distinct_key?: string;
  timestamp: string;
  metadata?: Record<string, string | number>;
}

export interface WalletAccount {
  customer_id: string;
  organization: string;
  balance_usd: number;
  currency: 'USD';
  plan_code: 'scale-edge' | 'enterprise-multi-cloud';
  base_fee_usd: number;
  updated_at: string;
}

export interface InvoiceLineItem {
  metric_code: string;
  metric_name: string;
  aggregation: AggregationType;
  total_units: number;
  billable_units: number;
  unit_price_usd: number;
  subtotal_usd: number;
}

export interface InvoicePreview {
  invoice_number: string;
  customer_id: string;
  organization: string;
  plan_code: string;
  generated_at: string;
  base_fee_usd: number;
  usage_subtotal_usd: number;
  tax_rate: number;
  tax_usd: number;
  gross_total_usd: number;
  wallet_credit_applied_usd: number;
  net_amount_due_usd: number;
  remaining_wallet_usd: number;
  lines: InvoiceLineItem[];
}

export const IngestEventSchema = z.object({
  transaction_id: z.string().min(4).max(128),
  customer_id: z.string().min(2).max(64).default('cust_acme'),
  metric_code: z.enum(['ai_tokens_1k', 'api_requests', 'storage_gb_peak', 'active_seats']),
  value: z.number().nonnegative().max(1_000_000_000).default(1),
  distinct_key: z.string().max(128).optional(),
  metadata: z.record(z.union([z.string(), z.number()])).optional(),
});

export const TopupWalletSchema = z.object({
  customer_id: z.string().min(2).max(64).default('cust_acme'),
  amount_usd: z.number().positive().max(100_000),
  note: z.string().max(160).optional(),
});

export const BILLABLE_METRICS: Record<string, BillableMetric> = {
  ai_tokens_1k: {
    code: 'ai_tokens_1k',
    name: 'AI Inference Tokens (per 1K)',
    aggregation: 'SUM',
    unitLabel: '1K tokens',
    unitPriceUsd: 0.015,
    includedUnits: 500,
  },
  api_requests: {
    code: 'api_requests',
    name: 'Edge API Invocations',
    aggregation: 'COUNT',
    unitLabel: 'requests',
    unitPriceUsd: 0.002,
    includedUnits: 100,
  },
  storage_gb_peak: {
    code: 'storage_gb_peak',
    name: 'Encrypted Object Storage (Peak GB)',
    aggregation: 'MAX',
    unitLabel: 'GB peak',
    unitPriceUsd: 0.25,
    includedUnits: 20,
  },
  active_seats: {
    code: 'active_seats',
    name: 'Unique Monthly Active Operators',
    aggregation: 'UNIQUE_COUNT',
    unitLabel: 'seats',
    unitPriceUsd: 12.0,
    includedUnits: 3,
  },
};

export class BillingEngine {
  private eventsByTx = new Map<string, UsageEvent>();
  private eventLog: UsageEvent[] = [];
  private wallets = new Map<string, WalletAccount>();
  private ledger: Array<{ id: string; customer_id: string; delta_usd: number; reason: string; at: string }> = [];

  constructor() {
    this.seedDemoData();
  }

  private seedDemoData() {
    const now = new Date().toISOString();
    this.wallets.set('cust_acme', {
      customer_id: 'cust_acme',
      organization: 'Acme Cloud Systems',
      balance_usd: 125.0,
      currency: 'USD',
      plan_code: 'enterprise-multi-cloud',
      base_fee_usd: 199.0,
      updated_at: now,
    });

    const initial: Array<Omit<UsageEvent, 'timestamp'>> = [
      { transaction_id: 'tx_seed_ai_001', customer_id: 'cust_acme', metric_code: 'ai_tokens_1k', value: 1850 },
      { transaction_id: 'tx_seed_api_002', customer_id: 'cust_acme', metric_code: 'api_requests', value: 1 },
      { transaction_id: 'tx_seed_api_003', customer_id: 'cust_acme', metric_code: 'api_requests', value: 1 },
      { transaction_id: 'tx_seed_sto_004', customer_id: 'cust_acme', metric_code: 'storage_gb_peak', value: 64 },
      { transaction_id: 'tx_seed_seat_005', customer_id: 'cust_acme', metric_code: 'active_seats', value: 1, distinct_key: 'usr_khalid' },
      { transaction_id: 'tx_seed_seat_006', customer_id: 'cust_acme', metric_code: 'active_seats', value: 1, distinct_key: 'usr_sarah' },
      { transaction_id: 'tx_seed_seat_007', customer_id: 'cust_acme', metric_code: 'active_seats', value: 1, distinct_key: 'usr_omar' },
      { transaction_id: 'tx_seed_seat_008', customer_id: 'cust_acme', metric_code: 'active_seats', value: 1, distinct_key: 'usr_li' },
      { transaction_id: 'tx_seed_seat_009', customer_id: 'cust_acme', metric_code: 'active_seats', value: 1, distinct_key: 'usr_anna' },
    ];
    for (const ev of initial) {
      this.ingestEvent(ev);
    }
  }

  ensureWallet(customerId: string): WalletAccount {
    const existing = this.wallets.get(customerId);
    if (existing) return existing;
    const created: WalletAccount = {
      customer_id: customerId,
      organization: customerId,
      balance_usd: 25.0,
      currency: 'USD',
      plan_code: 'scale-edge',
      base_fee_usd: 49.0,
      updated_at: new Date().toISOString(),
    };
    this.wallets.set(customerId, created);
    return created;
  }

  ingestEvent(input: Omit<UsageEvent, 'timestamp'>): { deduplicated: boolean; event: UsageEvent } {
    const existing = this.eventsByTx.get(input.transaction_id);
    if (existing) {
      return { deduplicated: true, event: existing };
    }
    this.ensureWallet(input.customer_id);
    const event: UsageEvent = {
      ...input,
      timestamp: new Date().toISOString(),
    };
    this.eventsByTx.set(event.transaction_id, event);
    this.eventLog.unshift(event);
    if (this.eventLog.length > 500) this.eventLog.pop();
    return { deduplicated: false, event };
  }

  topupWallet(customerId: string, amountUsd: number, reason = 'Prepaid wallet top-up'): WalletAccount {
    const wallet = this.ensureWallet(customerId);
    wallet.balance_usd = Number((wallet.balance_usd + amountUsd).toFixed(4));
    wallet.updated_at = new Date().toISOString();
    this.ledger.unshift({
      id: `ldg_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
      customer_id: customerId,
      delta_usd: amountUsd,
      reason,
      at: wallet.updated_at,
    });
    return wallet;
  }

  chargeMeteredCall(
    customerId: string,
    costUsd: number,
    reason: string,
  ): { ok: true; remaining_usd: number } | { ok: false; required_usd: number; current_usd: number } {
    const wallet = this.ensureWallet(customerId);
    if (wallet.balance_usd < costUsd) {
      return { ok: false, required_usd: costUsd, current_usd: wallet.balance_usd };
    }
    wallet.balance_usd = Number((wallet.balance_usd - costUsd).toFixed(4));
    wallet.updated_at = new Date().toISOString();
    this.ledger.unshift({
      id: `ldg_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
      customer_id: customerId,
      delta_usd: -costUsd,
      reason,
      at: wallet.updated_at,
    });
    return { ok: true, remaining_usd: wallet.balance_usd };
  }

  previewInvoice(customerId: string): InvoicePreview {
    const wallet = this.ensureWallet(customerId);
    const customerEvents = this.eventLog.filter((e) => e.customer_id === customerId);

    const lines: InvoiceLineItem[] = Object.values(BILLABLE_METRICS).map((metric) => {
      const matching = customerEvents.filter((e) => e.metric_code === metric.code);
      let totalUnits = 0;

      if (metric.aggregation === 'SUM') {
        totalUnits = matching.reduce((acc, e) => acc + e.value, 0);
      } else if (metric.aggregation === 'COUNT') {
        totalUnits = matching.length;
      } else if (metric.aggregation === 'MAX') {
        totalUnits = matching.reduce((max, e) => Math.max(max, e.value), 0);
      } else if (metric.aggregation === 'UNIQUE_COUNT') {
        const distinct = new Set(matching.map((e) => e.distinct_key ?? e.transaction_id));
        totalUnits = distinct.size;
      }

      const billableUnits = Math.max(0, totalUnits - metric.includedUnits);
      const subtotal = Number((billableUnits * metric.unitPriceUsd).toFixed(2));

      return {
        metric_code: metric.code,
        metric_name: metric.name,
        aggregation: metric.aggregation,
        total_units: Number(totalUnits.toFixed(2)),
        billable_units: Number(billableUnits.toFixed(2)),
        unit_price_usd: metric.unitPriceUsd,
        subtotal_usd: subtotal,
      };
    });

    const usageSubtotal = Number(lines.reduce((acc, l) => acc + l.subtotal_usd, 0).toFixed(2));
    const taxRate = 0.0;
    const taxUsd = Number(((wallet.base_fee_usd + usageSubtotal) * taxRate).toFixed(2));
    const grossTotal = Number((wallet.base_fee_usd + usageSubtotal + taxUsd).toFixed(2));
    const creditApplied = Number(Math.min(wallet.balance_usd, grossTotal).toFixed(2));
    const netDue = Number((grossTotal - creditApplied).toFixed(2));

    return {
      invoice_number: `KVX-${new Date().toISOString().slice(0, 7).replace('-', '')}-001`,
      customer_id: wallet.customer_id,
      organization: wallet.organization,
      plan_code: wallet.plan_code,
      generated_at: new Date().toISOString(),
      base_fee_usd: wallet.base_fee_usd,
      usage_subtotal_usd: usageSubtotal,
      tax_rate: taxRate,
      tax_usd: taxUsd,
      gross_total_usd: grossTotal,
      wallet_credit_applied_usd: creditApplied,
      net_amount_due_usd: netDue,
      remaining_wallet_usd: Number((wallet.balance_usd - creditApplied).toFixed(2)),
      lines,
    };
  }

  listRecentEvents(limit = 20): UsageEvent[] {
    return this.eventLog.slice(0, limit);
  }

  listLedger(limit = 15) {
    return this.ledger.slice(0, limit);
  }
}
