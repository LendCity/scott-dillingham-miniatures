---
name: verify-scott-dillingham-miniatures
description: Drive the Scott Dillingham Miniatures Astro site (scottdillinghamminiatures.com) the way a visitor does — home, gallery pieces, blog, workshop, contact, commissions, and visit. Use when proving local pages, navigation, or a gallery lightbox without deploying.
---

# Verify Scott Dillingham Miniatures

Museum-exhibited 1/12 scale miniature furniture site. Primary surface is the Astro marketing site. Production is Cloudflare Workers at https://scottdillinghamminiatures.com. This skill only drives a local `astro dev` instance you start.

Read [features/README.md](features/README.md) before a run. Drive one mapped feature end to end. Do not deploy, do not commit, and do not send a complete contact-form payload (that can hit Resend).

## Launch

Assigned bind: `127.0.0.1:4318`. The README's `http://localhost:4321` is the unassigned Astro default. Never use 4321 for this skill.

`scripts/launch.sh` requires Node `>=22.23.4` (Astro 7). It uses PATH `node` when that version is new enough, otherwise `$HOME/.local/node22/bin/node` (then `$HOME/.local/node24/bin/node`). An explicit `VERIFY_NODE` must meet the same minimum. Child `npm run dev` inherits that Node, not a Node 20 on PATH.

Two verification instances cannot share 4318. Astro 7 also refuses a second `astro dev` in this checkout on any port. Content is read from this checkout (no disposable data dir). If 4318 is already listening, or if another Astro dev is already running in this checkout, stop and report BLOCKED. Do not kill the occupant. Do not pass `--force`. Do not drive an instance you did not start.

Launch detects a busy 4318 with `lsof`, or `ss` when `lsof` is missing. Doctor uses the same fallback to resolve the listener PID.

```bash
export RUN_ID="${RUN_ID:-$(date +%Y%m%d-%H%M%S)}"
export REPO="${REPO:-$(git rev-parse --show-toplevel)}"
export VERIFY_BASE="http://127.0.0.1:4318"
export VERIFY_PID="/tmp/verify-scott-dillingham-miniatures-${RUN_ID}.pid"
export VERIFY_LOG="/tmp/verify-scott-dillingham-miniatures-${RUN_ID}.log"

cd "$REPO"
test -d node_modules || npm install
"$REPO/.cursor/skills/verify-scott-dillingham-miniatures/scripts/launch.sh"
```

`scripts/launch.sh` defaults `REPO` to the checkout that contains the script. It starts `npm run dev -- --host 127.0.0.1 --port 4318` (`astro dev`), writes `$VERIFY_PID`, and waits until `GET /` returns HTTP 200.

Ready signal: log contains `Local    http://127.0.0.1:4318/` and `curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:4318/` is `200`.

Astro 7 allows one `astro dev` per checkout. If any Astro process is already running in this checkout (including verify-miniatures on 4321), launch cannot bind a second one. Do not `astro dev --force`. Do not kill a process this run did not start. Report BLOCKED.

Documented start without the helper:

```bash
npm run dev -- --host 127.0.0.1 --port 4318
```

## Doctor

Read-only. Run this first whenever anything looks off.

```bash
export RUN_ID="<same as launch>"
"$REPO/.cursor/skills/verify-scott-dillingham-miniatures/scripts/doctor.sh"
```

Pass means:

- `$VERIFY_PID` exists and that PID (or a child of it) still owns TCP `127.0.0.1:4318` (listener PID via `lsof`, else `ss`)
- `GET /` is 200 and the HTML contains `Scott Dillingham Miniatures`, `data-speakable="title"`, and `See what's available` (raw HTML may encode the apostrophe as `&#39;`)
- `GET /gallery/` is 200 and the HTML contains `The Collection`, `Simon Willard Tall Case Clock Style`, and `id="tall-case-clock"`
- Listener command is `node` / `astro` from this checkout, not another project

This site uses `trailingSlash: 'always'`. Bare `/gallery` is 404 on local `astro dev`; doctor requests `/gallery/`.

