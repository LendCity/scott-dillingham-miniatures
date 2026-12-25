# Scott Dillingham Miniatures

Museum-exhibited handcrafted 1/12 scale miniature furniture by Scott Dillingham.

**Production:** Cloudflare Workers (`scott-dillingham-miniatures`)  
**Domain:** [https://scottdillinghamminiatures.com](https://scottdillinghamminiatures.com)  
**Sitemap:** [https://scottdillinghamminiatures.com/sitemap-index.xml](https://scottdillinghamminiatures.com/sitemap-index.xml)  
**GitHub:** [scott736/scott-dillingham-miniatures](https://github.com/scott736/scott-dillingham-miniatures)

This is the operational copy on Scott’s GitHub. Hosting is **Cloudflare Workers only** — not Vercel.

## Local

```bash
npm install
npm run dev
```

Open [http://localhost:4321](http://localhost:4321).

## Deploy

Push to `main` (GitHub Actions → `wrangler deploy`) or:

```bash
npm run deploy
```

Contact-form secret (Worker runtime, not the repo):

```bash
printf '%s' "$RESEND_API_KEY" | npx wrangler secret put RESEND_API_KEY
```

Optional: `RESEND_FROM_EMAIL` (defaults to `hello@scottdillinghamminiatures.com` in `src/consts.ts`).

Other env names (see `.env.example`; names and purpose only, never values):

- `RESEND_SEGMENT_ID`: Worker secret read by `src/pages/api/subscribe.ts`; the Resend segment that new-pieces list signups join.
- `RESEND_AUDIENCE_ID`: optional Worker secret read by `src/pages/api/subscribe.ts`; legacy Resend audience ID for the same list, used only when `RESEND_SEGMENT_ID` is unset.
- `PUBLIC_LIST_SIGNUP`: build-time switch (`true`) that shows the signup block in `src/components/sections/list-signup.astro` and enables `/api/subscribe/`.

Cloudflare Web Analytics injects its page-view beacon through the production zone setting. After a deployment, check that the homepage loads one beacon and that the dashboard still receives visits.

In Cloudflare Workers Observability logs, filter for `event = inquiry_accepted` and count distinct `receipt` values to measure accepted inquiries. Break down counts by `page`, `source`, `referrerPage`, `piece`, or `intent`. `source` is an allowlisted campaign source or the immediate referrer category. `referrerPage` is the canonical path for a recognized page on this site, including individual guides and gallery pieces. Native submissions may show `unknown` for source.

## DNS

Cloudflare zone `scottdillinghamminiatures.com` is **active**. Nameservers:

- `jason.ns.cloudflare.com`
- `laylah.ns.cloudflare.com`

Apex and `www` CNAME to this Worker (proxied). The `workers.dev` host is disabled (`workers_dev = false`); the custom domain is the only public host.

## SEO / AEO

| File | URL |
|---|---|
| Sitemap | https://scottdillinghamminiatures.com/sitemap-index.xml |
| Robots | https://scottdillinghamminiatures.com/robots.txt |
| LLMs index | https://scottdillinghamminiatures.com/llms.txt |
| LLMs full | https://scottdillinghamminiatures.com/llms-full.txt |
| FAQ JSON | https://scottdillinghamminiatures.com/llms-faq.json |
| AI policy | https://scottdillinghamminiatures.com/ai.txt |
| Well-known AI | https://scottdillinghamminiatures.com/.well-known/ai.txt |
| IndexNow key | https://scottdillinghamminiatures.com/sdm-indexnow-20260823-a7f4c91e.txt |

Deploy pings IndexNow so Bing can pick up new URLs quickly.

## Stack

- Astro 7 + React islands + Tailwind 4
- `@astrojs/cloudflare` on Cloudflare Workers
- Content collections for the blog
- Resend for `/api/contact`
