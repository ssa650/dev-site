# Technical SEO for sharvini.dev

Audited December 7, 2026. The preferred public origin is `https://www.sharvini.dev`. Changes were tested locally against the previous production build. The live audit describes the deployment that was public before this work.

## Initial audit

Reviewed all nine public page routes, the App Router layouts and error/loading states, components and client effects, asset inventory, build and hosting configuration, and existing tests. Compared Firecrawl's homepage extraction with direct HTTP responses for each route, crawler endpoints, redirects, and linked destinations.

| Priority | Finding | Outcome |
| --- | --- | --- |
| High | The homepage sent the name and planet labels in HTML. Its eight planet controls were clickable divs with router calls, so the homepage exposed zero internal navigation links to a crawler. | The same planets now render anchors in the initial HTML and work with the keyboard. |
| High | All nine pages shared a generic title and description. They had no canonical, Open Graph, X card, or structured data. | Each route has its own metadata. The homepage and About page publish a connected identity graph. |
| High | Both crawler endpoints returned HTTP 404. Public pages returned 200 with no observed index blocks, and an unknown path returned a genuine 404. | Framework-native robots and sitemap routes are available. The eight content routes are listed. The thank-you screen stays reachable and crawlable with `noindex, follow`. |
| Medium | Vercel upgraded HTTP to HTTPS with 308. HTTPS apex redirected to www with 307, giving HTTP apex two hops. The slash variant of a subpage redirected with 308. Tracking parameters returned duplicate 200 HTML without a canonical. | Canonicals use HTTPS, www and clean paths. Next.js retains its permanent trailing-slash normalization. Changing the apex redirect to permanent remains a Vercel setting. |
| Medium | Text routes already sent their headings and prose in the first HTML response, but React hydrated page-sized components just to set document scrolling. The solar system rendered a React update on every animation frame. | Text routes are server components and use CSS for the same scrolling behavior. The solar system updates its link positions directly each frame. |
| Medium | Nine preloaded decorations and the background account for about 13.18 MB of existing asset files. Production returned a Git LFS pointer for `starfield.jpg` and an empty response for the unreferenced `starfield-original.jpg`. | Asset files, URLs, preload behavior, typography and image configuration were preserved. Restore the real LFS object through the hosting workflow below. |
| Low | Subpages lacked a main landmark. Decorative planet images repeated their adjacent labels for assistive technology. | Subpages have main landmarks, the orbit has a navigation landmark, and the link labels provide the accessible names. The existing headings are intact. |

The repository uses Next.js 15.5 App Router, React 19, TypeScript, Tailwind CSS 4, npm, and Vercel hosting and analytics. The production build prerenders all page routes. The browser still hydrates the components that drive motion and interaction. The thank-you page's delayed message, audio and confetti remain client-side. The repo has no private route or active visitor collection endpoint. No existing robots rule was in place. Vercel served live HTML with revalidation and a cache hit in sampled headers. Next.js continues to manage hashed framework assets and font caching.

