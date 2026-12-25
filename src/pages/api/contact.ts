import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { Resend } from 'resend';

import { CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL, GALLERY_ITEMS, piecePath, SITE_URL } from '@/consts';
import { inquiryReferrerPage, inquirySource } from '@/lib/inquiry-attribution';
import { withinRateLimit } from '@/lib/rate-limit';

export const prerender = false;

const MAX_NAME = 200;
const MAX_EMAIL = 254;
const MAX_SUBJECT = 200;
const MAX_MESSAGE = 5000;
const MAX_SHORT = 200;
const MAX_BODY_BYTES = 16_384;
const SEND_ERROR = 'The message could not be sent. Please try again.';
const GALLERY_PATHS = GALLERY_ITEMS.map((item) => piecePath(item.id));

const SUBJECT_LABELS: Record<string, string> = {
  general: 'General Inquiry',
  commission: 'Commission Request',
  collection: 'Collection Question',
  collaboration: 'Collaboration',
};

const PROJECT_SCOPE_LABELS: Record<string, string> = {
  discuss: 'Prefer to discuss',
  smaller: 'A smaller piece',
  'chair-table-bed': 'A chair, table, or bed',
  'case-piece': 'A case piece or clock',
};

const TIMELINE_LABELS: Record<string, string> = {
  flexible: 'No fixed date',
  'six-months': 'Hoping within six months',
  'this-year': 'Hoping this year',
  ready: 'Whenever it is ready',
};

