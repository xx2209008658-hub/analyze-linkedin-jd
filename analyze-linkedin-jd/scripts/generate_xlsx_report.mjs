#!/usr/bin/env node

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const columns = [
  ["job_id", "Job ID"],
  ["status", "Status"],
  ["skip_reason", "Skip Reason"],
  ["job_title", "Job Title"],
  ["company", "Company"],
  ["location", "Location"],
  ["salary", "Salary"],
  ["salary_source", "Salary Source"],
  ["salary_confidence", "Salary Confidence"],
  ["salary_notes", "Salary Notes"],
  ["work_mode", "Work Mode"],
  ["seniority", "Seniority"],
  ["employment_type", "Employment Type"],
  ["deadline", "Deadline"],
  ["deadline_source", "Deadline Source"],
  ["deadline_confidence", "Deadline Confidence"],
  ["posting_status", "Posting Status"],
  ["status_source", "Status Source"],
  ["status_confidence", "Status Confidence"],
  ["last_verified_at", "Last Verified At"],
  ["availability_notes", "Availability Notes"],
  ["fit_score", "Fit Score"],
  ["recommendation", "Recommendation"],
  ["role_type", "Role Type"],
  ["must_have", "Must Have"],
  ["nice_to_have", "Nice To Have"],
  ["inferred_signals", "Inferred Signals"],
  ["match_points", "Match Points"],
  ["gaps", "Gaps"],
  ["application_advice", "Application Advice"],
  ["resume_bullet_directions", "Resume Bullet Directions"],
  ["networking_angles", "Networking Angles"],
  ["notes", "Notes"],
  ["source_url", "Source URL"],
];

const usage = `Usage:
  node scripts/generate_xlsx_report.mjs <input.json> <output.xlsx>
  node scripts/generate_xlsx_report.mjs - <output.xlsx>

Input JSON may be an array of job records or an object with a "jobs" array.`;

function main() {
  const [, , inputPath, outputPath] = process.argv;
  if (!inputPath || !outputPath || inputPath === "--help" || inputPath === "-h") {
    console.log(usage);
    process.exit(inputPath ? 0 : 1);
  }

  const raw = inputPath === "-" ? readStdin() : readFileSync(inputPath, "utf8");
  const parsed = JSON.parse(raw);
  const jobs = Array.isArray(parsed) ? parsed : parsed.jobs;
  if (!Array.isArray(jobs)) {
    throw new Error('Input JSON must be an array or an object with a "jobs" array.');
  }

  const rows = jobs.map((job, index) => normalizeJob(job, index));
  const workbook = buildWorkbook(rows);
  writeFileSync(outputPath, workbook);
  console.log(`Wrote ${rows.length} rows to ${resolve(outputPath)}`);
}

function readStdin() {
  return readFileSync(0, "utf8");
}

function normalizeJob(job, index) {
  const record = { ...job };
  if (!record.job_id) record.job_id = String(index + 1);
  if (!record.status) record.status = record.skip_reason ? "skipped" : "analyzed";
  return record;
}

function buildWorkbook(rows) {
  const hyperlinks = [];
  const rowXml = [];
  rowXml.push(buildRow(1, columns.map(([, label]) => label), { header: true }));

  rows.forEach((record, rowIndex) => {
    const excelRow = rowIndex + 2;
    const values = columns.map(([field]) => valueForCell(record[field]));
    rowXml.push(buildRow(excelRow, values, { record, hyperlinks }));
  });

  const range = `A1:${columnName(columns.length)}${Math.max(rows.length + 1, 1)}`;
  const sheetXml = worksheetXml(rowXml.join(""), hyperlinks, range);
  const files = {
    "[Content_Types].xml": contentTypesXml(),
    "_rels/.rels": rootRelsXml(),
    "docProps/core.xml": corePropsXml(),
    "docProps/app.xml": appPropsXml(),
    "xl/workbook.xml": workbookXml(),
    "xl/_rels/workbook.xml.rels": workbookRelsXml(),
    "xl/styles.xml": stylesXml(),
    "xl/worksheets/sheet1.xml": sheetXml,
  };

  if (hyperlinks.length) {
    files["xl/worksheets/_rels/sheet1.xml.rels"] = sheetRelsXml(hyperlinks);
  }

  return zipStore(files);
}

