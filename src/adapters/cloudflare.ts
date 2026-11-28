import { createCloudApp } from '../app.js';

/**
 * Cloudflare Workers Web-Standards Entrypoint (`wrangler.jsonc`)
 */
const app = createCloudApp({ runtimeName: 'cloudflare-workers-edge' });

export default {
  fetch: app.fetch,
};
