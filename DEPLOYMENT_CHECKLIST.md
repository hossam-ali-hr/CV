# Deployment Checklist

## GitHub repository

- [ ] Back up the existing `CV` repository.
- [ ] Upload all files and folders from this package to the repository root.
- [ ] Confirm GitHub Pages deploys from the intended branch and root folder.
- [ ] Confirm `.nojekyll` is present.

## Public URL tests

- [ ] `https://hossamaly.com/`
- [ ] `https://hossamaly.com/en/`
- [ ] `https://hossamaly.com/ar/`
- [ ] `https://hossamaly.com/assets/images/profile.webp`
- [ ] `https://hossamaly.com/manifest.webmanifest`
- [ ] `https://hossamaly.com/robots.txt`
- [ ] `https://hossamaly.com/sitemap.xml`
- [ ] `https://hossamaly.com/llms.txt`

## SEO verification

- [ ] Add or verify the site in Google Search Console.
- [ ] Submit `https://hossamaly.com/sitemap.xml`.
- [ ] Inspect `/en/` and `/ar/` in URL Inspection.
- [ ] Validate ProfilePage and Article JSON-LD.
- [ ] Add the website URL to LinkedIn and other professional profiles.
- [ ] Review indexed titles, descriptions and queries after deployment.

## SEO maintenance (20 October 2026)

Run `python scripts/check_site.py` before publishing. It checks all HTML pages,
local assets and anchors, unique metadata, JSON-LD syntax, reciprocal language
alternatives and every canonical sitemap URL. Run `node --check assets/js/main.js`
when changing navigation behavior.

`robots.txt` is served from the host root, so it is the policy crawlers read.
Submit `https://hossamaly.com/sitemap.xml` in a verified Search Console property
for `hossamaly.com`.

After deployment, inspect both profile URLs and a project page. Check the rendered
HTML, indexability and selected canonical in Search Console. Compare impressions,
clicks and queries over equivalent periods; no ranking or indexing result is
guaranteed by a code change. Search Console verification and sitemap submission
are account actions and have not been performed by this repository update.

Update sitemap lastmod and visible article dates only when the page content has
meaningfully changed. Keep original publication dates. Illustrative examples and
proposed evaluation measures must not be described as measured client results.

Sources:
- https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- https://developers.google.com/search/docs/specialty/international/localized-versions
- https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt
- https://developers.google.com/search/docs/crawling-indexing/301-redirects

## Custom domain migration (31 December 2026)

Keep the original path structure after removing the GitHub Pages repository prefix:
`https://hossam-ali-hr.github.io/CV/en/...` → `https://hossamaly.com/en/...` (same for Arabic, articles and tools).

- [ ] In GitHub Pages settings, confirm the domain is verified, DNS check passes and HTTPS is enforced.
- [ ] Check real HTTP responses for old URLs, HTTP and www variants: permanent redirects must end at their corresponding HTTPS canonical page, not a generic home page or a 404. Test a profile, article and calculator in each language.
- [ ] In Google Search Console, verify the new Domain property with the DNS TXT record Google supplies. Keep the previous URL-prefix property. Submit only the new sitemap and inspect representative pages (profiles, articles and tools). A path-only source property such as `/CV/` is not eligible for the domain-level Change of Address tool; use it only if the entire verified old host is actually moving and Google permits it.
- [ ] In Bing Webmaster Tools, verify the new host, submit the sitemap and inspect the new URLs. Retain the existing IndexNow key file.
- [ ] Update LinkedIn and other external profile links to the new domain once HTTPS and redirects are confirmed. Keep redirects active for at least a year, preferably indefinitely.
- [ ] Monitor indexing, redirect errors, impressions and clicks on both properties; temporary ranking changes during migration are normal.

Do not change canonical URLs back, delete old indexed pages, or submit a removal request merely because rankings fluctuate. The source audit does not establish DNS health, HTTP redirect status or actual search indexing; those require live tests and verified webmaster accounts.

References: https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes and https://support.google.com/webmasters/answer/9370220
