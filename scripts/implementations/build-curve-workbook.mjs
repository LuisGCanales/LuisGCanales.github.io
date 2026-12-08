import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SpreadsheetFile, Workbook } from '@oai/artifact-tool';

const root = resolve(process.argv[2] || fileURLToPath(new URL('../..', import.meta.url)));
const { dataSheets, formats, overview: workbookOverview, workbook } = await import(
  pathToFileURL(join(root, 'scripts/implementations/curve-workbook-data.mjs')).href
);
const output = join(root, 'assets/implementations/yield-curve', workbook);
const book = Workbook.create();
const overview = book.worksheets.add('Overview');
const sheets = dataSheets.map(({ name }) => book.worksheets.add(name));

function title(sheet, name, note, widths) {
  sheet.showGridLines = false;
  sheet.tabColor = '#17324A';
  widths.forEach((width, column) => { sheet.getRangeByIndexes(0, column, 1, 1).format.columnWidthPx = width; });
  const headline = sheet.getRangeByIndexes(0, 0, 1, widths.length);
  headline.merge();
  sheet.getRange('A1').values = [[name]];
  headline.format.fill = '#17324A';
  headline.format.font = { name: 'Arial', bold: true, color: '#FFFFFF', size: 17 };
  headline.format.rowHeight = 32;
  const context = sheet.getRangeByIndexes(1, 0, 1, widths.length);
  context.merge();
  sheet.getRange('A2').values = [[note]];
  context.format.font = { name: 'Arial', color: '#41566A', italic: true, size: 10 };
  context.format.wrapText = true;
  context.format.rowHeight = 33;
}

function data(sheet, headings, rows, formats = {}) {
  const range = sheet.getRangeByIndexes(3, 0, rows.length + 1, headings.length);
  range.values = [headings, ...rows];
  range.format.font = { name: 'Arial', size: 10, color: '#172B3A' };
  range.format.rowHeight = 20;
  range.format.verticalAlignment = 'center';
  const header = range.getRow(0);
  header.format.fill = '#22435D';
  header.format.font = { name: 'Arial', bold: true, color: '#FFFFFF', size: 10 };
  header.format.wrapText = true;
  header.format.rowHeight = 32;
  rows.forEach((_, index) => {
    if (index % 2 === 0) range.getRow(index + 1).format.fill = '#EEF3F7';
  });
  for (const [column, style] of Object.entries(formats)) {
    sheet.getRangeByIndexes(4, Number(column), rows.length, 1).setNumberFormat(style);
  }
  sheet.freezePanes.freezeRows(4);
}

title(overview, 'MXN Interest Rate Curve Analytics', workbookOverview.note, [250, 160, 150, 145]);
overview.getRange('A4:B8').values = [
  ['Repricing control', 'Result'],
  ...workbookOverview.controls.map(([label, value], index) => [label, index === 3 ? value : null]),
];
overview.getRange('A4:D4').format.fill = '#22435D';
overview.getRange('A4:D4').format.font = { name: 'Arial', bold: true, color: '#FFFFFF' };
overview.getRange('A5:B8').format.fill = '#EEF3F7';
overview.getRange('A4:D8').format.rowHeight = 21;
const last = 4 + dataSheets.find(({ id }) => id === 'repricing').rows.length;
overview.getRange('B5:B7').formulas = [
  [`=COUNT(Inputs!D5:D${4 + workbookOverview.controls[0][1]})`],
  [`=COUNTIF(Repricing!E5:E${last},"PASS")`],
  [`=MAX(MAX(Repricing!D5:D${last}),-MIN(Repricing!D5:D${last}))`],
];
overview.getRange('B7').setNumberFormat(formats.error);
overview.getRange('B8').setNumberFormat('0.00');

workbookOverview.notes.forEach(([label, body], index) => {
  const row = index + 10;
  overview.getRange(`A${row}`).values = [[label]];
  overview.getRange(`A${row}`).format.font = { name: 'Arial', color: '#17324A', bold: true };
  overview.getRange(`B${row}:D${row}`).merge();
  overview.getRange(`B${row}`).values = [[body]];
  overview.getRange(`B${row}:D${row}`).format.wrapText = true;
  overview.getRange(`A${row}:D${row}`).format.rowHeight = 46;
  overview.getRange(`A${row}:D${row}`).format.verticalAlignment = 'center';
  if (index % 2 === 0) overview.getRange(`A${row}:D${row}`).format.fill = '#EEF3F7';
});

const palette = ['#345F85', '#9D5C2E', '#327262'];

function addChart(sheet, definition, plot, index) {
  const { rows, headings, formats: columnFormats } = definition;
  const { type, title, x, xLabel, yLabel, series, bounds } = plot;
  const count = series[0].count;
  const range = (column, start = 0) => count
    ? sheet.getRangeByIndexes(4 + start, column, count, 1)
    : sheet.getRangeByIndexes(3, column, rows.length + 1, 1);
  const chart = sheet.charts.add(type, [
    range(x), ...series.map(({ col, start }) => range(col, start)),
  ]);
  chart.title = title;
  chart.hasLegend = series.length > 1;
  chart.xAxis = { axisType: type === 'scatter' ? 'valueAxis' : 'textAxis' };
  chart.yAxis = {
    min: bounds[0], max: bounds[1],
    numberFormatCode: ['rate', 'share'].includes(columnFormats[series[0].col]) ? '0.0%' : '0.###',
    numberFormatSourceLinked: false,
  };
  chart.xAxis.title.text = xLabel;
  chart.yAxis.title.text = yLabel;
  series.forEach(({ name }, i) => {
    chart.series.items[i].name = name;
    chart.applySeriesStyle(i, {
      fill: palette[i],
      ...(type === 'bar' ? {} : { stroke: { fill: palette[i], width: 2 }, marker: { symbol: ['circle', 'diamond', 'square'][i], size: 4, fill: palette[i] } }),
    });
  });
  const left = String.fromCharCode(65 + headings.length + 1);
  const right = String.fromCharCode(65 + headings.length + 13);
  const top = 4 + 19 * index;
  chart.setPosition(left + top, right + (top + 17));
}

dataSheets.forEach((definition, i) => {
  const sheet = sheets[i];
  title(sheet, definition.title, definition.note, definition.widths);
  const columnFormats = Object.fromEntries(Object.entries(definition.formats).map(([col, type]) => [col, formats[type]]));
  data(sheet, definition.headings, definition.rows, columnFormats);
  definition.charts.forEach((plot, index) => addChart(sheet, definition, plot, index));
});

book.recalculate();
if (overview.getRange('B5:B7').values.flat().some((value, index) =>
  value !== workbookOverview.controls[index][1]
)) throw new Error('Workbook control totals differ from saved evidence.');

const previewDir = process.argv[3];
if (previewDir) {
  await mkdir(previewDir, { recursive: true });
  for (const sheet of [overview, ...sheets]) {
    const preview = await book.render({ sheetName: sheet.name, autoCrop: 'all', scale: 1, format: 'png' });
    await writeFile(join(previewDir, sheet.name + '.png'), new Uint8Array(await preview.arrayBuffer()));
  }
}

const staging = await mkdtemp(join(tmpdir(), 'curve-xlsx-'));
try {
  const stagedWorkbook = join(staging, basename(output));
  const xlsx = await SpreadsheetFile.exportXlsx(book);
  await xlsx.save(stagedWorkbook);
  await copyFile(stagedWorkbook, output);
} finally {
  await rm(staging, { recursive: true, force: true });
}
