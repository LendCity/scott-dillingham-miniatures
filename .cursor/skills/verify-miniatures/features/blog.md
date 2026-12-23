# Blog

Blog is the workshop journal. A visitor lists guides, filters by search or tag, and opens a post.

## Sub-features

- `blog-list` shows `Miniature Furniture Guides & Woodworking Journal` and article cards.
- `blog-search-match` filters cards by title or description.
- `blog-search-empty` shows `No articles found.` for a nonsense query.
- `blog-search-clear` restores the full list by clearing the search box.
- `blog-open` opens `/blog/complete-guide-1-12-scale-miniature-furniture/`.

## How to get to it (user POV)

- Choose `Blog` in the header nav.
- Open `/blog/`.
- Follow a footer Learn link such as `Miniature Woodworking Guide`.
- Follow `Read Similar Story` from a gallery card.

## Driving it with verify-miniatures

Preconditions:

- Doctor reports the expected loopback URL.
- The list island has hydrated. Wait for the search placeholder `Search articles...`.

- **Open list.** Go to `/blog/`. Run `vm browser goto /blog/`. Visible `h1` text is `Miniature Furniture Guides & Woodworking Journal`. The document title is `Miniature Furniture Guides | Scott Dillingham Miniatures` (shortened layout title; do not require `& Woodworking Journal` in `<title>`).
- **HTTP view.** Run `vm get /blog/ --assert-status 200 --assert-contains "Miniature Furniture Guides" --out blog/http-list.html`. Status is 200. The body does not include `Start a Commission`.
- **Search match.** Type `1/12`. Run `vm browser fill --role searchbox --name "Search articles" --value "1/12"`. A card titled `The Complete Guide to 1/12 Scale Miniature Furniture` remains. Unrelated titles can disappear.
- **Search empty.** Replace the query with `volcano`. Run `vm browser fill --role searchbox --name "Search articles" --value "volcano"`. Text `No articles found.` appears, including the trailing period. There is no query interpolation in the empty copy.
- **Clear search.** Clear the input. Run `vm browser fill --role searchbox --name "Search articles" --value ""`. The field is empty and cards return. There is no `Clear search` or `Clear filters` button. The `All` chip only clears a tag filter.
- **Open post.** Choose the complete-guide card. Run `vm browser goto /blog/complete-guide-1-12-scale-miniature-furniture/`. The `h1` is `The Complete Guide to 1/12 Scale Miniature Furniture`.
- **Proof.** Screenshot the populated list and the empty search. Run `vm browser screenshot --path blog/list.png` on the unfiltered list and `vm browser screenshot --path blog/empty.png` on `volcano`. `GET /blog/complete-guide-1-12-scale-miniature-furniture/` returns 200 and the same `h1` text.

## Gotchas

- The search input has no `<label>`. Match placeholder `Search articles...` with `--role searchbox --name "Search articles"`.
- Filtering is client-only. `GET /blog/` still contains every title after a search. Cards toggle Tailwind `hidden`; `vm browser snapshot` headings still list them. Prove empty with a screenshot or `vm browser eval document.querySelector('[data-blog-empty]')?.classList.contains('hidden') === false` (and visible card count 0), not from snapshot headings or the HTTP body.
- The visible index `h1` is `Miniature Furniture Guides & Woodworking Journal`. The document `<title>` uses the shortened `Miniature Furniture Guides` layout title (with the brand suffix). Home still uses the section heading `From the Workshop Journal` for the blog preview; that string is not the blog index H1.
- `/blog/` hides the footer `Start a Commission` CTA on purpose. Absence is required, not a bug.
- Tags are unlabeled buttons with the tag string as the name, plus `All`.
- Bare `/blog` (no trailing slash) is 404 on local `astro dev`.
