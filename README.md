# Hossam Ali Personal Website — GitHub Pages Package

## Configured public URL

`https://hossamaly.com/`

The site is served from the root of the custom domain set in `CNAME`. Internal links start at `/`, not `/CV/`. GitHub redirects the old `hossam-ali-hr.github.io/CV/` addresses.
All canonical URLs, language alternatives, social metadata, structured data, sitemap links,
asset paths and navigation links use this domain.

## Profile image

The live `profile.webp` image has been included at:

`assets/images/profile.webp`

## Publishing

Upload the **contents of this folder** to the root of the `CV` repository, replacing the old site files.
Keep the repository and Pages path capitalization as `CV` because URLs are case-sensitive.

After pushing the files, verify:

- `https://hossamaly.com/`
- `https://hossamaly.com/en/`
- `https://hossamaly.com/ar/`
- `https://hossamaly.com/sitemap.xml`
- `https://hossamaly.com/robots.txt`

## Search setup

Submit this sitemap in Google Search Console and Bing Webmaster Tools:

`https://hossamaly.com/sitemap.xml`

The package includes separate Arabic and English URLs, ProfilePage/Article structured data,
Open Graph metadata, robots.txt, llms.txt and a PWA manifest.

## 2026 redesign notes

The site was visually redesigned (editorial/executive identity) without changing URLs,
SEO metadata, structured data, sitemap, robots, llms.txt or the bilingual structure.

- Design tokens live in `assets/css/main.css` (`:root` variables for color, type, spacing).
- Typography: Newsreader + IBM Plex Sans (English); Noto Naskh Arabic + IBM Plex Sans Arabic (Arabic).
- JavaScript (`assets/js/main.js`) handles only the mobile menu, footer year and optional
  scroll reveals; everything works without JavaScript.
- BreadcrumbList JSON-LD was added to case-study, insight and listing pages; all
  pre-existing schema (ProfilePage, Person, TechArticle, Article, CollectionPage) is unchanged.

## QA maintenance patch

The reviewed package also includes corrected capability-strip CSS, page-specific x-default hreflang,
multilingual sitemap alternates, richer social metadata, improved mobile-menu announcements and a
new social sharing image consistent with the editorial design.

## Public HR tools

`/ar/tools/` and `/en/tools/` list the public HR calculators. The first tool is
`tools/leave-eos-calculator.html`, adapted from the HR leave/EOS prototype for
manual, anonymous calculations. No source ZIP, CSV templates, employee-management
screens or saved-record functions are published with the tool.

The calculator uses `assets/js/entitlements-core.js` for pure arithmetic and
`assets/js/calculator.js` for the form. It does not read or write browser storage,
accept files, submit forms or send calculation inputs over the network. Its page
CSP also blocks connections and form submission. Printing is initiated by the
visitor. Inputs are cleared on reset and page exit; no payment ledger is kept.

Run `node scripts/check_calculator.cjs` for calculation and privacy regression
examples, and `python scripts/check_site.py` for site metadata and local links.
The page documents date boundaries, policy assumptions and excluded settlement
items. The housing-advance preview is separate from the termination estimate.

### Calculator 2.0: company payment policies

The default leave cycle now requires `lastReturn` and never silently falls back
to hire date. Explicit first-leave and verified-opening-balance modes are also
available. Hire/continuous-service start still controls EOS and the five-year
annual-leave band. For an upcoming leave, the leave accrual cutoff is departure;
EOS continues to use its separately selected calculation date.

Company options cover annual rates and additional days, accrual conventions,
unused-leave wage basis, paid balance versus full approved leave, independent
housing/transport/other allowance rules, and monthly cash prorating. Outstanding
holiday cash and compensatory credit are mutually exclusive; compensatory leave
is not automatically encashed. Confirmed holiday dates within travel are entered
manually, paid at full cash wage once, and either excluded from the leave debit
or balanced by replacement credits. Worked-holiday cash amounts/factors must be
approved independently; this is not an automatic statutory overtime calculation.

Housing advances support a full next month or month start to the day before
return. Covered housing is removed from both annual-leave and holiday pay;
already-paid advances are manually deducted from the remaining estimate. No
employee data, policy settings or payment records are persisted.

### Calculator 2.1: tickets and split annual leave

Up to two non-overlapping leave periods share the same balance. The second
period starts with the remainder after the first, with optional prorated accrual
between departure dates. The UI enables ongoing accrual by default; uncheck it
for a fixed annual-leave allocation. No service or cycle-start date is reset.
Each period has separate dates, holiday dates, fixed net amounts and prior
housing payments. Full-month housing advances also cover later leave dates in
the same month, preventing duplicate allowance payments across periods.

Cash tickets can be prorated by paid **annual** leave days (excluding compensatory
and holiday days), allocated to one selected period, or explicitly provided per
trip. The automatic denominator is the annual leave rate at the first departure
plus approved extra days, with a manual override. Remaining-allocation caps and
cent rounding prevent paying the cash ticket budget twice; previous use is a
manual input. Company-provided tickets show an estimated per-ticket cost outside
employee cash totals, for either or both planned trips. EOS includes no ticket
cash unless the visitor explicitly selects an approved cash payout. These are
contract/policy inputs, not a determination of statutory repatriation rights.

### Calculator 3.0: simpler flow and printable settlement

Choose leave or EOS first; only that settlement is displayed. The initial form
shows the essentials. Salary allowances, balance adjustments, tickets, holidays
and company policies use optional disclosure panels with short field and
selected-option explanations. The generic HR calculator has no company branding.

