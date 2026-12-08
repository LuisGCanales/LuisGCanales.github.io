import {
  assetPath, curvePath, docs, locality, maxError, methodology, methods, nodes, passCount,
  quotes, recoveryFigure, repricing, riskFigure, scales, source,
} from './yield-curve-evidence.mjs';
import { tolerance, workbook } from './curve-workbook-data.mjs';
import { curveTable, renderWorkbook } from './curve-workbook-view.mjs';

const study = methodology[0];
const cubicScale = scales.find((row) => row.method === 'CUBIC_CONTINUOUS_ZERO');
const cubicLongEnd = locality.find((row) => row.method === 'CUBIC_CONTINUOUS_ZERO' && row.shock_tenor === '30Y');
const scientific = (value) => Number(value).toExponential(2);
const download = `<a class="button" href="${assetPath + workbook}" download>Download Excel workbook</a>`;

function figure(file, width, height, alt, caption) {
  const url = assetPath + file;
  return `<figure class="curve-figure">
    <a href="${url}" aria-label="Open full-size figure. ${alt}"><img src="${url}" width="${width}" height="${height}" loading="lazy" alt="${alt}"></a>
    <figcaption>${caption}</figcaption>
  </figure>`;
}

function files(items) {
  return items.map(([file, label]) => `<a href="${assetPath + file}" download>${label}</a>`).join('\n      ');
}

export const curveRequiredAssets = [recoveryFigure, riskFigure, workbook].map((file) => assetPath + file);

