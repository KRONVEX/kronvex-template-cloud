import { handle } from 'hono/vercel';
import { createCloudApp } from '../app.js';

/**
 * Vercel Edge / Fluid Compute Adapter (`vercel.json`)
 */
const app = createCloudApp({
  runtimeName: 'vercel-fluid-edge',
  webhookSecret: process.env.WEBHOOK_SECRET,
});

export const GET = handle(app);
export const POST = handle(app);
export const OPTIONS = handle(app);
