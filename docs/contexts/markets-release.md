# Global Markets State A release validation

Prepared on 23 November 2026 and updated after the production review on 24 November 2026 (Mexico City).

## Review scope

- `/markets/` uses the existing portfolio design system, a Markets-specific CV, and a real curve-recovery preview. It is self-canonical and marked `noindex, follow`. The context is excluded from the public sitemap.
- `/implementations/yield-curve/` is discoverable through the sitemap and presents the rates figures and financial interpretation, all 15 cubic repricing rows, downloadable evidence and a six-sheet workbook.
- Content highlights applied curves, fixed-income pricing in development, simulated futures experience, ongoing independent research, professional consulting delivery and coursework. Source and publication boundaries are in the [claim register](markets-evidence.md).
- The supplied PDF was copied byte for byte. Its existing portfolio annotation and the attached DOCX hyperlink target `https://luisgcanales.github.io/markets/`. Approved PDF SHA-256 is `33cb3e00b45d1ecf385254a83ba11bb5140fe8c1ec0d115296dff68fb5752855`.

## Pre-merge validation

| Check | Result |
| --- | --- |
| Branch and mergeability | On 24 November, `master` at `cccb1fb` was an ancestor of PR #4 head `99dca7b`. A local merge simulation produced the reviewed PR tree without conflicts. The build reproduced tracked output with a clean worktree. |
| Site generation | `npm run build` passed, generating 10 files. |
| Context automation | `npm run check:markets` and `npm run check:investment-banking` passed. Tests exercise the generated allowlist, blocked storage, a cross-page fragment, switching context and context-free visits. |
| Local routes, IDs and files | 8 HTML files and 41 unique local destinations or fragments checked. Ten pinned upstream destinations checked against the source checkout. |
| Portfolio regression | All six existing HTML main blocks are byte-identical to the base of the branch. The two previously published CVs are unchanged. |
| Financial evidence | Nine published files match the upstream bytes and documented SHA-256 hashes. Source joins, method RMSEs, repricing PASS counts and quote-shock coverage checked. Both exhibit images were visually inspected against captions. |
| Excel | Six sheets rendered. The exported workbook was reopened and checked for data sizes, numeric control totals, cached formula results, absence of error cells and the embedded rate chart. |
| CV | The one-page PDF was rendered and visually reviewed. Its portfolio annotation and the source DOCX hyperlink were confirmed. |
| Responsive browser review | The pre-merge review covered responsive rules and accessibility markup. The local preview was unavailable. Rendered visual checks were performed after deployment, as recorded below. |


## Production validation

