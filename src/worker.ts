import handler from '@astrojs/cloudflare/entrypoints/server';
import { captureMessage, withSentry } from '@sentry/cloudflare';

import { isProductionSite, sentryOptions } from './lib/sentry';

// withSentry instruments its argument in place. Keep the original for previews.
const monitored = withSentry(() => sentryOptions('worker'), {
  async fetch(...args: Parameters<typeof handler.fetch>) {
    const response = await handler.fetch(...args);
    // The form APIs return handled failures instead of throwing.
    if (response.status >= 500) captureMessage('Form request failed', 'error');
    return response;
  },
});

export default {
  fetch(...args: Parameters<typeof handler.fetch>) {
    return import.meta.env.PROD && isProductionSite(new URL(args[0].url).origin)
      ? monitored.fetch(...args)
      : handler.fetch(...args);
  },
};