The Vloom, GitHub, Devpost, and two project links returned 200. GitHub and Devpost link back to this website. Vloom's public company listing on LinkedIn links to the exact supplied LinkedIn profile. Direct access to that profile returned LinkedIn's automated-access response, so the profile contents could not be inspected. The existing Instagram link is corroborated by GitHub and was preserved. [GitHub profile](https://github.com/ssa650) · [Devpost profile](https://devpost.com/shayansharvini) · [Vloom on LinkedIn](https://www.linkedin.com/company/vloom-inc)

## Implemented changes and files

| Files | Reason |
| --- | --- |
| `src/lib/seo.ts` | One manifest for titles, descriptions, indexing decisions, and canonical paths. Builds matching Open Graph and X metadata. The homepage uses the full name, software developer identity, and Vloom co-founder role. |
| `src/app/layout.tsx`, `src/app/page.tsx` | Replace hand-built shared head tags with Next.js metadata, declare Canadian English, put site-wide identity on the homepage, and support optional verification tags. Keep Inter and Vercel Analytics. |
| `src/app/{about-me,early-life,goals-after-vloom,hobbies,my-education,my-projects,vloom}/page.tsx` | Add metadata that describes the actual content at each existing URL. Prerender the prose and keep headings, back links, classes, and text. About Me includes its profile graph. |
| `src/app/heart/{page,HeartExperience}.tsx` | Give the thank-you view its own metadata and keep its delayed message, pulse, audio, and confetti in the existing interactive experience. |
| `src/lib/structured-data.ts`, `src/components/JsonLd.tsx` | Publish server-rendered Schema.org JSON-LD, with safe serialization and stable entity identifiers. |
| `src/app/robots.ts`, `src/app/sitemap.ts` | Give crawlers the canonical sitemap and access to public pages and rendering resources. Build the sitemap from the shared manifest. |
| `src/components/SolarSystem.tsx` | Use real links and focus indicators with the same visual labels, routes, hover treatment, and orbital geometry. Avoid eight automatic route prefetches and per-frame React renders. Preserve orbit positions across navigation. |
| `src/components/{Logo,StarFieldBackground}.tsx`, `src/styles/globals.css` | Drop needless client boundaries and use CSS to retain document scrolling on content pages. |
| `eslint.config.mjs`, `package.json`, `package-lock.json` | Configure ESLint with Next.js Core Web Vitals and TypeScript rules. The previous lint script prompted for setup. Runtime dependency versions stayed the same. |

The sitemap contains `/`, `/about-me`, `/early-life`, `/goals-after-vloom`, `/hobbies`, `/my-education`, `/my-projects`, and `/vloom`. Next.js serializes the root canonical and Open Graph URL as `https://www.sharvini.dev`. Browsers request the same root path as `https://www.sharvini.dev/`. Keep clean canonical URLs when linking internally and in external profiles. The sitemap omits build-time timestamps because they do not represent content updates. [Google canonicalization guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

## Structured data and AI search

- The homepage contains `WebSite` at `/#website` for the site name, `WebPage` at `/#webpage`, and a minimal `Person` at `/#person`. All IDs use the preferred origin.
- `/about-me#webpage` is the `ProfilePage`. Its `mainEntity` expands that same Person with the given and family names, professional roles, Vancouver, evidence-backed topics, and links to personal profiles.
- `worksFor` ties the Person to Vloom, and Vloom’s `founder` relationship points back to the Person. SFU is represented as a `CollegeOrUniversity` via `affiliation`. The education relationship is consistent with student status.
- `sameAs` contains GitHub, LinkedIn, X, Devpost, Crunchbase and Shayan’s Vloom team page. The homepage navigation and identity markup share profile URLs from `src/lib/profiles.ts`. Organization URLs belong to their own entities. The graph omits imagery, personal dates, and unverified credentials. Add interests such as AI agents when an approved page describes that work.
- The crawlable HTML, site name, stable entity IDs, and references to the portfolio's visible professional facts support discovery across search services. The crawler policy permits Googlebot, Bingbot and OAI-SearchBot. An `llms.txt` would add another copy to maintain, and Google explicitly says its search systems do not use it. Leave that experimental convention out. [Google site names](https://developers.google.com/search/docs/appearance/site-names) · [ProfilePage requirements](https://developers.google.com/search/docs/appearance/structured-data/profile-page) · [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) · [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots)

## Validation and before-and-after measurements

Used separate local production builds from the working tree and its starting commit with the same images. Lighthouse 13.7 emulated mobile performance. The table shows the median of three cold runs per build on localhost. Build bundle sizes are the values reported by Next.js.

| Measurement | Before | After |
| --- | ---: | ---: |
| Initial HTML planet links | 0 | 8 |
| Homepage route JavaScript | 8.46 kB | 7.43 kB |
| Homepage total first-load JavaScript | 111 kB | 113 kB |
| About page route JavaScript | 1.28 kB | 179 B |
| About page total first-load JavaScript | 107 kB | 106 kB |
| Homepage Lighthouse LCP | 758 ms | 756 ms |
| Homepage Lighthouse TBT | 4.0 ms | 2.5 ms |
| Homepage Lighthouse CLS | 0.051 | 0.051 |
| Homepage Lighthouse main-thread work | 1,231 ms | 873 ms |
| Homepage cold transferred bytes | 13.36 MB | 13.36 MB |

The LCP and TBT medians varied by only a few milliseconds. One baseline TBT run was a 685 ms outlier. The homepage total first-load JS rose by 2 kB even as per-route JS and measured main-thread work fell. The lab results describe one device and test network. Live field metrics were unavailable in this audit. PageSpeed Insights reported a live URL resolution error and its API returned a quota error. Recheck field LCP, INP and CLS from the verified property.

- Ran `npm run build`, `npm run lint`, `npm run type-check`, and `npm run test:visitor-collection`. All five existing tests passed. ESLint reports one unused interface in the pre-existing, unreferenced `StarField.tsx`. npm reported the same existing Next.js dependency audit finding in both installs.
- Inspected raw production HTML on all nine routes. Verified the initial headings, visible text, canonicals, robots directives, social metadata, JSON-LD and planet links. Checked real 404s, query and slash variants, crawler endpoints, and public responses using Googlebot, Bingbot and OAI-SearchBot user-agent strings. The generated XML passed validation against the sitemap protocol's XSD.
- Compared before-and-after Chromium screenshots for all nine routes and the 404 at desktop and mobile sizes. The pairs were pixel-identical with orbit/animation timing controlled and the random confetti canvas masked. Verified moving orbits, hover scaling, sun pulse, all eight desktop and mobile destinations, mobile scrolling, keyboard navigation, return links, persisted positions, the heart message and confetti, and navigation without JavaScript. Checked that the heart audio request, play call, volume and cleanup matched the baseline. No hydration errors were observed. Local-only favicon and Vercel Analytics endpoint requests can return 404.
- Submitted both generated JSON-LD snippets to the Schema Markup Validator, which reported zero errors and zero warnings. Google's Rich Results Test detected one valid Profile page item in the final generated About HTML in code mode. Retest the deployed URL after release. Rich presentation and Knowledge Panels depend on search engines' eligibility and selection. [Google structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)

## Hosting steps at release

1. In Vercel **Project → Settings → Domains**, keep `www.sharvini.dev` attached to the production deployment. Edit `sharvini.dev`, set its redirect target to `www.sharvini.dev`, and choose **308 Permanent Redirect** or **301 Moved Permanently**. Keep the existing HTTPS upgrade. Recheck that the redirect preserves both the path and query. An HTTP apex request may still take two infrastructure hops. [Vercel domain redirects](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting)
2. In **Project → Settings → Git**, check **Git Large File Storage**. Verify the linked Git remote has the existing LFS object and enable LFS support if disabled. Deploy through the usual authorized release process and confirm `/images/background/starfield.jpg` returns JPEG bytes. A `200` response that contains `version https://git-lfs.github.com/spec/v1` is still a broken image. [Vercel Git LFS settings](https://vercel.com/docs/project-configuration/git-settings#git-large-file-storage-git-lfs)
3. Check production `/robots.txt`, `/sitemap.xml`, `/about-me`, and a nonexistent path. A preview build should use deployment protection or an HTTP `noindex` policy if the host makes preview URLs public. Restrict private areas through authentication if added later.

## Google Search Console and sitemap submission

1. Sign in to Google Search Console, choose **Add property → Domain**, and enter `sharvini.dev`. The Domain property covers both hosts and protocols.
2. Copy the exact TXT record Google provides into the authoritative DNS provider for `sharvini.dev`. Use the root host field indicated by the provider, often `@`. Wait for it to appear in DNS, click **Verify** in Search Console and keep the TXT record. [Google ownership verification](https://support.google.com/webmasters/answer/9008080)
3. For a separate **URL prefix** property, enter `https://www.sharvini.dev/`. For the **HTML file** method, place Google's exact downloaded file in `public/`, deploy it, and confirm the file opens at the site root with its original filename before clicking **Verify**. For the **HTML tag** method, set the tag's `content` value in the Vercel Production environment variable `GOOGLE_SITE_VERIFICATION`. On the next authorized build the tag appears in the homepage head. Use the same variable in `.env.local` to preview it locally. Domain property verification uses DNS. [Google ownership verification](https://support.google.com/webmasters/answer/9008080#html_verification)
4. Once production serves the new XML, select the verified property and open **Sitemaps**. Submit `https://www.sharvini.dev/sitemap.xml`, or enter `sitemap.xml` when the UI already supplies that exact URL prefix. Confirm **Success** and inspect reported URLs. [Google Sitemaps report](https://support.google.com/webmasters/answer/7451001)
5. Use **URL inspection → Test live URL** for the homepage, About page, Vloom overview and projects. Check indexability and rendering, request indexing for the priority pages, then review Google's selected canonical after processing. Use **Performance** to track clicks and impressions by query and landing page. Watch `Shayan Sharvini`, `Shayan`, `Sharvini`, and the full-name variants with Vloom, AI, Developer, SFU and Founder. Use the Image search type after the photographs are live. [Google URL inspection](https://support.google.com/webmasters/answer/9012289)

## Bing Webmaster Tools and validation tools

1. Sign in to Bing Webmaster Tools. Either **Import** the verified Search Console property or manually add `https://www.sharvini.dev/`. For manual HTML meta verification, set `BING_SITE_VERIFICATION` to the supplied `msvalidate.01` content value in the Vercel Production environment and verify after the next authorized build. Bing offers DNS and file alternatives in the verification flow. [Bing ownership verification](https://www2.bing.com/webmasters/help/add-and-verify-site-12184f8b)
2. Open **Sitemaps → Submit sitemap** and enter `https://www.sharvini.dev/sitemap.xml` if it was not already imported. Check processing status, then use Bing URL Inspection and Search Performance. [Bing Sitemaps report](https://www2.bing.com/webmasters/help/sitemaps-3b5cf6ed)
3. In **PageSpeed Insights**, test the canonical homepage and About page on mobile and desktop. Use the field report when available and save lab results alongside release dates. In the **Rich Results Test**, use URL mode on `/about-me` after release. For pre-release markup, use code mode with generated HTML. In the **Schema Markup Validator**, check the homepage and About page, including their entity IDs and links. [PageSpeed Insights](https://pagespeed.web.dev/) · [Google Rich Results Test](https://search.google.com/test/rich-results) · [Schema Markup Validator](https://validator.schema.org/)

## Adding approved photographs later

1. Put approved web exports in `public/images/profile/`. Use descriptive, lowercase filenames such as `shayan-sharvini-portrait.webp` for a 1200 × 1500 portrait and `shayan-sharvini-social.jpg` for a 1200 × 630 social crop. Keep the original privately and export photo variants with suitable compression and an approved crop.
2. With layout approval, place the portrait visibly on About Me or a founder profile using `next/image` with known dimensions, appropriate `sizes` when rendered responsively, and concise alt text such as “Shayan Sharvini” or natural scene context where useful. Add a factual caption if the scene warrants one. Verify small-screen crop and layout stability.
3. Reference the live portrait in `Person.image` in `src/lib/structured-data.ts`. If using an `ImageObject`, supply its real dimensions and canonical `contentUrl`. Add the social crop and descriptive alt text to the route's Open Graph and X metadata in `src/lib/seo.ts`. Switch the X card to `summary_large_image` if the crop fits. Preview the shared URL on the platforms where it will be used.
4. In `src/app/sitemap.ts`, add the photograph's absolute URL to the `images` array on the indexable page that visibly includes it. Update the sitemap after the page and image both return 200. Check the photo for crawl access, verify the new markup and previews, and monitor Image performance in Search Console. [Google image best practices](https://developers.google.com/search/docs/appearance/google-images) · [Google image sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps)

## Future content and identity signals

- **Biography.** Expand About Me with an approved concise bio and portrait that connect the full name to Vancouver, Vloom, SFU and current work. An approved short introduction and contextual links on the homepage would give its name-only presentation more visible identity context.
- **Projects.** Add project case studies with Shayan's exact role, design trade-offs, demos, GitHub links and reproducible results where available. Give the Vloom founding story and projects overview descriptive permanent paths if a future migration is approved. Today `/my-projects` is the Vloom overview and `/vloom` is the broader projects page. The About page's reference to Saturn describes the older navigation. Correct that sentence in a visible copy update.
- **Research and blog.** Publish original work or experiments when there is something substantive to share. Cite sources, distinguish personal experiments from formal research, and state limitations and authorship. Link each relevant article to the About profile and related projects. Add `Article` markup when there are real articles.
- **Press.** Publish a compact page with approved founder photos, a short and long bio, and links to real interviews, event recordings, or coverage when available. Keep dates and sources visible.
- **External identity.** Keep the full name, current roles and canonical URL consistent on GitHub, Devpost, and LinkedIn. GitHub and Devpost already link back. Add the portfolio URL to LinkedIn if it's missing. Seek a natural link from an official Vloom team or founder bio, and from SFU project or club pages, hackathon entries, open-source attribution, and event bios where there is a genuine connection. Request correction of inaccurate references when encountered. No external profiles or links were edited.

The full-name query is the clearest match for the portfolio. Single-name terms are ambiguous and depend on independent corroboration and how search engines interpret the query. The sparse homepage, project URL labels, and missing biography photos remain content constraints. Image transfer and rescaling during hydration are the largest remaining opportunities for performance work if asset or rendering changes receive approval.

## Maintenance checklist

- [ ] Update the route manifest with each public route change. Confirm unique titles and summaries, one primary heading, and real internal links.
- [ ] Check preferred host, protocol, slash normalization, status codes and canonicals. Add permanent redirects when public URLs are retired or moved.
- [ ] Keep the XML limited to canonical indexable URLs. Use `lastmod` only for real, significant page changes on known dates. Keep rendering assets accessible.
- [ ] Run the build, lint, type check and tests. Inspect initial HTML and verify motion, navigation, and scrolling at desktop and mobile sizes.
- [ ] Recheck rich-result eligibility, Schema.org validity, and social previews when updating metadata or photography.
- [ ] Keep the Person ID stable and review external profile links, current roles, and SFU affiliation when they change.
- [ ] After release, review indexing, canonical selections, sitemaps, query trends and Core Web Vitals in the verified dashboards.
