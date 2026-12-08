import { locality, maxError, methodology, methods, nodes, passCount, quotes, repricing, risk } from './yield-curve-evidence.mjs';

export const workbook = 'MXN_Interest_Rate_Curve_Analytics.xlsx';
export const tolerance = 0.01;
export const formats = { rate: '0.0000%', df: '0.000000', number: '0.000', error: '0.00E+00', share: '0.00%' };
const reference = methodology[0].reference_date;
const years = (date) => (Date.parse(date) - Date.parse(reference)) / 86400000 / 360;
const num = Number;
const sheet = (id, name, title, note, widths, headings, rows, formats, charts = []) =>
  ({ id, name, title, note, widths, headings, rows, formats, charts });

export const overview = {
  note: 'F-TIIE OIS · Controlled synthetic experiment · Effective date 18 September 2026',
  controls: [
    ['Inputs imported', quotes.length],
    ['Imported PASS entries', passCount],
    ['Maximum absolute error (bp)', maxError],
    ['Project PASS tolerance (bp)', tolerance],
  ],
  notes: [
    ['How to read the workbook', 'Input quotes, nodes, repricing and experiment metrics are saved Python outputs. Excel formulas calculate the first three summary controls.'],
    ['Calibration and conventions', 'Simultaneous calibration with natural cubic interpolation of continuous zero rates. Final OIS payment dates define the curve pillars.'],
    ['Scope', 'Synthetic quotes, projected MXMC holidays, ACT/360 and one curve for projection and discounting. Repricing is internal. External vendor and observed-market benchmarks are outside the study.'],
    ['Risk units', 'Central quote shocks are ±1 bp. Sensitivities are bp of rate response per bp of quote change. Monetary DV01, P&L and hedge effectiveness require separate analysis.'],
    ['Data provenance', 'LuisGCanales/financial-implementations · revision d417418bb8f36f3b8df6d167a8aa08ee4d172556 · fixed-income/yield-curves/evidence/c03'],
    ['Figures and source links', 'https://luisgcanales.github.io/implementations/yield-curve/'],
  ],
};

const maturity = 'ACT/360 years from effective date';
const tenor = 'Shocked tenor (category spacing)';
const localityByShock = new Map(locality.map((row) => [row.method + ':' + row.shock_tenor, row]));
const methodList = Object.keys(methods);
const shortMethod = ['Log-linear DF', 'Linear zero', 'Cubic zero'];
const riskSeries = (col) => methodList.map((method, index) => ({
  col, name: shortMethod[index], start: risk.findIndex(row => row.method === method),
  count: quotes.length,
}));
const plot = (type, title, x, xLabel, yLabel, series, bounds) => ({ type, title, x, xLabel, yLabel, series, bounds });
const one = (col, name) => [{ col, name }];

export const dataSheets = [
  sheet('inputs', 'Inputs', 'Synthetic F-TIIE OIS input quotes',
    'Source: valuation/input_quotes.csv. Par quotes are annualised. Maturity is contractual and measured from the effective date.',
    [90, 130, 165, 155, 125], ['Tenor', 'Trade date (ISO)', 'Contractual maturity (ISO)', 'Input par rate', 'Maturity (ACT/360 years)'],
    quotes.map(r => [r.tenor, r.trade_date, r.contractual_maturity_date, num(r.par_rate), years(r.contractual_maturity_date)]),
    { 3: 'rate', 4: 'number' },
    [plot('scatter', 'OIS par quotes by contractual maturity', 4, maturity, 'Annualised par rate (%)', one(3, 'OIS par rate'), [0.06, 0.085])]),
  sheet('nodes', 'Curve nodes', 'Calibrated natural cubic curve nodes',
    'Source: valuation/curve_nodes.csv. Pillars are final payments. Discount factors are dimensionless. Zero rates are annualised and continuously compounded.',
    [85, 145, 145, 150, 125], ['Tenor', 'Final payment (ISO)', 'Discount factor', 'Continuous zero rate', 'Pillar (ACT/360 years)'],
    nodes.map(r => [r.tenor, r.pillar_date, num(r.discount_factor), num(r.continuous_zero_rate), years(r.pillar_date)]),
    { 2: 'df', 3: 'rate', 4: 'number' },
    [plot('scatter', 'Continuous zero rates at curve pillars', 4, maturity, 'Annualised zero rate (%)', one(3, 'Continuous zero rate'), [0.06, 0.085]),
     plot('scatter', 'Discount factors at curve pillars', 4, maturity, 'Discount factor', one(2, 'Discount factor'), [0, 1])]),
  sheet('repricing', 'Repricing', 'Independent OIS repricing',
    'Source: valuation/quote_repricing.csv. Error is model par rate minus input. The vertical scale spans the internal ±0.01 bp PASS tolerance.',
    [90, 145, 145, 130, 110], ['Tenor', 'Input par rate', 'Repriced par rate', 'Signed error (bp)', 'Saved status'],
    repricing.map(r => [r.tenor, num(r.input_quote), num(r.repriced_quote), num(r.error_bp), r.status]),
    { 1: 'rate', 2: 'rate', 3: 'error' },
    [plot('line', 'Signed repricing errors on the PASS scale', 0, 'Instrument tenor (category spacing)', 'Error (bp)', one(3, 'Signed error'), [-tolerance, tolerance])]),
  sheet('interpolation', 'Interpolation', 'Interpolation and forward recovery',
    'Source: methodology/three_method_global_recovery.csv. Simultaneous calibration on the same quotes, compared with the smooth synthetic reference.',
    [248, 145, 125, 135, 135, 145], ['Interpolation', 'Max quote error (bp)', 'Zero RMSE (bp)', '28D forward RMSE (bp)', '28D forward MAE (bp)', 'Max 28D forward error (bp)'],
    methodology.map(r => [methods[r.method], num(r.max_repricing_error_bp), num(r.zero_rmse_bp), num(r.forward_28d_rmse_bp), num(r.forward_28d_mae_bp), num(r.forward_28d_max_abs_error_bp)]),
    { 1: 'error', 2: 'number', 3: 'number', 4: 'number', 5: 'number' },
    [plot('bar', '28-day forward recovery RMSE', 0, 'Interpolation', 'Forward RMSE (bp)', one(3, 'Forward RMSE'), [0, 6])]),
  sheet('sensitivity', 'Quote sensitivity', 'Quote shock diagnostics and locality',
    'Sources: global/global_sensitivity_summary.csv and locality/forward_sensitivity_locality.csv. Locality is the sampled absolute response share within ±2 ACT/360 years of the shock pillar.',
    [240, 105, 125, 140, 147, 125, 133], ['Interpolation', 'Shocked tenor', 'Quote bump (bp)', '28D forward RMSE (bp/bp)', 'Peak abs. response (bp/bp)', 'Peak date (ISO)', 'Abs. mass within ±2Y'],
    risk.map(r => [methods[r.method], r.shock_tenor, num(r.bump_bp), num(r.forward_sensitivity_rmse_bp_per_bp), num(r.forward_max_abs_sensitivity_bp_per_bp), r.forward_max_abs_sensitivity_date, num(localityByShock.get(r.method + ':' + r.shock_tenor).sensitivity_mass_within_2y)]),
    { 3: 'number', 4: 'number', 6: 'share' },
    [plot('line', 'Peak absolute 28-day forward response', 1, tenor, 'Peak response (bp/bp)', riskSeries(4), [0, 25]),
     plot('line', 'Share of absolute response near each shock', 1, tenor, 'Absolute share within ±2 years (%)', riskSeries(6), [0, 1])]),
];