function valueForCell(value) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(valueForCell).filter(Boolean).join("; ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function buildRow(rowNumber, values, options = {}) {
  const cells = values.map((value, colIndex) => {
    const ref = `${columnName(colIndex + 1)}${rowNumber}`;
    const isNumeric = value !== "" && /^-?\d+(\.\d+)?$/.test(value) && columns[colIndex]?.[0] === "fit_score";
    const isSourceUrl = columns[colIndex]?.[0] === "source_url" && /^https?:\/\//i.test(value);
    let style = "";
    if (options.header) style = ' s="1"';
    if (isSourceUrl) style = ' s="2"';

    if (isSourceUrl && options.hyperlinks) {
      const id = `rId${options.hyperlinks.length + 1}`;
      options.hyperlinks.push({ id, ref, target: value });
    }

    if (isNumeric) return `<c r="${ref}"${style}><v>${xmlEscape(value)}</v></c>`;
    return `<c r="${ref}" t="inlineStr"${style}><is><t>${xmlEscape(value)}</t></is></c>`;
  });
  return `<row r="${rowNumber}">${cells.join("")}</row>`;
}

function columnName(index) {
  let name = "";
  while (index > 0) {
    index -= 1;
    name = String.fromCharCode(65 + (index % 26)) + name;
    index = Math.floor(index / 26);
  }
  return name;
}

function worksheetXml(sheetData, hyperlinks, range) {
  const hyperlinkXml = hyperlinks.length
    ? `<hyperlinks>${hyperlinks.map((link) => `<hyperlink ref="${link.ref}" r:id="${link.id}"/>`).join("")}</hyperlinks>`
    : "";

  return xmlHeader(`\
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <cols>
    <col min="1" max="3" width="14" customWidth="1"/>
    <col min="4" max="10" width="26" customWidth="1"/>
    <col min="11" max="24" width="18" customWidth="1"/>
    <col min="25" max="33" width="42" customWidth="1"/>
    <col min="34" max="34" width="48" customWidth="1"/>
  </cols>
  <sheetData>${sheetData}</sheetData>
  <autoFilter ref="${range}"/>
  ${hyperlinkXml}
</worksheet>`);
}

function contentTypesXml() {
  return xmlHeader(`\
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`);
}

function rootRelsXml() {
  return xmlHeader(`\
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`);
}

function workbookXml() {
  return xmlHeader(`\
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="JD Analysis" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`);
}

function workbookRelsXml() {
  return xmlHeader(`\
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`);
}

function sheetRelsXml(hyperlinks) {
  return xmlHeader(`\
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${hyperlinks.map((link) => `<Relationship Id="${link.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${xmlAttrEscape(link.target)}" TargetMode="External"/>`).join("\n  ")}
</Relationships>`);
}

function stylesXml() {
  return xmlHeader(`\
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="3">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
    <font><u/><color rgb="FF0563C1"/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEAF2F8"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`);
}

function corePropsXml() {
  const now = new Date().toISOString();
  return xmlHeader(`\
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>LinkedIn JD Analysis</dc:title>
  <dc:creator>analyze-linkedin-jd</dc:creator>
  <cp:lastModifiedBy>analyze-linkedin-jd</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>
</cp:coreProperties>`);
}

function appPropsXml() {
  return xmlHeader(`\
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>analyze-linkedin-jd</Application>
  <DocSecurity>0</DocSecurity>
  <ScaleCrop>false</ScaleCrop>
  <HeadingPairs>
    <vt:vector size="2" baseType="variant">
      <vt:variant><vt:lpstr>Worksheets</vt:lpstr></vt:variant>
      <vt:variant><vt:i4>1</vt:i4></vt:variant>
    </vt:vector>
  </HeadingPairs>
  <TitlesOfParts>
    <vt:vector size="1" baseType="lpstr">
      <vt:lpstr>JD Analysis</vt:lpstr>
    </vt:vector>
  </TitlesOfParts>
  <Company/>
  <LinksUpToDate>false</LinksUpToDate>
  <SharedDoc>false</SharedDoc>
  <HyperlinksChanged>false</HyperlinksChanged>
  <AppVersion>1.0</AppVersion>
</Properties>`);
}

