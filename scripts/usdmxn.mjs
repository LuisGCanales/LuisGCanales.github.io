export const mxnProject = {
  number: '01',
  title: 'USD/MXN Macro-Financial &amp; Cross-Asset Framework',
  href: '/work/usdmxn/',
  description: 'Research on how the peso responds to global markets, relative rates and domestic conditions, starting with the November 2026 episode and building toward recurring market analysis.',
  tags: ['FX', 'Cross-Asset', 'Market Intelligence'],
  status: 'Exploratory evidence available',
};

const ratesSources = ['DGS5', 'DFII5', 'T5YIE', 'DGS10', 'DFII10', 'T10YIE']
  .map((id) => `<a href="https://fred.stlouisfed.org/series/${id}">${id}</a>`).join(' · ');

const snapshotPath = '/assets/images/usdmxn/';
const snapshots = {
  november: 'november-9-13-cross-asset.webp',
  spreads: 'mx-us-sovereign-yield-spreads-2026.webp',
};
export const mxnSnapshotAssets = Object.values(snapshots).map((file) => snapshotPath + file);

function snapshot({ id, file, title, alt, note, sources }) {
  const src = snapshotPath + file;
  return `<figure class="research-visual mxn-figure mxn-snapshot" id="${id}">
    <p class="mxn-snapshot-hint">Swipe or scroll sideways to read the full chart.</p>
    <div class="mxn-snapshot-scroll" role="group" aria-labelledby="${id}-title" tabindex="0">
      <img src="${src}" width="1538" height="901" loading="lazy" decoding="async" alt="${alt}">
    </div>
    <figcaption>
      <strong id="${id}-title">${title}</strong><br>
      ${note}<br>
      <span class="mxn-snapshot-credit">Chart by <a href="https://www.tradingview.com/">TradingView</a> · ${sources}</span><br>
      <a href="${src}" aria-label="Open original snapshot: ${title}">Open original snapshot</a>
    </figcaption>
  </figure>`;
}

function section(number, id, title, body) {
  return `<section class="content-section" aria-labelledby="${id}">
    <div><p class="section-index">${number}</p><h2 id="${id}">${title}</h2></div>
    <div>${body}</div>
  </section>`;
}

