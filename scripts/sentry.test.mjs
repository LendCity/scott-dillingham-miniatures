import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';

import { isProductionSite, sentryOptions } from '../src/lib/sentry.ts';

const origin = 'https://scottdillinghamminiatures.com';

it('reports only on the two production origins with permission to reach Sentry', () => {
  assert.ok(isProductionSite(origin));
  assert.ok(isProductionSite('https://www.scottdillinghamminiatures.com'));
  for (const preview of [
    'http://localhost:4321',
    'https://preview.workers.dev',
    origin + '.example.org',
  ]) {
    assert.equal(isProductionSite(preview), false);
  }
  const { dsn } = sentryOptions('browser');
  const headers = readFileSync('public/_headers', 'utf8');
  const connect = headers.match(/connect-src ([^;]+)/)[1].split(' ');
  assert.ok(connect.includes(new URL(dsn).origin));
});

it('keeps the route and stack position without exposing form or request data', () => {
  const privateData = 'private-value';
  const options = sentryOptions('worker');
  assert.deepEqual(options.dataCollection.httpBodies, []);
  assert.equal(options.maxBreadcrumbs, 0);
  assert.equal(options.tracesSampleRate, undefined);
  const report = options.beforeSend({
    request: {
      url: origin + '/api/contact/?' + privateData,
      data: privateData,
    },
    user: { id: privateData },
    breadcrumbs: [{ message: privateData }],
    extra: { detail: privateData },
    exception: {
      values: [
        {
          type: 'TypeError',
          value: privateData,
          stacktrace: {
            frames: [
              {
                filename: origin + '/_astro/app.js?' + privateData,
                lineno: 12,
                vars: { privateData },
              },
              {
                filename: origin + '/private/' + privateData + '.js',
                lineno: 11,
              },
            ],
          },
        },
      ],
    },
  });
  assert.equal(report.tags.page, 'api/contact');
  assert.equal(report.tags.site, 'scott-dillingham-miniatures');
  assert.equal(report.tags.runtime, 'worker');
  const [frame] = report.exception.values[0].stacktrace.frames;
  assert.equal(frame.filename, '_astro/app.js');
  assert.equal(frame.lineno, 12);
  assert.ok(!JSON.stringify(report).includes(privateData));
});

it('does not record a visitor-supplied page path', (t) => {
  t.after(() => {
    delete globalThis.location;
  });
  globalThis.location = { pathname: '/private/path' };
  const event = sentryOptions('browser').beforeSend({
    message: 'private data',
  });
  assert.equal(event.tags.page, 'other');
  assert.equal(event.tags.runtime, 'browser');
  assert.ok(!JSON.stringify(event).includes('private'));
});
