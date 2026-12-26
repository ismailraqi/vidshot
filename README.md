# VidShot

A static, English-language Astro website for VidShot on iPhone and iPad. It uses the supplied app icon, plain CSS, local Manrope fonts, and no browser JavaScript, backend, database, analytics, or third-party embeds.

## Run locally

Use Node.js 24 (`.nvmrc` and `package.json` pin the major version).

```sh
npm ci
npm run dev
```

```sh
npm run check
npm run test:config
npm run build
npm run verify
npx playwright install chromium
npm run test:browser
npm run preview
```

The build generates responsive AVIF and WebP screenshots, favicons, an Apple touch icon, a sharing card, `robots.txt`, and `sitemap.xml`. Original artwork stays in `Images/`; only optimized images used by the site are published in `dist/`.

## Content and configuration

- Home: `src/pages/index.astro`.
- Current browser/document features: `src/data/features.ts`.
- Three Markdown guides: `src/pages/guides/`.
- Configuration and finished sitemap routes: `src/config/site.ts`.
- Shared metadata, header, and footer: `src/layouts/Base.astro`.
- Styling: `src/styles/global.css`.

Copy `.env.example` to `.env` for local configuration. All values below are public settings, not secrets.

| Setting | Initial value | Purpose |
| --- | --- | --- |
| `SITE_URL` | Optional on Vercel | Production HTTPS origin override for canonicals, social metadata, and sitemap entries. Vercel defaults to its supplied stable production hostname. Required on other hosts. |
| `APP_STORE_URL` | Empty | Verified `https://apps.apple.com/…` listing. |
| `SUPPORT_EMAIL` | Empty | Verified support email, shown only when configured. |
| `LAUNCH_STATUS` | `coming-soon` | Change to `available` only when the verified App Store URL is set. |
| `GOOGLE_SITE_VERIFICATION` | Empty | Optional Search Console HTML verification token. |

An available app without an App Store URL fails the build. An empty contact setting never produces a fabricated address or broken mail link. When `SITE_URL` is blank, Vercel builds use `https://` plus `VERCEL_PROJECT_PRODUCTION_URL`, which points to the stable production hostname even in previews. See [Vercel’s system-variable documentation](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_project_production_url). Do not use `VERCEL_URL` or a deployment-specific preview hostname as the production origin.

If both production settings are missing, a production build fails with instructions to set `SITE_URL` or enable **Settings → Environment Variables → Enable access to System Environment Variables**. A manual `SITE_URL` is also useful to keep a preferred canonical domain if the project later gains additional domains.

## Indexing behavior

The home page, guide index, and three guides are complete. They are indexable only when `VERCEL_ENV=production` and a production origin is available through either setting. Other builds emit `noindex, follow`, disallow crawling in `robots.txt`, and have an empty sitemap. Previews with a production origin configured still use production canonicals.

Support and the 404 page emit `noindex, follow`. Privacy and terms contain the published policy text. Production and Preview use the owner-confirmed contact `cs.ismailrq@gmail.com` through `SUPPORT_EMAIL`; the provider name is VidShot. The production legal pages are indexable and enter the sitemap. Preview builds remain excluded throughout. The completed support page provides help and contact information; Vercel keeps its `X-Robots-Tag` exclusion. Unconfigured local builds retain contact-pending placeholders instead of inventing an address.