Fail and stop if the port owner is not the PID tree you started.

## Drive

Harness: HTTP for prerendered HTML, Playwright when a click, search box, or gallery lightbox is required. Prefer link text, `aria-label`, `data-*`, element `id`, and route paths.

Base URL is always `http://127.0.0.1:4318`. Request marketing routes with a trailing slash (`/gallery/`). Bare `/gallery` is 404 on local `astro dev`. Desktop nav is `lg:flex` (hidden below that). Use a viewport at least 1024px wide so the `Gallery`, `Workshop`, `About`, `Blog`, and `Contact` links are in the header. Below `lg`, open the menu with the button that has `data-nav-toggle` and accessible name `Open main menu`.

Stable handles from this checkout:

| What | Handle |
|---|---|
| Skip link | link `Skip to content` → `#main-content` |
| Logo home | `img[alt="Scott Dillingham Miniatures"]` inside `a[href="/"]` |
| Desktop nav | `a[href="/gallery/"]` text `Gallery`, `/workshop/` `Workshop`, `/about/` `About`, `/blog/` `Blog`, `/contact/` `Contact` |
| Header CTA | link text `Commission a Piece` → `/commissions/` |
| Theme | `button[data-theme-toggle][aria-label="Toggle theme"]` |
| Mobile menu | `button[data-nav-toggle][aria-controls="mobile-nav"]` |
| Home H1 | `[data-speakable="title"]` text `Scott Dillingham Miniatures` |
| Home primary CTA | link `See what's available` → `/gallery/#available` |
| Home secondary CTA | link `Commission a piece` → `/commissions/` |
| Home visit link | speakable description link `KSB Miniatures Collection, Maysville, Kentucky` → `/visit/` |
| Home available count | speakable description link `{n} pieces available` → `/gallery/#available` |
| Home commissions line | speakable description link `Commissions are open` → `/commissions/` |
| Home highlights | heading `Gallery Highlights`; titles such as `Simon Willard Tall Case Clock Style` link to `/gallery/tall-case-clock/` |
| Home workshop CTA | link `Explore the Workshop` → `/workshop/` |
| Home FAQ | first `<details class="faq-item">` is open; question in `[data-speakable="faq-question"]` |
| Gallery H1 | `The Collection`; section H2s `Available now` (`#available`) and `Museum collection and commissions` |
| Piece card | `article#tall-case-clock` (also `#highboy-dresser`, `#four-poster-bed`, `#maloof-rocking-chair`, `#hepplewhite-shield-back-chair`, `#moser-continuous-arm-chair`, `#shaker-d-ring-table`); available cards render first under `Available now` |
| Piece page | `/gallery/<id>/` e.g. `/gallery/tall-case-clock/`; H1 is the piece title |
| Piece status | `Available` / `Commission only` / `Museum collection`. Available cards (`#highboy-dresser`, `#four-poster-bed`, `#shaker-d-ring-table`) also show `Price on request. Ask about deposit and lead time.` Available piece pages use `Price on request. Ask about the piece and insured shipping.` and primary CTA `Ask for price and shipping date`; museum piece pages add `Where to see this piece` → `/visit/` |
| Gallery card CTAs | available `Inquire` → `/contact/?subject=collection&piece=…`; museum `Commission a similar piece` → `/commissions/?piece=…`; commission-only `Commission` → `/commissions/?piece=…` |
| Piece lightbox | `button[data-gallery-open]` labeled `Quick view`; dialog `#gallery-lightbox`; title is `#gallery-lightbox-title` (`<p>`); close control has accessible name `Close`; `[data-gallery-price]` is unhidden only for available pieces |
| Blog index H1 | visible `h1` `Miniature Furniture Guides & Woodworking Journal` (document `<title>` shortens to Miniature Furniture Guides plus the brand suffix) |
| Blog search | `input[placeholder="Search articles..."]` (`[data-blog-search]`); empty copy `No articles found.`; restore by clearing the input, not the `All` chip |
| Article | `/blog/<slug>/` e.g. `/blog/complete-guide-1-12-scale-miniature-furniture/`; `h1[data-speakable="title"]` |
| Contact | `/contact/`; `h1` `Contact the studio` (document title `Contact the Studio`; that is not commissions proof); `Price on request. Ask about deposit and lead time.`; labels `Name`, `Email`, `Subject`, `Piece`, `Kind of piece`, `Project scope`, `Timing`, `Message`; idle submit text `Send Message` (in-flight becomes `Sending…`); footer `Start a Commission` is hidden here |
| Contact success | `/message-sent/`; `h1` `Message sent`; copy `Your note reached the studio.`; links `See the gallery` → `/gallery/` and `Commission a piece` → `/commissions/` |
| Commissions | `/commissions/`; `h1` `Custom 1:12 scale miniature furniture` (`data-speakable="title"`); form heading `Request a quote`; document title `1:12 Miniature Furniture Commissions`; hidden `subject=commission`; no Subject select; FAQ under `Commission Questions` (first `faq-item` open) |
| Visit | `/visit/`; `h1` `See the work in person`; `KSB Miniatures Collection`; `Shows` |
| Workshop | `/workshop/`; `h1` `The Maker's Workshop` (`data-speakable="title"`); process title `From Raw Hardwood to Finished Masterpiece`; process intro `[data-speakable="process-intro"]` |