[PR #4](https://github.com/LuisGCanales/LuisGCanales.github.io/pull/4) was squash-merged into `master` at `cbf63611f44a54f4557dd3ca63e040c880d0189d`. The [GitHub Pages deployment for that commit](https://github.com/LuisGCanales/LuisGCanales.github.io/actions/runs/45537817951) completed successfully on 24 November 2026 (Mexico City).

- [Global Markets](https://luisgcanales.github.io/markets/)
- [MXN Interest-Rate Curve Construction](https://luisgcanales.github.io/implementations/yield-curve/)

| Check | Result |
| --- | --- |
| Live routes and deployment | Both canonical URLs returned HTTP 200 and matched the approved generated HTML byte for byte. Checked all eight HTML pages and 18 asset URLs across the site. Markets retained its canonical and `noindex, follow` metadata. |
| Visual review | Opened both pages in Chromium at effective viewport widths of 1,348 CSS px (desktop), 770 CSS px (tablet layout) and 337 CSS px (narrow mobile layout). Browser zoom was used for the narrower widths. Reviewed the opening hierarchy, navigation, action buttons, figures and tables. Page-level scroll width matched the viewport at each tested width. The figures use small labels inline on narrow screens and link to original-size images. |
| Responsive interactions | At 770 CSS px, the Markets menu opened, navigated to Work and closed. At 337 CSS px, the repricing disclosure opened to all 15 results and its table scrolled horizontally with the arrow keys inside its own container. |
| Workbook and sources | The production “Download Excel workbook” link triggered a browser download. The served file matched the PR asset and reopened with six sheets and the expected repricing controls (15 instruments, 15 PASS, maximum absolute error of 4.3853809472693683e-11 bp). All ten pinned GitHub source links returned HTTP 200. |
| CV | The production Markets CV opened from navigation. The downloaded PDF matched the approved asset, and its embedded portfolio URL points to the live Markets page. |
| Contextual navigation | Verified Markets → curve study → Markets and Markets → public portfolio → Work → USD/MXN → Markets in the same tab. A fresh direct visit to the homepage or curve implementation hid the contextual return bar. |
| Portfolio and Investment Banking | The six existing main content blocks and two existing CVs matched the pre-merge live baseline byte for byte. The Investment Banking profile opened with its own CV link, and its journey to the public portfolio showed only the Investment Banking return link and led back to that profile. |

[State B](markets.md#state-b) specifies the evidence required to add an integrated structuring case. This release covers State A.

## State A editorial and visual refinement

Prepared on 7 December 2026 (Mexico City) against `master` at `9f31676`.

- Repositioned Markets around the candidate. The hero uses the existing portfolio portrait and links directly to the approved CV and selected work. Public research leads the evidence, followed by financial products, market experience, professional delivery and direction.
- Condensed the curve article around the financial question, the two original exhibits and short interpretations. The 15-row repricing table is visible on load. The case links to the pinned methodology, assumptions, validation, contract and evidence paths.
- Added a six-sheet viewer and seven native range-linked Excel charts. The inputs and pillar charts use contractual maturity or actual final payment measured from the effective date on ACT/360. Repricing uses the ±0.01 bp acceptance scale. Magnitude and locality have separate axes and three labelled methods. The CSV-backed tables supply the chart points in both formats. The viewer reads generated HTML and does not parse or recalculate XLSX in the browser.
- The existing public USD/MXN case remains the source for its published evidence. The [future Market Perspective proposal](markets.md#future-market-perspective) is a planning section. The private research files, source data and new findings are outside this release.

### Pre-merge checks for the refinement

| Check | Result |
| --- | --- |
| Build and routing | Rebuilt static pages and ran Markets and Investment Banking checks. Verified portrait identity, hero links, section order, canonical routing, the permanent repricing table and return navigation. |
| Workbook and viewer | Verified all six sheets, source rows, exact viewer values, chart ranges and plotted values. The seven Excel charts bind to their numerical tables. Reviewed the rendered workbook and verified the download byte for byte. |
| Visual and interaction review | Chromium screenshots reviewed at 1440, 768 and 390 CSS px. Also exercised the layout at 320 CSS px. Checked menu and tab keyboard navigation, the workbook download, 15 visible repricing rows, horizontal table scroll within its container and page width. |
| Regression scope | Canonical research pages, homepage, Investment Banking and Fixed Income Quant HTML remain byte-identical to the base. The CV and original curve evidence files are unchanged. |

### Production record for the refinement

[PR #8](https://github.com/LuisGCanales/LuisGCanales.github.io/pull/8) was squash-merged at `6770ef2a8ac9c1b334e5a340c304dfcae61b0aed`. The [GitHub Pages deployment](https://github.com/LuisGCanales/LuisGCanales.github.io/actions/runs/47996262496) completed successfully on 7 December 2026 (Mexico City).

- The [Markets profile](https://luisgcanales.github.io/markets/) and [curve implementation](https://luisgcanales.github.io/implementations/yield-curve/) returned the reviewed HTML. All nine pages and 21 assets checked matched the release. The ten pinned GitHub source links were reachable.
- Chromium rendered the deployed responses through a test proxy at 1440, 768, 390 and 320 CSS px. The profile, case and viewer were visually reviewed at desktop, tablet and phone widths. The viewer switched sheets by mouse and keyboard, and the narrow repricing table scrolled inside its container with all 15 rows available. Both pages stayed within the viewport.
- The workbook button completed a download byte-identical to the reviewed XLSX. Its saved chart ranges, displayed sheet data and the viewer were reconciled to the public CSV-backed model before integration.
- The Markets-to-curve and Markets-to-public-USD/MXN return paths worked. A fresh entry had no context bar, and Investment Banking retained its separate return path. The public CV, curves exhibits, home, canonical research, Investment Banking and Fixed Income Quant pages matched the expected bytes.
- Original figures remain available at full size because some fine labels are small inline on phones. Market Perspectives uses existing public evidence. Approval of a new note and its exhibits is a separate step.