const RETRY_FIELDS = [
  'name',
  'email',
  'subject',
  'message',
  'piece',
  'pieceType',
  'budget',
  'timeline',
  'formPage',
  'referralSource',
  'referrerPage',
  'submissionId',
];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function sha256(value: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function inquiryPage(value: unknown): 'contact' | 'commissions' | 'unknown' {
  return value === 'contact' || value === 'commissions' ? value : 'unknown';
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function workerSecret(name: 'RESEND_API_KEY' | 'RESEND_FROM_EMAIL'): string | undefined {
  const fromWorker = (env as unknown as Record<string, string | undefined>)[name];
  if (fromWorker) return fromWorker;
  const fromProcess =
    typeof process !== 'undefined' ? process.env[name] : undefined;
  return fromProcess || import.meta.env[name];
}

function isNativeFormPost(request: Request): boolean {
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  return (
    contentType.includes('application/x-www-form-urlencoded') ||
    contentType.includes('multipart/form-data')
  );
}

function isJsonPost(request: Request): boolean {
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  return contentType.includes('application/json');
}

function originAllowed(request: Request): boolean {
  const originHeader = request.headers.get('origin');
  const refererHeader = request.headers.get('referer');
  const candidate = originHeader || refererHeader;
  if (!candidate) return false;

  try {
    const url = new URL(candidate);
    const site = new URL(SITE_URL);
    const host = url.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return import.meta.env.DEV === true;
    }
    return url.origin === site.origin;
  } catch {
    return false;
  }
}

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

function htmlError(message: string, status: number, retry?: Record<string, unknown>) {
  const page = inquiryPage(retry?.formPage) === 'commissions' ? '/commissions/' : '/contact/';
  const retryForm = retry
    ? `<p>You can retry with the same details. Use your browser’s Back button to edit them.</p>
       <form method="post" action="/api/contact/">
         ${RETRY_FIELDS.map((field) => {
           const value = escapeHtml(String(retry[field] ?? ''));
           return `<input type="hidden" name="${field}" value="${value}">`;
         }).join('\n')}
         <button type="submit">Retry sending</button>
       </form>`
    : '';
  return new Response(
    `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Message pending</title>
  </head>
  <body>
    <main>
      <h1>Message pending</h1>
      <p>${escapeHtml(message)}</p>
      ${retryForm}
      <p><a href="${page}">Return to the inquiry page</a></p>
    </main>
  </body>
</html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex',
      },
    },
  );
}

function respondError(
  request: Request,
  message: string,
  status: number,
  retry?: Record<string, unknown>,
) {
  if (isNativeFormPost(request)) return htmlError(message, status, retry);
  return jsonResponse({ error: message }, status);
}

function respondSuccess(request: Request) {
  if (isNativeFormPost(request)) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/message-sent/', 'Cache-Control': 'no-store' },
    });
  }
  return jsonResponse({ success: true }, 200);
}

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ error: 'Method not allowed.' }), {
    status: 405,
    headers: { Allow: 'POST', 'Content-Type': 'application/json' },
  });

class BodyTooLargeError extends Error {}

/** Reads the body as text and enforces the cap on the actual bytes, so a
 * missing or false Content-Length cannot bypass it. */
async function readBody(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
    throw new BodyTooLargeError();
  }
  if (isJsonPost(request)) {
    const json: unknown = JSON.parse(text);
    return json && typeof json === 'object' && !Array.isArray(json)
      ? (json as Record<string, unknown>)
      : {};
  }
  const form = await new Response(text, {
    headers: { 'content-type': request.headers.get('content-type') || '' },
  }).formData();
  return Object.fromEntries(form.entries());
}

export const POST: APIRoute = async ({ request }) => {
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (contentLength > MAX_BODY_BYTES) {
    return respondError(request, 'Request too large.', 413);
  }

  if (!originAllowed(request)) {
    return respondError(request, 'Forbidden.', 403);
  }

  if (!(await withinRateLimit(request, 'CONTACT_LIMITER'))) {
    return respondError(request, 'Too many requests. Please wait a minute and try again.', 429);
  }

  let body: Record<string, unknown>;
  try {
    body = await readBody(request);
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      return respondError(request, 'Request too large.', 413);
    }
    return respondError(request, 'Invalid request body.', 400);
  }

  const honeypot = String(body.company ?? body.website ?? '').trim();
  if (honeypot) {
    return respondSuccess(request);
  }

  const name = String(body?.name ?? '').trim();
  const email = String(body?.email ?? '').trim();
  const subject = String(body?.subject ?? '').trim();
  const message = String(body?.message ?? '').replace(/\r\n?/g, '\n').trim();
  const pieceRaw = String(body?.piece ?? '').trim();
  const pieceType = String(body?.pieceType ?? '').trim();
  const scopeKey = String(body?.budget ?? '').trim();
  const timelineKey = String(body?.timeline ?? '').trim();
  const pieceKey = pieceRaw.toLowerCase();
  const knownPiece = GALLERY_ITEMS.find(
    (item) => item.id === pieceKey || item.title.toLowerCase() === pieceKey,
  );
  const piece = knownPiece?.title || pieceRaw;
  const scope = Object.hasOwn(PROJECT_SCOPE_LABELS, scopeKey) ? PROJECT_SCOPE_LABELS[scopeKey] : '';
  const timeline = Object.hasOwn(TIMELINE_LABELS, timelineKey) ? TIMELINE_LABELS[timelineKey] : '';

  if (
    name.length > MAX_NAME ||
    email.length > MAX_EMAIL ||
    subject.length > MAX_SUBJECT ||
    message.length > MAX_MESSAGE ||
    piece.length > MAX_SHORT ||
    pieceType.length > MAX_SHORT
  ) {
    return respondError(request, 'One or more fields are too long.', 400);
  }

  if (!name || !email || !message) {
    return respondError(request, 'Name, email, and message are required.', 400);
  }

  if (!EMAIL_RE.test(email)) {
    return respondError(request, 'A valid email is required.', 400);
  }

  const intent = Object.hasOwn(SUBJECT_LABELS, subject) ? subject : 'unspecified';
  const subjectLabel = SUBJECT_LABELS[intent] ?? (subject || 'None selected');
  const subjectLine = subject
    ? `[Website] ${subjectLabel} from ${name}`
    : `[Website] Message from ${name}`;

  let receipt: string;
  try {
    const apiKey = workerSecret('RESEND_API_KEY');
    if (!apiKey) {
      console.error('Contact form missing RESEND_API_KEY');
      return respondError(request, SEND_ERROR, 500, body);
    }

    const from = workerSecret('RESEND_FROM_EMAIL') || CONTACT_FROM_EMAIL;
    const resend = new Resend(apiKey);

    const detail = [
      piece ? `<p><strong>Piece:</strong> ${escapeHtml(piece)}</p>` : '',
      pieceType ? `<p><strong>Kind of piece:</strong> ${escapeHtml(pieceType)}</p>` : '',
      scope ? `<p><strong>Project scope:</strong> ${escapeHtml(scope)}</p>` : '',
      timeline ? `<p><strong>Timing:</strong> ${escapeHtml(timeline)}</p>` : '',
    ].join('');

    const emailPayload = {
      from,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: subjectLine,
      html: `
        <h2>New message from your website</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subjectLabel)}</p>
        ${detail}
        <hr />
        <p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>
      `,
    };
    const browserId = String(body.submissionId ?? '');
    // Retrying the same send reuses the key, including for a native POST.
    // Edits create a new key. Raw form values and this key stay out of logs.
    const payloadHash = await sha256(JSON.stringify(emailPayload));
    const idempotencyKey = `inquiry/${UUID.test(browserId) ? browserId : 'native'}/${payloadHash}`;
    const { data, error } = await resend.emails.send(emailPayload, { idempotencyKey });

    if (error || !data?.id) {
      console.error('Contact provider rejected the send:', error?.statusCode ?? 'no receipt');
      const message =
        error?.name === 'concurrent_idempotent_requests'
          ? 'This message is still being sent. Wait a moment, then retry.'
          : SEND_ERROR;
      return respondError(request, message, 500, body);
    }
    receipt = data.id;
  } catch {
    console.error('Contact provider request failed.');
    return respondError(request, SEND_ERROR, 500, body);
  }

  try {
    console.info({
      event: 'inquiry_accepted',
      receipt: await sha256(`inquiry-accepted:${receipt}`),
      page: inquiryPage(body.formPage),
      source: inquirySource(body.referralSource),
      referrerPage: inquiryReferrerPage(body.referrerPage, GALLERY_PATHS),
      piece: knownPiece?.id ?? 'unspecified',
      intent,
    });
  } catch {
    console.error('Could not record the accepted inquiry event.');
  }

  return respondSuccess(request);
};
