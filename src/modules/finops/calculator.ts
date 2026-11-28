/**
 * 9-Cloud FinOps Cost Estimator & Deployment Blueprint Registry
 * Covers every target requested:
 *   1. Google Cloud (GCP)    2. Microsoft Azure     3. Amazon Web Services (AWS)
 *   4. Oracle Cloud (OCI)    5. Contabo (VPS)       6. Firebase
 *   7. Cloudflare Workers    8. Vercel              9. Kubernetes (Multi-Cloud)
 */
export interface CloudTargetSpec {
  id:
    | 'gcp'
    | 'azure'
    | 'aws'
    | 'oracle-oci'
    | 'contabo'
    | 'firebase'
    | 'cloudflare'
    | 'vercel'
    | 'kubernetes';
  name: string;
  shortName: string;
  category: 'Hyperscaler' | 'High-Value Compute' | 'Global Edge' | 'Portable Orchestrator';
  runtime: string;
  database: string;
  iacPath: string;
  highlight: string;
  deployCmd: string;
  estimateUsd: (input: FinOpsInput) => number;
}

export interface FinOpsInput {
  monthlyRequestsMillions: number; // e.g. 1 .. 100
  vcpu: number; // 1 .. 16
  ramGb: number; // 2 .. 64
  dbStorageGb: number; // 10 .. 500
}

