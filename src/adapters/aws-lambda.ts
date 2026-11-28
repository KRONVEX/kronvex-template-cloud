import { handle } from 'hono/aws-lambda';
import { createCloudApp } from '../app.js';

/**
 * AWS Lambda / API Gateway HTTP API v2 Adapter
 */
const app = createCloudApp({
  runtimeName: 'aws-lambda',
  webhookSecret: process.env.WEBHOOK_SECRET,
});

export const handler = handle(app);