export function renderUsdMxn({ layout }) {
  return layout({
    title: `${mxnProject.title} — Luis Canales`,
    description: mxnProject.description,
    path: mxnProject.href,
    image: '/assets/images/og-usdmxn-cross-asset.jpg',
    imageAlt: 'USD/MXN Macro-Financial &amp; Cross-Asset Framework by Luis Canales. Financial research, quantitative analysis and market intelligence.',
    styleVersion: '20261205-mxn-snapshots',
  }, 'work', `<div class="mxn-page">
  <section class="project-hero">
    <div class="shell project-hero-grid">
      <div>
        <p class="eyebrow">FX · Rates · Cross-Asset Research</p>
        <h1>${mxnProject.title}</h1>
        <p class="project-deck">An independent study of how the Mexican peso responds to global markets, relative monetary conditions and developments in Mexico. The research turns those questions into repeatable comparisons and, over time, market commentary that can inform financial decisions.</p>
      </div>
      <div class="project-side">
        <span class="status">${mxnProject.status}</span>
        <dl>
          <div><dt>First application</dt><dd>November 2026 market episode</dd></div>
          <div><dt>Current evidence</dt><dd>Exploratory FX and rates observations; formal tests pending</dd></div>
          <div><dt>Next public output</dt><dd>First MXN Weekly in development</dd></div>
        </dl>
      </div>
    </div>
  </section>
  <nav class="project-note mxn-jump" aria-label="On this page">
    <div class="shell"><strong>On this page</strong><ul>
      <li><a href="#november-evidence">November evidence</a></li>
      <li><a href="#research-framework">Research framework</a></li>
      <li><a href="#market-intelligence">Market intelligence</a></li>
      <li><a href="#mxn-methodology">Methodology</a></li>
    </ul></div>
  </nav>
  <div class="article-shell">
    ${section('01', 'mxn-question', 'The question', `
      <p class="lead-question">When the dollar strengthens and US yields rise, why does the peso sometimes hold up better than its peers—and how can we tell whether that move is unusual?</p>
      <div class="mxn-after-question">
        <p>Exchange-rate moves change the value of foreign cash flows, the cost of servicing dollar debt and the risks that investors and companies may want to hedge. A broad dollar move and a shift in demand for Mexican assets can produce the same spot move but imply different risks to monitor.</p>
        <p>I started with the November 2026 episode. The peso appeared to hold up better than several emerging-market currencies despite dollar strength and rising US yields. The broader question is whether the peso behaves differently from what its peers and historical exposures would suggest, and whether those relationships change across horizons and market conditions.</p>
      </div>`)}
    ${section('02', 'november-evidence', 'What November showed', `
      <p>From November 9 to 13, the exploratory TradingView reconstruction showed a stronger dollar index and higher US yield references. At the last accepted observations, USD/MXN was slightly lower from the common base while the USD crosses for BRL, ZAR, HUF, COP and CLP were higher. In local currency per dollar, a higher cross means local depreciation. The series did not necessarily end at the same time, so the contrast motivates a matched-interval test; it does not establish extraordinary resilience.</p>
      ${snapshot({
        id: 'november-cross-asset-chart',
        file: snapshots.november,
        title: 'November 9–13, 2026 · FX, US yields and volatility',
        alt: 'Three chart panels show the peso holding near its starting level as peer USD crosses and the dollar index rise, US 2Y and 10Y yields rising, and VIX fluctuating around the three marked US releases.',
        note: 'FX and the dollar index are cumulative percentage changes from a common starting observation; US yields are in percent and VIX in index points. Lines connect available observations across gaps for display. The last values need not share an endpoint.',
        sources: 'FX_IDC currency pairs, ICE US Dollar Index (ICEUS_DLY:DXY), US 2Y and 10Y sovereign yield references and Cboe VIX. Reconstructed December 1, 2026.',
      })}
      <h3>The bilateral yield advantage had narrowed</h3>
      <p>The broader 2026 rates review—not the four-day FX window—showed more compression at one year than at ten years in the marked Mexico–US nominal sovereign spreads. At the shorter tenor, Mexican yields fell as US yields rose. At ten years, the US increase exceeded the Mexican increase. The curve snapshots also showed that direction and magnitude depended on maturity. Neither the marked spread levels nor the curve snapshots are verified as simultaneous quotes, and a sovereign spread is not realized carry.</p>
      ${snapshot({
        id: 'mx-us-spreads-chart',
        file: snapshots.spreads,
        title: 'Mexico–US sovereign yield spreads · 2026 year to date',
        alt: 'The one-year Mexico minus US sovereign yield spread narrows more than the ten-year spread over the displayed 2026 period.',
        note: 'Mexico minus US nominal sovereign yields at 1Y (light blue) and 10Y (blue). The levels are in percentage points, not investment returns. This longer window gives context for November; it is not an event-window comparison.',
        sources: 'TradingView sovereign yield references (MX01Y, US01Y, MX10Y, US10Y). Captured December 1, 2026.',
      })}
      <h3>The US rates move was not uniform in its components</h3>
      <p>Higher real yields more than accounted for the rise in nominal yields between the marked levels, while inflation compensation fell. That motivates testing distinct FX exposures to these components rather than treating every rise in nominal yields as the same kind of news.</p>
      <figure class="research-visual mxn-figure">
        <a class="mxn-figure-link" href="/assets/images/usdmxn/us_nominal_yield_change_components.svg">
          <img src="/assets/images/usdmxn/us_nominal_yield_change_components.svg" width="920" height="446" loading="lazy" decoding="async" alt="Changes from marked levels: 5-year nominal plus 100, real plus 112, breakeven minus 12 basis points; 10-year nominal plus 75, real plus 85, breakeven minus 10.">
        </a>
        <div class="mxn-figure-mobile">
          <table class="curve-table">
            <caption>Changes from marked levels (bp)</caption>
            <thead><tr><th scope="col">US yields</th><th scope="col">5Y</th><th scope="col">10Y</th></tr></thead>
            <tbody>
              <tr><th scope="row">Nominal</th><td>+100</td><td>+75</td></tr>
              <tr><th scope="row">Real</th><td>+112</td><td>+85</td></tr>
              <tr><th scope="row">Breakeven</th><td>−12</td><td>−10</td></tr>
            </tbody>
          </table>
          <a href="/assets/images/usdmxn/us_nominal_yield_change_components.svg">Open full-size chart</a>
        </div>
        <figcaption><strong>US Treasury yields · 2026 context</strong><br>Descriptive arithmetic from the marked reference and last displayed levels, not a matched historical sample or an intraday November decomposition. Real yields and breakevens include premia and do not identify structural shocks. Sources: Federal Reserve Board and Federal Reserve Bank of St. Louis, via FRED (${ratesSources}); levels were displayed in TradingView.</figcaption>
      </figure>
      <h3>What information reached the market?</h3>
      <p>Three US releases at 7:30 a.m. Mexico City time frame the window: <a href="https://www.bls.gov/news.release/archives/cpi_11102026.htm">October CPI (Nov. 10)</a> rose 0.4% month over month; <a href="https://oui.doleta.gov/press/2026/111226.pdf">initial jobless claims (Nov. 12)</a> came in at 200,000; and <a href="https://www.bls.gov/news.release/archives/ppi_11132026.htm">October final-demand PPI (Nov. 13)</a> rose 0.3% month over month. These were different signals about inflation and labor conditions. The study selected the windows retrospectively; timing alone does not establish that any release caused the observed repricing.</p>`)}
    ${section('03', 'research-framework', 'From one episode to a framework', `
      <p>The first step is to establish what moved together. A fixed peer basket that excludes MXN provides a spot FX reference; matched intervals, rolling windows and alternative base dates and weights test whether the comparison depends on the way it was constructed.</p>
      <p>Peers do not have identical exposure to the dollar, US rates, equities or volatility. A planned conditional benchmark, <strong>Synthetic MXN</strong>, will ask what move would be consistent with the peso’s estimated exposure to those conditions. A departure from that benchmark would flag a move for investigation; it would not by itself establish mispricing or a Mexico-specific shock.</p>
      <p>The next question is what additional information improves on that global reference. Mexico–US spreads are one comparison; monetary competitiveness across emerging markets, curve shape, real rates, risk and domestic asset demand may tell different stories. The research will examine whether these relationships hold in calm markets, stress and periods of monetary repricing.</p>
      <div class="mxn-flow">
        <ol>
          <li><strong>Compare</strong><span>Match FX intervals and examine the dollar, rates and risk backdrop.</span></li>
          <li><strong>Test</strong><span>Evaluate global exposures, then ask what monetary and domestic factors add.</span></li>
          <li><strong>Interpret</strong><span>Use the evidence to frame repricing, departures and conditional scenarios.</span></li>
        </ol>
      </div>
      <p>Event studies will separate the initial reaction from persistence or reversal. Evaluated sensitivities may later inform scenarios that combine plausible moves across assets and account for uncertainty. Medium-term fundamentals are a separate extension: explaining an exchange-rate level is not the same task as explaining a daily return.</p>`)}
    ${section('04', 'market-intelligence', 'From research to market intelligence', `
      <p>The purpose of repeatable comparisons is to make each new market move easier to interpret. Measurement conventions and core indicators can stay stable while the commentary focuses on what matters that week: a change in policy expectations, stress across emerging markets or a peso move that calls for a closer look.</p>
      <dl class="mxn-editorial-list">
        <dt>MXN Weekly — Macro &amp; Cross-Asset Outlook</dt>
        <dd>A planned recurring brief on relative FX performance, global conditions, monetary incentives, risk and the events or scenarios worth monitoring. The first issue is in development.</dd>
        <dt>MXN Cross-Asset Research Notes</dt>
        <dd>Planned deeper studies of market episodes, factor exposures, regime changes and measurement questions. The notes will test and refine the comparisons used in the recurring brief.</dd>
      </dl>`)}
    ${section('05', 'mxn-decisions', 'How the work can inform decisions', `
      <p>For <strong>FX sales, trading and execution</strong>, the comparisons can provide a starting point for discussing what repriced, how the peso performed relative to peers and which catalysts or risk conditions deserve attention. For <strong>market and quantitative research</strong>, the focus is the economic mechanism, specification, stability and reproducibility behind those comparisons.</p>
      <p><strong>Structuring, market risk and portfolio management</strong> could use evaluated exposures to frame underlying risk and stress scenarios. <strong>Treasury and corporate banking</strong> can use the market context when discussing FX-sensitive cash flows, financing and hedges. These are potential applications of the research, not trading signals, valuations or position-specific recommendations.</p>`)}
    ${section('06', 'mxn-methodology', 'Methodology and progress', `
      <p>Available now: the exploratory case study, a Pine indicator for relative performance and observation coverage, and independent Python acquisition and quality-control scripts. The integrated daily cross-asset panel, reusable monitors, first weekly brief, factor estimates, benchmark, regime tests and model-based scenarios are still in development.</p>
      <details class="mxn-details">
        <summary>Measurement, model evaluation and reproducibility</summary>
        <h3>Compare like with like</h3>
        <p>Record source symbols, units, observation and release times, sessions and missing data. A shared date does not guarantee a shared market interval. Match both endpoints for formal comparisons rather than filling missing prices to create zero returns. Use log changes for FX and price factors, basis-point changes for yields and index-point changes for VIX. Distinguish policy rates, market yields, derivative-implied expectations and funding rates.</p>
        <h3>Separate description from inference</h3>
        <p>Compare simple and extended specifications over common observations and chronological evaluation windows. Check rank, stability, uncertainty and whether added factors improve performance beyond simpler references. Contemporaneous association is not a forecast; equilibrium and causal claims require separate designs. Select data frequency by question, from intraday event windows to lower-frequency fundamentals.</p>
        <h3>Use complementary tools</h3>
        <p>TradingView and Pine support market exploration and coverage diagnostics, including comparisons of individual and common endpoints. Coverage on a host chart depends on the feed, session and alignment settings. The Python work acquires and audits independently sourced market data, including <a href="https://data.bis.org/topics/XRU">BIS bilateral exchange rates</a> and sovereign-rate references. It is a foundation for reproducible tests, not independent replication of the November case.</p>
        <p>For economic context, see <a href="https://www.bis.org/publications/working-paper-1081-what-happens-emes-when-us-yields-go-up">Caballero and Upper on US yield increases and emerging markets</a>. The rate decomposition above does not replicate their analysis of term premia or inflation expectations.</p>
      </details>`)}
  </div>
</div>`);
}
