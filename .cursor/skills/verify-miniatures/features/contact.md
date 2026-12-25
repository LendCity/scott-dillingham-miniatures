# Contact

Contact is the general inquiry form. A visitor reaches `/contact/`, fills Name, Email, and Message, and sees either validation or the thank-you page after a real send.

## Sub-features

- `contact-open` shows `Contact the studio`, `Price on request. Ask about deposit and lead time.`, labels `Name`, `Email`, `Subject`, `Piece`, `Kind of piece`, `Project scope`, `Timing`, and `Message`, and the three required fields (`Name`, `Email`, `Message`).
- `contact-nav` reaches the form from header `Contact` (not from `Commission a Piece`).
- `contact-validate-empty` returns HTTP 400 when name, email, or message is missing.
- `contact-validate-email` returns HTTP 400 for a malformed email.
- `contact-sent` is out of scope. Do not POST a complete valid payload. GET `/message-sent/` is the safe success-copy check.

## How to get to it (user POV)

- Choose `Contact` in the header nav.
- Choose `Inquire` on an available gallery card (`/contact/?subject=collection&piece=…`). Museum cards use `Commission a similar piece` → `/commissions/?piece=…`, not this page.
- Open `/contact/`.
- Header `Commission a Piece`, home `Start a Commission`, and article `Commission a Piece` go to `/commissions/`, not this page.

## Driving it with verify-miniatures

Preconditions:

- Doctor reports the expected loopback URL.
- Do not POST a complete valid `{name,email,message}` body. `resendKeyPresent` only sees `process.env.RESEND_API_KEY`.
- Viewport is 1280x800 so header `Contact` is visible.

- **Open contact.** Go to `/contact/`. Run `vm browser goto /contact/`. The heading text includes `Contact the studio`. Copy includes `Price on request. Ask about deposit and lead time.`. Fields `Name`, `Email`, `Subject`, `Piece`, `Kind of piece`, `Project scope`, `Timing`, and `Message` exist. Subject options include `General Inquiry`, `Commission Request`, `Collection Question`, and `Collaboration`. The form section heading `Write to Me` is also present.
- **Header entry.** From `/`, choose `Contact`. Run `vm browser goto /` and `vm browser click --role link --name Contact --wait "Write to Me"`. The form is visible.
- **Empty POST.** Submit no fields to the same endpoint the form uses. Run `vm post /api/contact/ --json '{"name":"","email":"","message":""}' --assert-status 400 --assert-contains "required" --out contact/missing.json`. Status is 400. The helper sends `Origin` automatically; without Origin the API returns 403.
- **Bad email POST.** Run `vm post /api/contact/ --json '{"name":"Ada","email":"not-an-email","message":"Hello"}' --assert-status 400 --assert-contains "valid email" --out contact/bad-email.json`. Status is 400.
- **Empty UI submit.** On `/contact/`, choose `Send Message` with fields empty. Native `required` blocks the request. The URL stays `/contact/`. No `Message sent` line.
- **Proof.** Save the 400 bodies and a screenshot of the empty form. Run `vm browser screenshot --path contact/form.png`. Do not treat a 200 JSON `{success:true}` as proof. Do not fill a valid name, email, and message.

## Gotchas

- The idle submit control is a `button` whose name is `Send Message`. On submit the label becomes `Sending…` (unicode ellipsis U+2026), then restores. Do not assert ASCII `Sending...`.
- Native `required` on the inputs can block a browser submit before `/api/contact/` runs. The `post` helper is the reliable validation proof. The UI submit proves the form, not the 400 body.
- A GET to `/api/contact/` is HTTP 405. That is not a visitor path.
- `Start a Commission` sits in the commission band above the footer and goes to `/commissions/`. `cta.astro` hides it on `/blog/`, `/contact/`, `/commissions/`, `/message-sent/`, `/privacy-policy/`, `/terms-of-service/`, and `/image-license/`.
- Bare `/contact` and `/api/contact` (no trailing slash) are 404 on local `astro dev`.
- Never post a complete valid payload, locally or to production. `VERIFY_ALLOW_CONTACT_SEND` is not a helper flag.
- `/contact/` document `<title>` is `Contact the Studio | Scott Dillingham Miniatures`. Commissions proof is `/commissions/` with `h1` `Custom 1:12 scale miniature furniture`.