`includeMonthSalary` adds basic salary and all entered monthly cash allowances
for calendar payroll days from month start (or hire, if later) up to the day
before leave departure. A 16 December departure includes 1–15 December. For EOS,
`asOf` is the final working day and is included. The selected 30-day or actual
month divisor applies. Optional unpaid absence days reduce salary proportionally;
`monthSalaryPaid` deducts cash already paid for these same days. The second leave
period has separate adjustments. Already counted salary dates, prior planned
leave intervals and housing already covered by an advance cannot be paid twice.

Results show a compact payment breakdown and an optional calculation disclosure.
Printing / saving PDF uses a separate report with dates, salary, itemized amounts,
prior-payment deductions and company tickets outside cash totals. Changing any
input clears both the result and the print report. No input is uploaded or saved.
### Calculator 3.1: independent gratuity and leave policies

EOS now exposes its own annual gratuity-days input beside the separate unused
annual-leave policy. Annual-leave rates and the last-return cycle affect the
unused-leave payment; neither changes the gratuity rate or service start. Last
basic salary remains the gratuity wage. The print report records both policies.

In the public EOS mode, `asOf` is the final employment day, included in service,
leave accrual and salary. Service is calendar days / 365, with ordinary gratuity
eligibility from 365 service days (Qatar Labour Law Articles 8 and 54). The public
form defaults leave proration to actual days / 365; alternative approved accrual
conventions remain selectable. The legacy arithmetic `both` mode retains its
original date and service-year convention for existing API examples.

A complete payroll month is one entered monthly cash salary, including February
and months with 31 days. In fixed-30 mode, full-month payroll units start at 30
and unpaid absence is subtracted from those units. Partial months keep their
actual eligible days; calendar-divisor mode uses each month's actual length.
Salary amounts are rounded to cents before validating prior payments. Inactive
EOS cash-ticket controls and unused second-period inputs are ignored. Ordinary
mode requires a positive basic salary. Special dismissal/pension regimes and
items excluded in the on-page scope still require separate review.

## Workforce dashboard

`/en/projects/workforce-lab.html` and `/ar/projects/workforce-lab.html` share one script and one stylesheet:

- `assets/js/workforce-data.js`: 440 invented employees. The previews on the home, projects and tools pages use the same data.
- `assets/js/workforce.js` and `assets/css/workforce.css`: the dashboard. Text follows the page's `lang` attribute.
- `assets/vendor/xlsx-0.20.3.full.min.js`: SheetJS Community Edition (Apache-2.0), loaded only when a visitor opens a workbook.
- `assets/templates/HR-Toolkit-Pro.xlsx`: the blank workbook the dashboard can read. Never commit a copy with real employee data; this repository is public.

## Search and sharing

- `assets/images/social-en.jpg` and `social-ar.jpg` are the link preview images.
- `7c1e5b0d9a4f4d2c8e63b1f0a27d95ce.txt` is a public IndexNow key. It lets Bing accept update notices for the site. Keep the file name and its content the same.

## End-of-service calculator

`tools/end-of-service-calculator.html` uses `assets/js/eos-core.js` (arithmetic) and `assets/js/eos.js` (page). Run `node scripts/check_eos.cjs` after changing either one. `leave-eos-calculator.html` keeps its address and now covers leave settlements only.

## Org chart

`projects/org-chart.html` uses `assets/js/org.js` and `assets/css/org.css`. Ready-made structures live in `assets/templates/org/starters.json`; the page reads that file directly. After editing it, run `python scripts/build_org_templates.py` (needs XlsxWriter) to rebuild the Excel templates, then run `tests/org-browser.py`.

## HR Intelligence Hub

`tools/hub.html` (both languages) loads four scripts: `hub-core.js` (arithmetic, keyword and audit rules, no DOM), `hub-data.js` (audit checks and terms), `hub-knowledge.js` (skills and synonyms, role samples, interview questions, definitions) and `hub.js` (interface). `hub-reader.js` reads workbooks in a worker. Run `node tests/hub-core.cjs` after changing a rule and `tests/hub-browser.py` after changing a tool. `scripts/build_hub_template.py` rebuilds the Excel templates. Raise the `?v=` number in both pages when a script or stylesheet changes.

In the audit register, a check rated Documented or Tested without evidence is scored as Partial. Session files hold typed inputs only, never the employee workbook.

### Browser protections
Run `python3 scripts/security_policy.py --write` after reviewing new HTML or inline code. Check the resulting changes before committing. The site allows scripts from its own origin and hashes the few approved inline blocks. The HTML policy does not replace hosting controls such as the frame-ancestors response header.
The vendored SheetJS 0.20.3 distribution matches the official standalone script and the package distribution. Verify the upstream file before changing the test checksum.
Workbook import accepts ordinary XLSX files up to 20 MiB, up to 128 MiB of declared uncompressed entries and 2,000 entries. Decoded worksheets used by the tools are capped at 100,000 rows and 256 columns each and four million cells in total. File parsing takes place in a worker with a 30 second timeout. Session JSON is limited to 5 MiB. These are resource safeguards. They do not establish the trustworthiness of a file.

External scripts in HTML use SHA-384 integrity attributes and content-based URLs. The policy script also updates the dynamic search and Excel script references. Run it with --write after reviewing JavaScript changes, then commit the updated pages together with those scripts. Workers are outside this integrity check. Tool and project pages use a browser-side frame shield. For stronger enforcement across all clients, configure the hosting edge to send Content-Security-Policy: frame-ancestors 'none'. Never put private employee data or recovery material in this public repository.
