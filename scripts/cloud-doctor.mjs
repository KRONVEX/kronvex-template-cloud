#!/usr/bin/env node
/**
 * KRONVEX Cloud Core — Zero-Dep 9-Cloud Readiness & InfraPulse Guardrail Checker
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const REQUIRED_PACKS = [
  { cloud: 'Google Cloud (GCP)', file: 'deploy/gcp/main.tf' },
  { cloud: 'Microsoft Azure', file: 'deploy/azure/main.tf' },
  { cloud: 'Amazon Web Services (AWS)', file: 'deploy/aws/main.tf' },
  { cloud: 'Oracle Cloud (OCI)', file: 'deploy/oracle-oci/main.tf' },
  { cloud: 'Contabo VPS', file: 'deploy/contabo/docker-compose.prod.yml' },
  { cloud: 'Firebase', file: 'deploy/firebase/firebase.json' },
  { cloud: 'Cloudflare Workers', file: 'wrangler.jsonc' },
  { cloud: 'Vercel Edge', file: 'vercel.json' },
  { cloud: 'Kubernetes', file: 'deploy/kubernetes/deployment.yaml' },
  { cloud: 'Docker Multi-Stage', file: 'Dockerfile' },
  { cloud: 'Zero-Downtime SQL', file: 'sql/001_init_billing_core.sql' },
  { cloud: 'Concurrent SQL Indexes', file: 'sql/002_indexes_concurrently.sql' },
];

const findings = [];

for (const pack of REQUIRED_PACKS) {
  const full = path.join(ROOT, pack.file);
  if (!fs.existsSync(full)) {
    findings.push(`MISSING: ${pack.cloud} (${pack.file})`);
  }
}

const dockerfile = fs.readFileSync(path.join(ROOT, 'Dockerfile'), 'utf8');
if (/:latest\b/.test(dockerfile)) findings.push('DOCKER: Unpinned :latest tag detected');
if (!/USER\s+node/.test(dockerfile)) findings.push('DOCKER: Non-root USER missing');
if (!/HEALTHCHECK/.test(dockerfile)) findings.push('DOCKER: HEALTHCHECK missing');

const sql1 = fs.readFileSync(path.join(ROOT, 'sql/001_init_billing_core.sql'), 'utf8');
const sql2 = fs.readFileSync(path.join(ROOT, 'sql/002_indexes_concurrently.sql'), 'utf8');
if (!/SET lock_timeout/i.test(sql1)) findings.push('SQL: Missing SET lock_timeout in 001');
if (!/CONCURRENTLY/i.test(sql2)) findings.push('SQL: Missing CONCURRENTLY in 002');

const k8s = fs.readFileSync(path.join(ROOT, 'deploy/kubernetes/deployment.yaml'), 'utf8');
if (!/runAsNonRoot:\s*true/.test(k8s)) findings.push('K8S: runAsNonRoot missing');
if (!/readOnlyRootFilesystem:\s*true/.test(k8s)) findings.push('K8S: readOnlyRootFilesystem missing');
if (!/readinessProbe:/.test(k8s) || !/livenessProbe:/.test(k8s)) findings.push('K8S: Health probes missing');

for (const tfRel of ['deploy/gcp/main.tf', 'deploy/azure/main.tf', 'deploy/aws/main.tf', 'deploy/oracle-oci/main.tf']) {
  const tf = fs.readFileSync(path.join(ROOT, tfRel), 'utf8');
  if (/publicly_accessible\s*=\s*true/.test(tf)) findings.push(`TF (${tfRel}): publicly_accessible = true`);
  if (/skip_final_snapshot\s*=\s*true/.test(tf)) findings.push(`TF (${tfRel}): skip_final_snapshot = true`);
}

if (findings.length > 0) {
  console.error('KRONVEX Cloud Doctor FAILED:\n' + findings.map((f) => '  ✗ ' + f).join('\n'));
  process.exit(1);
}

console.log(`✔ KRONVEX Cloud Doctor PASSED — All ${REQUIRED_PACKS.length} multi-cloud & SRE invariants verified cleanly.`);