function xmlHeader(body) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${body}`;
}

function xmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function xmlAttrEscape(value) {
  return xmlEscape(value).replaceAll("\n", " ").replaceAll("\r", " ");
}

function zipStore(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const [name, content] of Object.entries(files)) {
    const nameBuffer = Buffer.from(name, "utf8");
    const dataBuffer = Buffer.from(content, "utf8");
    const crc = crc32(dataBuffer);
    const localHeader = localFileHeader(nameBuffer, dataBuffer, crc);
    localParts.push(localHeader, nameBuffer, dataBuffer);
    centralParts.push(centralDirectoryHeader(nameBuffer, dataBuffer, crc, offset), nameBuffer);
    offset += localHeader.length + nameBuffer.length + dataBuffer.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const end = endOfCentralDirectory(Object.keys(files).length, centralDirectory.length, offset);
  return Buffer.concat([...localParts, centralDirectory, end]);
}

function localFileHeader(nameBuffer, dataBuffer, crc) {
  const buffer = Buffer.alloc(30);
  buffer.writeUInt32LE(0x04034b50, 0);
  buffer.writeUInt16LE(20, 4);
  buffer.writeUInt16LE(0x0800, 6);
  buffer.writeUInt16LE(0, 8);
  buffer.writeUInt16LE(dosTime(), 10);
  buffer.writeUInt16LE(dosDate(), 12);
  buffer.writeUInt32LE(crc, 14);
  buffer.writeUInt32LE(dataBuffer.length, 18);
  buffer.writeUInt32LE(dataBuffer.length, 22);
  buffer.writeUInt16LE(nameBuffer.length, 26);
  buffer.writeUInt16LE(0, 28);
  return buffer;
}

function centralDirectoryHeader(nameBuffer, dataBuffer, crc, offset) {
  const buffer = Buffer.alloc(46);
  buffer.writeUInt32LE(0x02014b50, 0);
  buffer.writeUInt16LE(20, 4);
  buffer.writeUInt16LE(20, 6);
  buffer.writeUInt16LE(0x0800, 8);
  buffer.writeUInt16LE(0, 10);
  buffer.writeUInt16LE(dosTime(), 12);
  buffer.writeUInt16LE(dosDate(), 14);
  buffer.writeUInt32LE(crc, 16);
  buffer.writeUInt32LE(dataBuffer.length, 20);
  buffer.writeUInt32LE(dataBuffer.length, 24);
  buffer.writeUInt16LE(nameBuffer.length, 28);
  buffer.writeUInt16LE(0, 30);
  buffer.writeUInt16LE(0, 32);
  buffer.writeUInt16LE(0, 34);
  buffer.writeUInt16LE(0, 36);
  buffer.writeUInt32LE(0, 38);
  buffer.writeUInt32LE(offset, 42);
  return buffer;
}

function endOfCentralDirectory(entryCount, centralSize, centralOffset) {
  const buffer = Buffer.alloc(22);
  buffer.writeUInt32LE(0x06054b50, 0);
  buffer.writeUInt16LE(0, 4);
  buffer.writeUInt16LE(0, 6);
  buffer.writeUInt16LE(entryCount, 8);
  buffer.writeUInt16LE(entryCount, 10);
  buffer.writeUInt32LE(centralSize, 12);
  buffer.writeUInt32LE(centralOffset, 16);
  buffer.writeUInt16LE(0, 20);
  return buffer;
}

function dosTime(date = new Date()) {
  return (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
}

function dosDate(date = new Date()) {
  return ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
}

const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

main();
