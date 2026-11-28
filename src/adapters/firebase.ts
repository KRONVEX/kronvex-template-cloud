import type { IncomingMessage, ServerResponse } from 'node:http';
import { getRequestListener } from '@hono/node-server';
import { createCloudApp } from '../app.js';

/**
 * Firebase Cloud Functions v2 (HTTPS) & Firebase App Hosting Bridge
 * Wire inside functions/index.ts with `onRequest({ region: 'europe-west1' }, firebaseHandler)`.
 */
const app = createCloudApp({
  runtimeName: 'firebase-functions-v2',
  webhookSecret: process.env.WEBHOOK_SECRET,
});

const listener = getRequestListener(app.fetch);

export function firebaseHandler(req: IncomingMessage, res: ServerResponse): void {
  void listener(req, res);
}
