# Blog

Blog is the workshop journal. A visitor lists articles at `/blog/`, filters them in the browser, and reads a markdown post at `/blog/<slug>/`.

## Sub-features

- `blog-index` lists every `src/content/blog/*.{md,mdx}` card under `Miniature Furniture Guides & Woodworking Journal`. Each cover caption is `Illustration — not a photograph of this workshop.`
- `blog-search` filters titles and descriptions through `Search articles...`.
- `blog-tag` filters by a tag chip (for example `1/12 scale`).
- `blog-empty` shows `No articles found.` when no cards match.
- `blog-article` opens a post with speakable title, breadcrumb, and `Continue Your Journey`.

## How to get to it (user POV)

- Choose header `Blog` (`/blog/`).
- Choose footer Learn `All Articles` or a named article such as `Miniature Woodworking Guide` (`/blog/complete-guide-1-12-scale-miniature-furniture/`).
- Choose a card in the home section `From the Workshop Journal`.
- Choose `Read Similar Story` on a gallery card.
- Choose `Browse Articles` on the 404 page.

## Driving it with curl/Playwright

Preconditions:

- Doctor is green.
- A known post exists: slug `complete-guide-1-12-scale-miniature-furniture`, title `The Complete Guide to 1/12 Scale Miniature Furniture`.

- **Open index.** Run `curl -sS -D evidence/blog/before.headers.txt -o evidence/blog/before.html http://127.0.0.1:4318/blog/`. Status `200`. Body contains a visible `h1` `Miniature Furniture Guides & Woodworking Journal`, `placeholder="Search articles..."`, tag chip `1/12 scale`, and a link to `/blog/complete-guide-1-12-scale-miniature-furniture/`. The index must not contain `Start a Commission`.
- **Open article (user path).** Follow a card link. Run `curl -sS -D evidence/blog/after.headers.txt -o evidence/blog/after.html http://127.0.0.1:4318/blog/complete-guide-1-12-scale-miniature-furniture/`. Status `200`. Body contains `h1` / `data-speakable="title"` text `The Complete Guide to 1/12 Scale Miniature Furniture`, `What Does 1/12 Scale Actually Mean?`, breadcrumb nav `aria-label="Breadcrumb"` with `Home`, `Blog`, and the title, and `Continue Your Journey` links to `/gallery/`, `/workshop/`, and `/commissions/` (`Commission a Piece`).
- **Search (browser only).** On `/blog/`, fill `input[placeholder="Search articles..."]` (also `[data-blog-search]`) with `tall case`. The card `Miniature Tall Case Clocks: The Ultimate Challenge` remains. Fill `volcano`. Text `No articles found.` appears (no query interpolation). Clear the input. The full grid returns. The `All` chip (`button[data-blog-tag=""]`) only clears a tag filter; it does not clear the search box.
- **Proof.** `before.html` is the index. `after.html` is the article with the H1 and an in-body heading. Record feature id `blog`.

## Gotchas

- Search and tags are client state. `curl /blog/` always returns the full list. Empty-state proof needs a browser. Cards toggle Tailwind `hidden`, so an ARIA dump or heading list can still name every article; assert `[data-blog-empty]` is unhidden with text `No articles found.` (or a screenshot of that empty copy). There is no `Clear filters` or `aria-label="Clear search"` control. Restore a failed search by clearing the box, not by clicking `All`.
- Playwright `getByRole('button', { name: 'All' })` also matches tag chips `ball and claw feet` and `tall case clock`. Use `button[data-blog-tag=""]` or `{ name: 'All', exact: true }`.
- The visible index `h1` is `Miniature Furniture Guides & Woodworking Journal`. The document `<title>` is shortened to `Miniature Furniture Guides | Scott Dillingham Miniatures` (layout `title="Miniature Furniture Guides"`). Home still uses the section heading `From the Workshop Journal` for the blog preview; that string is not the blog index H1.
- Footer `Miniature Woodworking Guide` is the complete-guide article, not `/blog/` itself.
- Article dates use `toLocaleDateString('en-US')`. Do not assert a single date string from curl vs hydrated DOM.
- `/blog/` hides the bottom `Start a Commission` CTA (`cta.astro` `hiddenPaths`, which also includes `/contact/`, `/commissions/`, `/message-sent/`, `/privacy-policy/`, `/terms-of-service/`, and `/image-license/`). That CTA still exists on article pages and points at `/commissions/`.
- `Continue Your Journey` third card is `/commissions/`, not `/contact/`.
- Bare `/blog` (no trailing slash) is 404 on local `astro dev`.