export function renderYieldCurve({ layout }) {
  const curveRows = quotes.map((quote, index) => [
    quote.tenor, nodes[index].pillar_date, Number(quote.par_rate),
    Number(nodes[index].discount_factor), Number(nodes[index].continuous_zero_rate),
    Number(repricing[index].error_bp), repricing[index].status,
  ]);
  const comparison = methodology.map((row) => [
    methods[row.method], Number(row.max_repricing_error_bp),
    Number(row.forward_28d_rmse_bp), Number(row.forward_28d_max_abs_error_bp),
  ]);

  return layout({
    title: 'MXN Interest-Rate Curve Construction — Luis Canales',
    description: 'A synthetic F-TIIE OIS curve study on calibration, independent repricing, 28-day forward recovery and quote sensitivity.',
    path: curvePath,
    image: '/assets/images/og-home.jpg',
    styleVersion: '20261207-markets',
  }, '', `<div class="curve-page">
  <section class="project-hero" aria-labelledby="curve-title">
    <div class="shell project-hero-grid">
      <div>
        <p class="eyebrow">Financial implementation · MXN F-TIIE OIS</p>
        <h1 id="curve-title">MXN Interest-Rate Curve Construction</h1>
        <p class="project-deck">What changes for pricing and risk when different curves fit the same F-TIIE swap quotes?</p>
        <div class="hero-actions">
          <a class="button" href="#forward-recovery">Compare the curves</a>
          <a class="button button-secondary" href="#workbook">Open the workbook viewer</a>
        </div>
      </div>
      <div class="project-side">
        <span class="status">Controlled synthetic experiment</span>
        <dl>
          <div><dt>Calibration instruments</dt><dd>${quotes.length} F-TIIE OIS par quotes · ${quotes[0].tenor}–${quotes.at(-1).tenor}</dd></div>
          <div><dt>Curve reference date</dt><dd><time datetime="${study.reference_date}">18 September 2026</time></dd></div>
          <div><dt>Curve outputs</dt><dd>Discount factors, zero rates and forward rates</dd></div>
        </dl>
      </div>
    </div>
  </section>

  <div class="article-shell">
    <section class="content-section" aria-labelledby="inputs-title">
      <h2 id="inputs-title">From swap quotes to curve nodes</h2>
      <div>
        <p>The experiment calibrates to ${quotes.length} synthetic par quotes. The known smooth reference is used afterwards to measure forward recovery. The baseline fits discount factors jointly using natural cubic continuous-zero interpolation, with final payments as pillars. The log-linear alternative also supports sequential bootstrap.</p>
        <p>Cash flows use the Mexico City calendar, a T+2 business-day effective date, ACT/360, 28-day coupons, compounded overnight F-TIIE and a two-business-day payment lag.</p>
        <p class="curve-links"><a href="${docs}conventions.md">Financial conventions</a><a href="${docs}methodology.md">Calibration methodology</a></p>
      </div>
    </section>

    <section class="content-section curve-full" id="forward-recovery" aria-labelledby="forward-title">
      <div class="curve-section-intro">
        <h2 id="forward-title">Same quote fit, different forwards</h2>

      </div>
      ${figure(recoveryFigure, 1980, 1078, 'Three recovered 28-day forward curves across maturities. The cubic curve tracks the smooth synthetic reference most closely.', '28-day simple ACT/360 forwards (annualised %), sampled every seven calendar days. The lines compare the synthetic reference with three curves calibrated to the same quotes. Source: published three-method recovery exhibit.')}
      <p>All three simultaneous calibrations fit within 10<sup>−10</sup> bp. The natural cubic curve most closely recovered the known 28-day forwards in this smooth synthetic scenario. Different forwards can change projected cash flows between pillars.</p>
      ${curveTable('Quote fit and 28-day forward recovery', ['Interpolation', 'Max. quote error (bp)', 'Forward RMSE (bp)', 'Max. forward error (bp)'], comparison, { 1: 'error', 2: 'number', 3: 'number' }, false)}
      <p class="curve-links"><a href="${docs}evidence/methodology.md">Forward-recovery experiment</a></p>
    </section>

    <section class="content-section curve-full" id="quote-sensitivity" aria-labelledby="sensitivity-title">
      <div class="curve-section-intro">
        <h2 id="sensitivity-title">How a quote shock travels</h2>
        <p>Each input quote is shocked by ±1 bp and the curve recalibrated. The central difference measures the signed 28-day forward response in bp per bp of quote change.</p>
      </div>
      ${figure(riskFigure, 2384, 1471, 'Signed heatmap of 28-day forward sensitivities for fifteen input tenors, showing positive and negative responses across maturities.', `Rows are shocked quote tenors. Columns locate forward starts in ACT/360 years. Black marks identify payment pillars within the plotted domain. Signed sensitivities use the common full colour range of ±${Number(cubicScale.common_full_cap_bp_per_bp).toFixed(2)} bp/bp, with no clipping. Source: published cubic quote-sensitivity exhibit.`)}
      <p>For the 30Y quote shock, ${(100 * Number(cubicLongEnd.sensitivity_mass_within_2y)).toFixed(1)}% of the sampled absolute cubic forward response falls within two ACT/360 years of its pillar. The cubic result is more local than the alternatives for this shock under that measure. Locality varies with tenor, measure and sampling range.</p>
      <p class="curve-links"><a href="${docs}evidence/risk.md">Sensitivity and locality experiment</a></p>
    </section>

    <section class="content-section curve-full" id="repricing" aria-labelledby="repricing-title">
      <div class="curve-section-intro">
        <h2 id="repricing-title">Repricing &amp; validation</h2>
        <p>A separate reconstruction and repricing path in the same codebase returned ${passCount} of ${repricing.length} PASS results, with a ${tolerance} bp tolerance and a maximum absolute error of ${scientific(maxError)} bp.</p>
      </div>
      ${curveTable('Simultaneous natural cubic calibration', ['Tenor', 'Final payment', 'Input par rate', 'Discount factor', 'Continuous zero', 'Error (bp)', 'Status'], curveRows, { 2: 'rate', 3: 'df', 4: 'rate', 5: 'error' })}
      <p>Rates are annualised. Discount factors are dimensionless. Signed error is model par rate minus input quote.</p>
      <p class="curve-links"><a href="${docs}validation.md">Validation and acceptance policy</a></p>
    </section>

    <section class="content-section" aria-labelledby="limits-title">
      <h2 id="limits-title">Scope &amp; limitations</h2>
      <div>
        <ul class="clean-list">
          <li>The quotes are synthetic. The smooth reference can favour smooth methods. Later years of the Mexico City holiday calendar are projected.</li>
          <li>The same curve projects floating payments and discounts cash flows. Extrapolation outside the calibrated range is unsupported.</li>
          <li>Repricing establishes fit within the project’s model. External vendor benchmarking and observed-market validation are outside the study.</li>
          <li>Quote-to-curve sensitivities measure changes in rates. Monetary DV01, portfolio P&amp;L and hedge effectiveness would require separate valuation and exposure analysis.</li>
          <li>The public exhibits are a curated selection from a research implementation. The full execution snapshot and production controls are outside this release.</li>
        </ul>
        <p class="curve-links"><a href="${docs}assumptions_limitations.md">Assumptions and limitations</a><a href="${docs}integration_contract.md">Downstream integration contract</a></p>
      </div>
    </section>

    <section class="content-section curve-full" id="workbook" aria-labelledby="workbook-title">
      <div class="curve-section-intro">
        <h2 id="workbook-title">Curve analytics workbook</h2>
        <p>Explore the six Excel sheets in your browser. The charts and tables use the same saved results as the downloadable workbook.</p>
      </div>
      ${renderWorkbook(download)}
    </section>

    <section class="content-section" id="artifacts" aria-labelledby="artifacts-title">
      <h2 id="artifacts-title">Data &amp; reproducibility</h2>
      <div>
        <p>Source CSVs retain their original precision. Par quotes and continuous zero rates are annual decimals.</p>
        <p class="curve-links curve-downloads">
          ${files([
            ['input_quotes.csv', 'Input quotes (CSV)'], ['curve_nodes.csv', 'Curve nodes (CSV)'],
            ['quote_repricing.csv', 'Independent repricing (CSV)'],
            ['three_method_global_recovery.csv', 'Forward recovery (CSV)'],
            ['global_sensitivity_summary.csv', 'Quote sensitivity (CSV)'],
            ['forward_sensitivity_locality.csv', 'Sensitivity locality (CSV)'],
            ['forward_sensitivity_heatmap_scale_diagnostics.csv', 'Heatmap scale (CSV)'],
          ])}
        </p>
        <p class="curve-links"><a href="${docs}evidence/index.md">Evidence index and claims</a><a href="${docs}evidence/reproduce.md">Reproduction guide</a><a href="${source}">Python implementation on GitHub</a></p>
      </div>
    </section>
  </div>
</div>
<script src="/assets/js/curve-workbook.js?v=20261207" defer></script>`);
}
