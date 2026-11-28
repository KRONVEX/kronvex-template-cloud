import { serve } from '@hono/node-server';
import { createCloudApp } from '../app.js';

const port = Number(process.env.PORT ?? 8787);
const runtimeName = process.env.CLOUD_RUNTIME ?? 'node-multi-cloud (GCP/Azure/AWS/OCI/Contabo/K8s)';
const app = createCloudApp({
  runtimeName,
  webhookSecret: process.env.WEBHOOK_SECRET,
});

const server = serve({ fetch: app.fetch, port }, (info) => {
  console.log(
    JSON.stringify({
      level: 'info',
      event: 'server_started',
      service: 'kronvex-cloud-core',
      runtime: runtimeName,
      url: `http://localhost:${info.port}`,
      openapi: `http://localhost:${info.port}/openapi.json`,
      postman: `http://localhost:${info.port}/postman-collection.json`,
    }),
  );
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    console.log(JSON.stringify({ level: 'info', event: 'graceful_shutdown', signal }));
    server.close(() => process.exit(0));
  });
}