export const CLOUD_TARGETS: CloudTargetSpec[] = [
  {
    id: 'oracle-oci',
    name: 'Oracle Cloud Infrastructure (OCI)',
    shortName: 'Oracle OCI',
    category: 'High-Value Compute',
    runtime: 'ARM Ampere A1 Flex (4 OCPU / 24GB Always Free)',
    database: 'OCI PostgreSQL / Self-Hosted NVMe',
    iacPath: 'deploy/oracle-oci/main.tf',
    highlight: 'Always-Free 4 ARM OCPU + 24 GB RAM + 10 TB egress/mo',
    deployCmd: 'terraform -chdir=deploy/oracle-oci apply',
    estimateUsd: ({ vcpu, ramGb, dbStorageGb }) => {
      const billableVcpu = Math.max(0, vcpu - 4);
      const billableRam = Math.max(0, ramGb - 24);
      const billableStorage = Math.max(0, dbStorageGb - 100);
      return Number((billableVcpu * 7.2 + billableRam * 1.1 + billableStorage * 0.04).toFixed(2));
    },
  },
  {
    id: 'contabo',
    name: 'Contabo NVMe VPS / Bare Metal',
    shortName: 'Contabo',
    category: 'High-Value Compute',
    runtime: 'Docker Compose + Caddy Auto-TLS + UFW/Fail2Ban',
    database: 'PostgreSQL 16 NVMe Local + S3 Backups',
    iacPath: 'deploy/contabo/docker-compose.prod.yml',
    highlight: 'Unbeatable RAM/NVMe per dollar — flat predictable invoice',
    deployCmd: 'scp -r deploy/contabo root@<vps>:/srv/app && ssh root@<vps> "bash /srv/app/setup-contabo.sh"',
    estimateUsd: ({ vcpu, ramGb, dbStorageGb }) => {
      if (vcpu <= 4 && ramGb <= 8 && dbStorageGb <= 100) return 6.95;
      if (vcpu <= 6 && ramGb <= 16 && dbStorageGb <= 200) return 11.95;
      if (vcpu <= 8 && ramGb <= 30 && dbStorageGb <= 400) return 19.95;
      return 34.95;
    },
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Workers + Hyperdrive',
    shortName: 'Cloudflare',
    category: 'Global Edge',
    runtime: 'V8 Isolates (300+ PoPs, 0ms cold start)',
    database: 'D1 / Hyperdrive PostgreSQL + R2',
    iacPath: 'wrangler.jsonc',
    highlight: 'Sub-10ms edge latency globally with $0 egress fees',
    deployCmd: 'npx wrangler deploy',
    estimateUsd: ({ monthlyRequestsMillions, dbStorageGb }) => {
      const base = 5;
      const reqs = Math.max(0, monthlyRequestsMillions - 10) * 0.3;
      const db = dbStorageGb * 0.15;
      return Number((base + reqs + db).toFixed(2));
    },
  },
  {
    id: 'gcp',
    name: 'Google Cloud Platform (GCP)',
    shortName: 'Google Cloud',
    category: 'Hyperscaler',
    runtime: 'Cloud Run v2 (Scale-to-Zero Containers)',
    database: 'Cloud SQL PostgreSQL 16 + Secret Manager',
    iacPath: 'deploy/gcp/main.tf',
    highlight: 'Native scale-to-zero containers, Cloud Armor & Workload Identity',
    deployCmd: 'terraform -chdir=deploy/gcp apply && gcloud builds submit --config deploy/gcp/cloudbuild.yaml',
    estimateUsd: ({ monthlyRequestsMillions, vcpu, ramGb, dbStorageGb }) => {
      const compute = vcpu * 18 + ramGb * 2.1 + monthlyRequestsMillions * 0.4;
      const db = 25 + dbStorageGb * 0.17;
      return Number((compute + db).toFixed(2));
    },
  },
  {
    id: 'firebase',
    name: 'Firebase (App Hosting + Functions v2)',
    shortName: 'Firebase',
    category: 'Global Edge',
    runtime: 'Cloud Functions v2 (Hono Adapter) + App Hosting',
    database: 'Cloud SQL Data Connect / Firestore + Firebase Auth',
    iacPath: 'deploy/firebase/firebase.json',
    highlight: 'Instant Google CDN rewrites, Blaze pay-as-you-go & Auth ecosystem',
    deployCmd: 'firebase deploy --config deploy/firebase/firebase.json',
    estimateUsd: ({ monthlyRequestsMillions, vcpu, dbStorageGb }) => {
      const inv = Math.max(0, monthlyRequestsMillions - 2) * 0.4 + vcpu * 14;
      const db = Math.max(0, dbStorageGb - 5) * 0.18;
      return Number((inv + db).toFixed(2));
    },
  },
  {
    id: 'aws',
    name: 'Amazon Web Services (AWS)',
    shortName: 'AWS',
    category: 'Hyperscaler',
    runtime: 'ECS Fargate + AWS Lambda Web Adapter',
    database: 'Encrypted RDS PostgreSQL 16 + Secrets Manager',
    iacPath: 'deploy/aws/main.tf',
    highlight: 'Enterprise VPC isolation, KMS encryption & global CloudFront',
    deployCmd: 'terraform -chdir=deploy/aws apply',
    estimateUsd: ({ monthlyRequestsMillions, vcpu, ramGb, dbStorageGb }) => {
      const compute = vcpu * 21.5 + ramGb * 2.4 + monthlyRequestsMillions * 0.35;
      const db = 32 + dbStorageGb * 0.2;
      return Number((compute + db).toFixed(2));
    },
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    shortName: 'Azure',
    category: 'Hyperscaler',
    runtime: 'Azure Container Apps (KEDA Autoscale)',
    database: 'Azure Flexible PostgreSQL + Key Vault',
    iacPath: 'deploy/azure/main.tf',
    highlight: 'Seamless Entra ID (Azure AD), Key Vault & private VNet',
    deployCmd: 'terraform -chdir=deploy/azure apply',
    estimateUsd: ({ monthlyRequestsMillions, vcpu, ramGb, dbStorageGb }) => {
      const compute = vcpu * 20.5 + ramGb * 2.3 + monthlyRequestsMillions * 0.38;
      const db = 30 + dbStorageGb * 0.19;
      return Number((compute + db).toFixed(2));
    },
  },
  {
    id: 'vercel',
    name: 'Vercel Edge & Fluid Compute',
    shortName: 'Vercel',
    category: 'Global Edge',
    runtime: 'Fluid Compute Functions (Hono Native)',
    database: 'Neon / Supabase Postgres Integration',
    iacPath: 'vercel.json',
    highlight: 'Instant Git PR preview environments & zero-config DX',
    deployCmd: 'vercel --prod',
    estimateUsd: ({ monthlyRequestsMillions, dbStorageGb }) => {
      const seat = 20;
      const usage = Math.max(0, monthlyRequestsMillions - 5) * 0.6 + dbStorageGb * 0.22;
      return Number((seat + usage).toFixed(2));
    },
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes (GKE / AKS / EKS / OKE / k3s)',
    shortName: 'Kubernetes',
    category: 'Portable Orchestrator',
    runtime: 'Hardened Non-Root Pods + HPA + PDB',
    database: 'CloudNativePG / Managed Private RDS',
    iacPath: 'deploy/kubernetes/deployment.yaml',
    highlight: '100% portable zero-lock-in manifests across any CNCF cluster',
    deployCmd: 'kubectl apply -f deploy/kubernetes/',
    estimateUsd: ({ vcpu, ramGb, dbStorageGb }) => {
      const nodes = vcpu * 16 + ramGb * 1.9;
      const storage = dbStorageGb * 0.12;
      return Number((nodes + storage).toFixed(2));
    },
  },
];

export function estimateAllClouds(input: FinOpsInput) {
  return CLOUD_TARGETS.map((c) => ({
    id: c.id,
    name: c.name,
    shortName: c.shortName,
    category: c.category,
    runtime: c.runtime,
    database: c.database,
    iacPath: c.iacPath,
    highlight: c.highlight,
    deployCmd: c.deployCmd,
    estimatedMonthlyUsd: c.estimateUsd(input),
  })).sort((a, b) => a.estimatedMonthlyUsd - b.estimatedMonthlyUsd);
}