Recipes: [features/home.md](features/home.md), [features/gallery.md](features/gallery.md), [features/blog.md](features/blog.md), [features/contact.md](features/contact.md), [features/commissions.md](features/commissions.md), [features/visit.md](features/visit.md), [features/workshop.md](features/workshop.md).

Do not POST a complete `/api/contact/` body. A filled form can send live email when `RESEND_API_KEY` is present. Validation-only POST (missing name/email/message) is the safe API check. Include `-H 'Origin: http://127.0.0.1:4318'` and post to `/api/contact/` (trailing slash). Without Origin the API returns 403, not 400. Native success is 303 to `/message-sent/`. There is no `?sent=1` success path. GET `/message-sent/` is the safe success-copy check. A JSON body over 16,384 bytes returns 413 `Request too large.` Production may 429; local `astro dev` has no rate-limit binding and allows the request.

## Evidence

Store proof under `.cursor/skills/verify-scott-dillingham-miniatures/evidence/<feature-id>/`. Cleanup must not delete this directory.

Standards:

- Exercise the real visitor path (nav click or in-page CTA), not an internal setter
- Capture the action and the resulting state (home HTML before, destination HTML after; for the lightbox, closed card then open dialog)
- Side effects: HTTP status and body strings. The contact API is the only mutation; do not complete it
- No mocks. Do not hit production `scottdillinghamminiatures.com` for proof

Minimum files for a content-page proof:

- `before.html` and `before.headers.txt` from the starting route
- `after.html` and `after.headers.txt` from the destination route
- `drive.log.txt` with the exact commands, statuses, and feature id

For a gallery piece lightbox, also save a screenshot or ARIA dump of the open dialog.

## Cleanup

Kill only the PID written at launch (and children of that PID). Never `pkill` / kill by process name.

```bash
export RUN_ID="<same as launch>"
.cursor/skills/verify-scott-dillingham-miniatures/scripts/cleanup.sh
```

After cleanup, confirm `evidence/<feature-id>/` still exists. Remove `/tmp/verify-scott-dillingham-miniatures-$RUN_ID.pid` and the matching `.log` only.

## Helpers

All scripts are executable. They read `RUN_ID` (and optional `REPO`, `VERIFY_BASE`, `VERIFY_NODE`).

```bash
# Start astro on 127.0.0.1:4318 and write the PID file
.cursor/skills/verify-scott-dillingham-miniatures/scripts/launch.sh

# Read-only health: PID tree, port, GET / and GET /gallery/
.cursor/skills/verify-scott-dillingham-miniatures/scripts/doctor.sh

# Kill the launch PID tree only
.cursor/skills/verify-scott-dillingham-miniatures/scripts/cleanup.sh
```

Keep the feature map honest with `/maintain-verification-skill` when routes or copy change.
