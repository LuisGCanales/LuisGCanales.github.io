import { dataSheets, overview } from './curve-workbook-data.mjs';

function escape(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

const numericFormats = {
  rate: value => (value * 100).toFixed(4) + '%',
  share: value => (value * 100).toFixed(2) + '%',
  df: value => value.toFixed(6),
  number: value => value.toFixed(3),
  error: value => value.toExponential(2),
};

export function curveTable(caption, headings, rows, formats = {}, wide = true) {
  return `<div class="curve-table-wrap${wide ? ' curve-table-wide' : ''}" role="region" aria-label="${escape(caption)}" tabindex="0">
    <table class="curve-table">
      <caption>${escape(caption)}</caption>
      <thead><tr>${headings.map(label => `<th scope="col">${escape(label)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${escape(label)}</th>${cells.map((value, i) => {
        const formatter = numericFormats[formats[i + 1]];
        return formatter
          ? `<td><data value="${value}" title="${value}">${formatter(value)}</data></td>`
          : `<td>${escape(value)}</td>`;
      }).join('')}</tr>`).join('')}</tbody>
    </table>
  </div>`;
}

function renderChart(sheet, chart) {
  const { title, x, xLabel, yLabel, type, bounds, series } = chart;
  const [low, high] = bounds;
  const [left, right, top, bottom] = [64, 637, 16, 193];
  const isScatter = type === 'scatter';
  const isBar = type === 'bar';
  const xValues = sheet.rows.slice(0, series[0].count ?? sheet.rows.length).map(row => row[x]);
  const y = value => (bottom - (value - low) / (high - low) * (bottom - top)).toFixed(2);
  const position = i => {
    const share = isScatter ? xValues[i] / 32 : isBar ? (i + 0.5) / xValues.length : i / (xValues.length - 1);
    return (left + share * (right - left)).toFixed(2);
  };
  const formatTick = ['rate', 'share'].includes(sheet.formats[series[0].col])
    ? value => (value * 100).toFixed(sheet.formats[series[0].col] === 'rate' ? 2 : 0) + '%'
    : value => Number(value.toFixed(3));
  const ticks = Array.from({ length: 5 }, (_, i) => low + (high - low) * i / 4);
  const grid = ticks.map(value => `<line x1="${left}" x2="${right}" y1="${y(value)}" y2="${y(value)}"${Math.abs(value) < 1e-15 ? ' class="workbook-zero"' : ''}/><text x="${left - 8}" y="${y(value)}" dy=".34em" text-anchor="end">${formatTick(value)}</text>`).join('');
  const ticksX = isScatter ? [0, 5, 10, 15, 20, 25, 30].map(value => [value, left + value / 32 * (right - left)]) :
    xValues.map((value, i) => [isBar ? ['Log-linear DF', 'Linear zero', 'Cubic zero'][i] : value, position(i)]);
  const axisLabels = ticksX.map(([value, px], i) =>
    `<text x="${px}" y="${bottom + 22}" text-anchor="middle"${!isBar && !isScatter && i % 2 === 1 ? ' class="workbook-minor-tick"' : ''}>${escape(value)}</text>`
  ).join('');
  const marks = series.map(({ col, start = 0, count = sheet.rows.length, name }, index) => {
    const points = sheet.rows.slice(start, start + count).map((row, i) => {
      const px = position(i);
      const value = row[col];
      const py = y(value);
      const label = escape(`${name} · ${xValues[i]} · ${value}`);
      return { px, py, value, label };
    });
    const stroke = isScatter || isBar ? '' : `<polyline points="${points.map(({ px, py }) => px + ',' + py).join(' ')}"/>`;
    return `<g class="workbook-series-${index}">${stroke}${points.map(({ px, py, value, label }) =>
      isBar
        ? `<rect x="${Number(px) - 28}" y="${py}" width="56" height="${bottom - Number(py)}" data-value="${value}"><title>${label}</title></rect>`
        : `<circle cx="${px}" cy="${py}" r="${isScatter ? 3.8 : 3}" data-value="${value}"><title>${label}</title></circle>`
    ).join('')}</g>`;
  }).join('');
  const key = series.length > 1 ? `<ul class="workbook-legend">${series.map(({ name }, i) =>
    `<li class="workbook-series-${i}">${escape(name)}</li>`).join('')}</ul>` : '';
  return `<figure class="workbook-chart">
    <figcaption><strong>${escape(title)}</strong><span>${escape(yLabel)}</span></figcaption>
    <div class="workbook-chart-scroll" tabindex="0" role="region" aria-label="${escape(title)}">
      <svg viewBox="0 0 660 247" role="img" aria-label="${escape(title)}. Exact values are available in the table.">
        ${grid}${axisLabels}${marks}
        <text x="350" y="240" text-anchor="middle">${escape(xLabel)}</text>
      </svg>
    </div>${key}
  </figure>`;
}

export function renderWorkbook(download) {
  const overviewRows = overview.controls.map(([label, value]) => `<dt>${label}</dt><dd><data value="${value}">${label.startsWith('Maximum') ? value.toExponential(2) : value}</data></dd>`).join('');
  const sheets = [{ id: 'overview', name: 'Overview' }, ...dataSheets];
  return `<div class="workbook-view" data-workbook-view>
    <div class="workbook-bar">
      <nav aria-label="Workbook sheets" data-sheet-tabs>${sheets.map(({ id, name }) =>
        `<a id="tab-${id}" href="#sheet-${id}">${name}</a>`).join('')}</nav>
      ${download}
    </div>
    <div class="workbook-panel" id="sheet-overview" data-sheet-panel>
      <h3>Overview</h3>
      <p>${overview.note}</p>
      <dl class="workbook-controls">${overviewRows}</dl>
      <dl class="workbook-notes">${overview.notes.slice(0, -1).map(([label, body]) =>
        `<dt>${escape(label)}</dt><dd>${escape(body)}</dd>`).join('')}</dl>
    </div>
    ${dataSheets.map(sheet => `<div class="workbook-panel" id="sheet-${sheet.id}" data-sheet-panel>
      <h3>${sheet.title}</h3>
      <p>${escape(sheet.note)}</p>
      <div class="workbook-charts">${sheet.charts.map(chart => renderChart(sheet, chart)).join('')}</div>
      ${curveTable(sheet.name, sheet.headings, sheet.rows, sheet.formats)}
    </div>`).join('')}
  </div>`;
}
