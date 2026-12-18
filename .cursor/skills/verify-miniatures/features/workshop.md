# Workshop

Workshop is the maker page. A visitor reads how a piece is built and sees finished workshop photography.

## Sub-features

- `workshop-load` shows `The Maker's Workshop` and the supporting line `Where raw hardwood becomes miniature art`.
- `workshop-from-home` follows `Explore the Workshop` from home.
- `workshop-nav` follows `Workshop` in the header.
- `workshop-related` lists workshop guides under `Workshop Guides`.

## How to get to it (user POV)

- Choose `Workshop` in the header nav.
- Choose `Explore the Workshop` on home.
- Open `/workshop/`.
- Choose `Inside the Workshop` from a blog post CTA.

## Driving it with verify-miniatures

Preconditions:

- Doctor reports the expected loopback URL.

- **Open workshop.** Go to `/workshop/`. Run `vm browser goto /workshop/`. The heading is `The Maker's Workshop`.
- **HTTP view.** Run `vm get /workshop/ --assert-status 200 --assert-contains "The Maker's Workshop" --out workshop/http-workshop.html`. Status is 200. The document title and visible `h1` are both `The Maker's Workshop`. The body includes `From Raw Hardwood to Finished Masterpiece` and `Workshop Guides`.
- **Home entry.** From `/`, choose `Explore the Workshop`. Run `vm browser goto /` and `vm browser click --role link --name "Explore the Workshop" --wait "The Maker's Workshop"`. The heading matches.
- **Nav entry.** From `/`, choose `Workshop`. Run `vm browser click --role link --name Workshop --wait "The Maker's Workshop"`. Same heading.
- **Related guides.** Snapshot the page. Run `vm browser snapshot --path workshop/page.json`. A heading `Workshop Guides` is present, or a link such as `Miniature Woodworking for Beginners` points at `/blog/miniature-woodworking-for-beginners/`.
- **Proof.** Screenshot the hero. Run `vm browser screenshot --path workshop/hero.png`. The snapshot heading is `The Maker's Workshop`. Local `astro dev` serves hero images as `/_image/?href=…` asset URLs, not `/images/hero/hero-workshop.webp`.

## Gotchas

- Wait for `The Maker's Workshop`, not a fixed sleep.
- The document title is `The Maker's Workshop | Scott Dillingham Miniatures`. Assert the `h1` for visitor proof. Raw HTML may encode that string as `The Maker&#39;s Workshop`. `get --assert-contains "The Maker's Workshop"` still matches because the helper decodes entities. `How the Miniatures Are Made` is not the title.
- Process steps such as `Design & Research` ship in HTML and JSON-LD. Visible proof needs a screenshot or snapshot of on-screen text, not only the script tag.
- `Explore the Workshop` is an in-page home control. It is not in the header. `See the Workshop` does not exist.
- Bare `/workshop` (no trailing slash) is 404 on local `astro dev`.
