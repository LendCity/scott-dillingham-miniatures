import type { ErrorEvent } from '@sentry/browser';

declare const __SENTRY_RELEASE_SHA__: string;
const site = 'scott-dillingham-miniatures';

export function isProductionSite(origin: string) {
  return (
    origin === 'https://scottdillinghamminiatures.com' ||
    origin === 'https://www.scottdillinghamminiatures.com'
  );
}

// Only known route names may leave this site. A 404 path can contain arbitrary text.
function pageGroup(pathname: string) {
  return (
    pathname.match(
      /^\/(api\/(?:contact|subscribe)|contact|commissions|gallery|blog|about|visit|workshop|message-sent)(?:\/|$)/,
    )?.[1] || (pathname === '/' ? 'home' : 'other')
  );
}

export function sentryOptions(runtime: 'browser' | 'worker') {
  return {
    // Public project ingestion key shared by the monitored sites.
    dsn: 'https://ea9b68638662c118256d039557c562b8@o4510805466939392.ingest.us.sentry.io/4510805477490688',
    environment: 'production',
    release:
      typeof __SENTRY_RELEASE_SHA__ !== 'undefined' && __SENTRY_RELEASE_SHA__
        ? `${site}@${__SENTRY_RELEASE_SHA__}`
        : undefined,
    maxBreadcrumbs: 0,
    sendClientReports: false,
    dataCollection: {
      stackFrameVariables: false,
      frameContextLines: 0,
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    beforeSend(event: ErrorEvent): ErrorEvent {
      // Build the report from safe fields. Error text can include form values,
      // and both stack URLs and page URLs can contain private query strings.
      const page = pageGroup(
        runtime === 'browser'
          ? location.pathname
          : new URL(
              event.request?.url || '/',
              'https://scottdillinghamminiatures.com',
            ).pathname,
      );
      const values = event.exception?.values?.map(({ type, stacktrace }) => ({
        type:
          type &&
          /^(?:Type|Syntax|Range|Reference|URI|Eval|Aggregate|Network|Abort|Security|Timeout|NotAllowed)Error$/.test(
            type,
          )
            ? type
            : 'Error',
        value: `Miniatures ${runtime} error on ${page}`,
        stacktrace: {
          frames: stacktrace?.frames?.map(
            ({ filename, lineno, colno, in_app }) => ({
              filename:
                filename
                  ?.split(/[?#]/)[0]
                  ?.match(
                    /(?:^|\/)((?:entry\.mjs)|(?:_astro|chunks)\/[\w.-]+\.m?js)$/,
                  )?.[1] || runtime,
              lineno,
              colno,
              in_app,
            }),
          ),
        },
      }));
      return {
        type: undefined,
        event_id: event.event_id,
        timestamp: event.timestamp,
        platform: event.platform,
        release: event.release,
        environment: 'production',
        level: 'error',
        tags: { site, runtime, page },
        fingerprint: [site, runtime, page, '{{ default }}'],
        ...(values?.length
          ? { exception: { values } }
          : {
              message: `Miniatures ${page} request failed`,
            }),
      };
    },
  };
}