The app schema contains only confirmed fields and the six current feature groups. It omits unknown price, ratings, reviews, version, publisher, and minimum OS version. This is truthful Schema.org markup; it does **not** meet Google’s software-app rich-result requirements without confirmed price and review/rating information. See [Google’s software-app guidance](https://developers.google.com/search/docs/appearance/structured-data/software-app).

## Hosting status

The owner imported the repository as **`vidshot-ios`**. Its first build failed because `SITE_URL` was unset; the repaired configuration now falls back to Vercel’s supplied production hostname. The site is live at [vidshot-ios.vercel.app](https://vidshot-ios.vercel.app), and Git integration deploys changes to `main` automatically.

The connected team `ismailraqis-projects` was last checked on Hobby. The site promotes Premium features, so commercial hosting eligibility still needs an appropriate plan. [Vercel’s fair-use guidelines](https://vercel.com/docs/limits/fair-use-guidelines) restrict Hobby to non-commercial personal use. No paid plan has been purchased by the agent.

An earlier empty `vidshot` project shell was created under `ismailraqis-projects` while hosting was being checked. The imported project being repaired is **`vidshot-ios`**.

## Deployment configuration

The imported project is **`ismailraqis-projects/vidshot-ios`**, connected to `ismailraqi/vidshot` with `main` as the production branch. It uses framework **Astro**, build command **`npm run build`**, output **`dist`**, and Node **24.x**. Build settings are also in `vercel.json`.

Enable access to Vercel System Environment Variables so the production origin is supplied automatically. Optionally set `SITE_URL` for Preview and Production to override it with a preferred domain. Leave App Store and contact settings empty until verified, and keep `LAUNCH_STATUS=coming-soon` until the app is available.

Verify branch previews before merging: page rendering, images, internal links, the 404 response, production canonicals, `noindex` tags, disallowed preview crawling, and an empty preview sitemap. Use authenticated `vercel curl` for protected previews; preserve deployment protection. After a production deployment, verify its public pages, canonicals, robots policy, and sitemap. There are five sitemap entries while legal contact details are pending, or seven when privacy and terms are completed.

Vercel supplies `VERCEL_ENV`; do not manually override it in hosted Preview settings. Local production checks can set it explicitly using a **test-only** origin. Restore a local preview build afterward so a test origin is not accidentally published.

## Before the app launches

The privacy policy and terms follow the requested browser-policy structure with original wording for VidShot. Their operator and version are in `src/config/legal.ts`; contact links use `SUPPORT_EMAIL`. On October 13, 2026, the owner confirmed VidShot as the provider name and `cs.ismailrq@gmail.com` for public support and privacy requests. Production and Preview are configured with that address. Keep these disclosures aligned with the shipping app, its SDK configuration, and App Store privacy answers. No registered company, address, or jurisdiction was invented.

Adding an email enables indexing for privacy and terms and renders the completed support page. Support remains deliberately excluded from indexing; this does not prevent users or reviewers from accessing its public contact information.

Set the verified App Store URL and switch `LAUNCH_STATUS` to `available` together. Review guide instructions against the released app. Do not add compatibility claims, pricing, ratings, or OS requirements without verification.

After production is live, add a URL-prefix property for the actual origin in [Google Search Console](https://search.google.com/search-console). The owner must authenticate their Google account. Supply the HTML verification token through `GOOGLE_SITE_VERIFICATION`, redeploy, verify ownership, then submit `/sitemap.xml`. Monitor indexing and search performance. Rankings and rich results are not guaranteed.

## Verification artifacts

`npm run verify` checks every built page for unique metadata, semantic headings, local links, image attributes, canonicals, indexing rules, and truthful app schema. Eight Playwright tests cover phone/tablet/desktop layouts, the current feature cards and retirement of obsolete captures, FAQ interaction, guides, keyboard skip navigation, privacy and terms contents/contact links, the support placeholder, and the 404.

Playwright screenshots and Lighthouse reports are generated in the ignored `reports/` directory. See `docs/verification.md` for measured results and limitations.

## December 26 readiness corrections

The website now describes browsing, supported web playback, and document downloads. Existing local videos remain playable/editable; this release offers no website media saving or video imports. The legacy `save-supported-videos` guide URL is preserved for old links, with document instructions. Original screenshots remain in `Images/` for history but are no longer imported into published pages; corrected-build owner captures must replace them before any gallery returns. No synthetic app screenshots were introduced.

Privacy now identifies Google favicon hostname requests, shared-session request information, the private-tab exclusion, and manual feedback retention handling. The provider/contact and subscription identities remain unchanged. Production changes are deployed from `fix/app-store-readiness` through the existing Vercel project; `main` is not merged automatically. The plan is still Hobby as verified December 26; the owner must resolve commercial hosting eligibility separately.
