import { assetPath, curvePath, recoveryFigure, quotes } from '../implementations/yield-curve-evidence.mjs';

export const marketsContext = {
  id: 'markets',
  path: '/markets/',
  label: 'Global Markets',
  returnLabel: 'Return to Global Markets Profile',
  cv: '/assets/docs/Luis_Canales_Global_Markets_CV.pdf',
  footerCopy: 'Macro-finance, FX, rates and derivatives.',
};

export function renderMarkets({ layout, email, projectCards, projects }, context = marketsContext) {
  const curve = curvePath + '?from=' + context.id;
  const researchSummaries = {
    '/work/usdmxn/': 'How much of a peso move reflects the broad dollar, relative rates or local developments? The public study uses the November episode to frame the question and examine competing explanations.',
    '/work/mexican-derivatives-regulation/': 'How do clearing, margin rules and market access shape liquidity and risk transfer? The public study lays out the institutional framework and working hypotheses.',
  };
  const research = projects.map((project) => ({
    ...project,
    href: project.href + '?from=' + context.id,
    description: researchSummaries[project.href],
  }));

  return layout({
    title: 'Global Markets — Luis Canales',
    description: 'Luis Canales on Global Markets. Selected work in macro-finance, FX, rates and derivatives, with market and professional experience.',
    path: context.path,
    image: '/assets/images/og-home.jpg',
    robots: 'noindex, follow',
    socialSiteName: 'Luis Canales — Global Markets',
    styleVersion: '20261207-markets',
  }, 'home', `<div class="markets-page">
  <section class="hero markets-hero" aria-labelledby="markets-title">
    <div class="shell markets-hero-grid">
      <div>
        <p class="eyebrow">Global Markets</p>
        <h1 id="markets-title">Luis Canales</h1>
        <p class="positioning">Macro-Finance · FX &amp; Rates · Derivatives</p>
        <p class="hero-summary">I study what moves currencies and rates, how market structure shapes risk transfer, and how those conditions feed into pricing and exposure decisions. My background combines independent markets research, financial modelling and quantitative consulting.</p>
        <div class="hero-actions">
          <a class="button" href="#selected-work">Explore selected work</a>
          <a class="button button-secondary" href="${context.cv}" target="_blank" rel="noopener">View Global Markets CV</a>
        </div>
      </div>
      <figure class="portrait-frame markets-portrait">
        <img class="hero-portrait" src="/assets/images/luis-canales.jpg" alt="Portrait of Luis Canales" width="800" height="800" fetchpriority="high">
      </figure>
    </div>
  </section>

  <section class="section" id="selected-work" aria-labelledby="markets-research">
    <div class="shell">
      <div class="section-head">
        <h2 id="markets-research">Market perspectives</h2>
        <p>Interpreting moves across markets starts with the economic backdrop, the relevant comparison and the risks that could change the view. Market structure helps explain how those risks can be traded or transferred.</p>
      </div>
      ${projectCards(research)}
    </div>
  </section>

  <section class="section" aria-labelledby="markets-rates">
    <div class="shell">
      <div class="section-head">
        <h2 id="markets-rates">Financial products &amp; analytics</h2>
        <p>To assess a trade or hedge, I start with the exposure and cash flows, then test the pricing inputs, product conventions and sensitivity to market moves.</p>
      </div>
      <div class="markets-evidence-grid">
        <a class="markets-preview" href="${curve}">
          <figure>
            <img src="${assetPath + recoveryFigure}" alt="Comparison of three calibrated 28-day forward curves with a known synthetic reference" width="1980" height="1078" loading="lazy">
            <figcaption>
              <span class="kicker">Financial implementation · Synthetic data</span>
              <strong>MXN interest-rate curve construction</strong>
              <p>Three methods fit ${quotes.length} F-TIIE swap quotes. The study shows where their implied forwards and rate sensitivities diverge.</p>
            </figcaption>
          </figure>
        </a>
        <article class="markets-related">
          <h3>Fixed-income valuation &amp; risk</h3>
          <p>In an independent project in development, I implemented pricing for CETES, Bonos M and F-TIIE swaps, including bond duration, DV01 and convexity, and swap par rates. The work uses controlled synthetic and illustrative inputs.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="section" id="professional-execution" aria-labelledby="markets-execution">
    <div class="shell section-head">
      <h2 id="markets-execution">Market &amp; professional experience</h2>
      <div class="markets-copy">
        <p><strong>4th place · MexDer Challenge 2026</strong><br>I placed fourth among more than 1,500 registered participants in Grupo BMV’s simulated futures competition. I monitored market conditions and exposures while managing USD/MXN and S&amp;P/BMV IPC futures across maturities.</p>
        <p><strong>Quantitative Research Consultant · DXANDI</strong><br>I took responsibility for methodology, modelling, validation and delivery across approximately 20 engagements. I investigated data and model discrepancies and explained findings and limitations to multidisciplinary stakeholders.</p>
        <p><strong>Financial preparation</strong><br>I’m completing a B.Sc. in Mathematics at UNAM, with expected graduation in May 2027. My training includes derivatives, risk management and portfolio optimisation. In coursework, I implemented option-pricing methods and studied Greek sensitivities.</p>
      </div>
    </div>
  </section>

  <section class="section" id="about" aria-labelledby="markets-about">
    <div class="shell section-head">
      <h2 id="markets-about">Professional direction</h2>
      <div class="markets-copy">
        <p>I’m pursuing trading and structuring roles in institutional markets, with a focus on FX and rates products, how they are priced and how their exposures are managed.</p>
        <div class="inline-actions"><a class="button button-secondary" href="mailto:${email}">Get in touch</a></div>
      </div>
    </div>
  </section>
</div>`, context);
}
