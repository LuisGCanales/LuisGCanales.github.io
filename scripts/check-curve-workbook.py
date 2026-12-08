"""Check the saved XLSX and generated viewer against the shared evidence model."""
import json
import math
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
MODEL = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "-e",
     "import * as model from './scripts/implementations/curve-workbook-data.mjs'; console.log(JSON.stringify(model));"],
    cwd=ROOT,
))


def equal(actual, expected):
    if isinstance(expected, (int, float)):
        assert math.isclose(float(actual), expected, rel_tol=1e-13, abs_tol=1e-23), (actual, expected)
    else:
        assert actual == expected, (actual, expected)


class Viewer(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sheet = None
        self.tables = {}
        self.plots = {}
        self.row = None
        self.cell = None
        self.cell_value = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "data-sheet-panel" in attrs:
            self.sheet = attrs["id"].removeprefix("sheet-")
            self.tables[self.sheet] = []
            self.plots[self.sheet] = []
        if self.sheet and tag == "tr":
            self.row = []
        if self.row is not None and tag in ("td", "th"):
            self.cell = ""
            self.cell_value = None
        if tag == "data" and self.cell is not None:
            self.cell_value = attrs["value"]
        if self.sheet and tag == "svg":
            self.plots[self.sheet].append([])
        if self.sheet and tag in ("circle", "rect") and "data-value" in attrs:
            self.plots[self.sheet][-1].append(attrs["data-value"])

    def handle_data(self, data):
        if self.cell is not None:
            self.cell += data

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None:
            self.row.append(self.cell_value if self.cell_value is not None else self.cell.strip())
            self.cell = None
        if tag == "tr" and self.row is not None:
            self.tables[self.sheet].append(self.row)
            self.row = None


def check_grid(actual, expected):
    assert len(actual) == len(expected), (len(actual), len(expected))
    for observed, reference in zip(actual, expected):
        assert len(observed) == len(reference)
        for actual_cell, expected_cell in zip(observed, reference):
            equal(actual_cell, expected_cell)


def column(index):
    return chr(ord("A") + index)


def binding(sheet, col, start, count):
    letter = column(col)
    return f"'{sheet}'!${letter}${start + 5}:${letter}${start + 4 + count}"


visitor = Viewer()
visitor.feed((ROOT / "implementations/yield-curve/index.html").read_text())
path = ROOT / "assets/implementations/yield-curve" / MODEL["workbook"]
with ZipFile(path) as workbook:
    assert workbook.testzip() is None
    workbook_xml = ET.fromstring(workbook.read("xl/workbook.xml"))
    assert [node.get("name") for node in workbook_xml.findall(".//{*}sheet")] == [
        "Overview", *(sheet["name"] for sheet in MODEL["dataSheets"])]
    shared = ET.fromstring(workbook.read("xl/sharedStrings.xml"))
    strings = ["".join(node.text or "" for node in item.iterfind(".//{*}t")) for item in shared]

    def cells(sheet_index):
        xml = ET.fromstring(workbook.read(f"xl/worksheets/sheet{sheet_index}.xml"))
        result = {}
        for cell in xml.findall(".//{*}sheetData/{*}row/{*}c"):
            value = cell.findtext("{*}v")
            if value is not None:
                result[cell.get("r")] = strings[int(value)] if cell.get("t") == "s" else value
        return result, xml

    overview_cells, overview_xml = cells(1)
    for i, (_, value) in enumerate(MODEL["overview"]["controls"], start=5):
        equal(overview_cells[f"B{i}"], value)
    assert len(overview_xml.findall(".//{*}f")) == 3

    chart_names = [name for name in workbook.namelist() if re.search(r"/charts/chart[0-9]+\.xml$", name)]
    chart_names.sort(key=lambda name: int(re.search(r"chart(\d+)\.xml$", name)[1]))
    assert len(chart_names) == 7
    chart_files = iter(chart_names)
    for index, sheet in enumerate(MODEL["dataSheets"], start=2):
        sheet_cells, _ = cells(index)
        reference = [sheet["headings"], *sheet["rows"]]
        saved_rows = [[sheet_cells.get(f"{column(i)}{j}") for i in range(len(row))]
                      for j, row in enumerate(reference, start=4)]
        check_grid(saved_rows, reference)
        check_grid(visitor.tables[sheet["id"]], reference)
        for chart, web_values in zip(sheet["charts"], visitor.plots[sheet["id"]], strict=True):
            xml = ET.fromstring(workbook.read(next(chart_files)))
            assert [float(axis.get("val")) for axis in xml.findall(".//{*}valAx/{*}scaling/{*}min")][-1] == chart["bounds"][0]
            assert [float(axis.get("val")) for axis in xml.findall(".//{*}valAx/{*}scaling/{*}max")][-1] == chart["bounds"][1]
            actual_series = xml.findall(".//{*}ser")
            assert len(actual_series) == len(chart["series"])
            plotted = []
            for entry, expected in zip(actual_series, chart["series"]):
                start = expected.get("start", 0)
                count = expected.get("count", len(sheet["rows"]))
                references = [item.text for item in entry.findall(".//{*}f")]
                assert references == [
                    binding(sheet["name"], chart["x"], 0, count),
                    binding(sheet["name"], expected["col"], start, count),
                ], references
                if chart["type"] == "scatter":
                    assert entry.find(".//{*}xVal/{*}numRef") is not None
                values = [row[expected["col"]] for row in sheet["rows"][start:start + count]]
                linked_cells = [sheet_cells[f"{column(expected['col'])}{row + 5}"]
                                for row in range(start, start + count)]
                check_grid([linked_cells], [values])
                plotted.extend(values)
            check_grid([web_values], [plotted])

print("Curve workbook checks passed: six sheets, controls, seven linked chart ranges, exact web cells and plots.")
