# Findings

Things the suite found in Neblina, or had to be designed around. The app is a separate repo; open defects are `test.fixme` with a reason, and fixed ones say so.

## 1. Build bakes `http://localhost:3000` into every absolute URL
`siteUrl` falls back to `http://localhost:3000` when `NEXT_PUBLIC_SITE_URL` is unset at build time. In the build used for these runs, canonical, hreflang, `sitemap.xml`, the `Sitemap:` line of `robots.txt` and the URL printed under the QR code all carry that origin. Fine for a local build, harmful if such a build were ever deployed. The local suite compares paths only (so it is green on any origin); `seo.spec.ts` has a check that runs when `BASE_URL` is set and fails if the deployed site still points at localhost.

## 2. "1 productos" / "1 items" (fixed)
The order bar used a single plural string (`{n} productos`, `{n} items`), so one dish read "1 productos". Two tests (es, en) in `cart.spec.ts` were parked as `test.fixme` until the app was fixed; it now has a singular and both run.

## 3. Phone layout: decorative category lettering fails axe contrast
On phone-width viewports each menu category shows large pale lettering (`.cat-art-m`, `aria-hidden`). axe reports colour-contrast 1.2:1 on it for `/menu/` and `/en/menu/`. It is purely decorative, which WCAG 1.4.3 exempts, so the suite excludes that selector; but the app's own axe run (desktop Chromium only) never sees it, and its quality page claims "no violations" for the menu. A scan with a mobile profile finds it.

## 4. Home page layout shifts while loading (WebKit, iPhone profile)
The home page is about 7,200 px tall on an iPhone 14 viewport and re-lays out while images and the scroll pin settle. A click on the footer language link right after `load` landed in the wrong place in WebKit in several early runs (the page scrolled to the bottom but did not navigate). Waiting for `networkidle` before clicking removed it (32 passes afterwards: 8 pages x 4 repeats). Not proven to be a user-facing bug, but a fast tap on a slow phone could behave the same way.

## 5. Taps on the menu repainted the food photos (fixed)
The nightly run was red most nights, nearly always on one test: the cart total for every dish, about 46 taps, in WebKit. Two causes added up. Each tap repainted the cut-out photos with their shadow filter (106 ms a tap in WebKit, 57 ms once the app gave the photos their own layer), and the first tap in each category waited about 1.5 s for its reveal animation. That test is about arithmetic, so it now runs with reduced motion; the other cart tests keep motion on.

## 6. Notes on the tooling (not app defects)
- axe sampling during the GSAP reveal reports false contrast failures. The suite scans with reduced motion, which the app honours.
- `page.clock.install()` + `runFor()` left the home status blank in WebKit. The live-update test pins the clock with `setFixedTime` and lets the page's own 15 s poll notice instead; it takes about 15 s per profile.
- Keyboard tests are skipped on touch profiles; the skip-link test, which relies on Tab reaching links, is also skipped on WebKit (Safari does not Tab to links by default).

## 7. Things checked that were fine
No console errors, failed requests or third-party requests on any of the 8 pages; every internal link and `#fragment` resolves; sitemap lists each page once with correct alternates; JSON-LD matches the content files; corrupt `localStorage` falls back to an empty cart; stale or sold-out IDs in a stored cart are ignored.
