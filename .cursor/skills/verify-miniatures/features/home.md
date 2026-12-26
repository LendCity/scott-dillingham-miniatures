# Home

Home is the landing page. A visitor reads the hero, opens an FAQ, and reaches the gallery or workshop from the page CTAs.

## Sub-features

- `home-load` shows the brand, hero heading, and primary CTA.
- `home-faq` expands a closed FAQ item.
- `home-gallery-cta` follows See what's available to the collection.
- `home-workshop-cta` follows Explore the Workshop to the workshop page.
- `home-theme` toggles `html.dark` from the theme button.

## How to get to it (user POV)

- Open `/`.
- Choose the logo `Scott Dillingham Miniatures`.
- Land on `/` from an external link.

## Driving it with verify-miniatures

Preconditions:

- Doctor reports the expected loopback URL.
- Viewport is 1280x800 unless a step says otherwise.

- **Open home.** Go to `/`. Run `vm browser goto /`. The heading text includes `Scott Dillingham Miniatures`. The document title includes `Scott Dillingham`.
- **HTTP view.** Fetch the document. Run `vm get / --assert-status 200 --assert-contains "See what's available" --out home/http-home.html`. Status is 200 and the saved body includes the hero heading and `See what's available` (raw HTML may be `See what&#39;s available`).
- **FAQ.** The first item `What scale are your miniature furniture pieces?` is already open. Choose a later summary, for example `Are these made from kits?`. Run `vm browser click --selector "details.faq-item:nth-of-type(2) summary" --wait "Absolutely not"`. The second details item is open and the answer starts with `Absolutely not`.
- **Gallery CTA.** Choose `See what's available`. Run `vm browser click --role link --name "See what's available" --wait "Hepplewhite Shield Back Style Chair"`. The URL is `/gallery/#available` (path `/gallery/`). The `h1` is `The Collection`. Section `Available now` (`#available`) is present. Home Highlights already print the eyebrow `The Collection` and the clock title, so those strings are not proof of leaving `/`.
- **Workshop CTA.** Return to `/`, then choose `Explore the Workshop`. Run `vm browser goto /` and `vm browser click --role link --name "Explore the Workshop" --wait "The Maker's Workshop"`. The heading is `The Maker's Workshop`.
- **Theme.** Choose `Toggle theme`. Run `vm browser click --role button --name "Toggle theme"` then `vm browser eval document.documentElement.classList.contains('dark')`. The boolean flips from the pre-click value.
- **Proof.** Capture home before the gallery click and the gallery after it. Run `vm browser screenshot --path home/01-home.png` on `/` and `vm browser screenshot --path home/02-gallery.png` after the CTA. Both snapshots include the brand or the page heading. `GET /gallery/` still contains `The Collection`.

## Gotchas

- Home Highlights use the eyebrow `The Collection` (`features.astro`). `GET /` contains that string. `vm get / --assert-contains "The Collection"` does not prove the gallery CTA. After the click, assert `/gallery/` or `Hepplewhite Shield Back Style Chair`.
- `Explore the Gallery` is the 404 / article-journey label, not a home CTA. Home proof is `See what's available`.
- `See the Workshop` does not exist. The in-page workshop CTA is `Explore the Workshop`.
- `Start a Commission` lives in the page footer CTA and goes to `/commissions/`, not the hero. Hero proof is `See what's available`.
- FAQ items are native `details`. The first item is open on load. Assert a later item when you prove expand.
- Theme uses a view transition. Assert `document.documentElement.classList.contains('dark')`, not the button SVG.
- Desktop nav is `lg:flex` (visible at ≥1024px). Do not look for `Open main menu` at 1280px.
- Bare `/gallery` (no trailing slash) is 404 on local `astro dev`.
