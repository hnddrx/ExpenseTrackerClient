export type ExportSection = {
  title: string;
  headers: string[];
  rows: Array<Array<string | number>>;
};

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function csvCell(value: string | number) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export function exportSectionsToCsv(filename: string, sections: ExportSection[]) {
  const lines: string[] = [];

  sections.forEach((section, index) => {
    if (index > 0) lines.push("");
    lines.push(csvCell(section.title));
    lines.push(section.headers.map(csvCell).join(","));
    section.rows.forEach((row) => lines.push(row.map(csvCell).join(",")));
  });

  downloadBlob(new Blob(["\uFEFF", lines.join("\r\n")], { type: "text/csv;charset=utf-8" }), filename);
}

function escapeHtml(value: string | number) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function exportSectionsToExcel(filename: string, reportTitle: string, sections: ExportSection[]) {
  const tables = sections
    .map(
      (section) => `
        <h2>${escapeHtml(section.title)}</h2>
        <table>
          <thead><tr>${section.headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead>
          <tbody>${section.rows
            .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
            .join("")}</tbody>
        </table>`
    )
    .join("");

  const html = `<!doctype html><html><head><meta charset="UTF-8"><style>
    body{font-family:Arial,sans-serif;color:#17211d}h1{font-size:22px}h2{font-size:16px;margin-top:24px}
    table{border-collapse:collapse;width:100%;margin-bottom:18px}th,td{border:1px solid #dfe6e2;padding:8px;text-align:left}
    th{background:#eef4f1;font-weight:700}
  </style></head><body><h1>${escapeHtml(reportTitle)}</h1>${tables}</body></html>`;

  downloadBlob(new Blob(["\uFEFF", html], { type: "application/vnd.ms-excel;charset=utf-8" }), filename);
}

function pdfEscape(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

function ascii(value: string) {
  return value.normalize("NFKD").replace(/[^\x20-\x7E]/g, "");
}

export function exportSectionsToPdf(filename: string, reportTitle: string, sections: ExportSection[]) {
  const lines: string[] = [reportTitle, ""];

  sections.forEach((section) => {
    lines.push(section.title);
    lines.push(section.headers.join(" | "));
    section.rows.forEach((row) => lines.push(row.join(" | ")));
    lines.push("");
  });

  const wrapped: string[] = [];
  lines.forEach((line) => {
    const clean = ascii(line);
    if (clean.length <= 95) {
      wrapped.push(clean);
      return;
    }

    for (let index = 0; index < clean.length; index += 95) {
      wrapped.push(clean.slice(index, index + 95));
    }
  });

  const pages: string[][] = [];
  for (let index = 0; index < wrapped.length; index += 48) {
    pages.push(wrapped.slice(index, index + 48));
  }

  const objects: string[] = [];
  const pageRefs = pages.map((_, index) => `${4 + index * 2} 0 R`).join(" ");
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageRefs}] /Count ${pages.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";

  pages.forEach((pageLines, index) => {
    const pageNumber = 4 + index * 2;
    const contentNumber = pageNumber + 1;
    const stream = `BT /F1 9 Tf 42 800 Td 14 TL ${pageLines
      .map((line) => `(${pdfEscape(line)}) Tj T*`)
      .join(" ")} ET`;
    objects[pageNumber] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentNumber} 0 R >>`;
    objects[contentNumber] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (let index = 1; index < objects.length; index += 1) {
    offsets[index] = pdf.length;
    pdf += `${index} 0 obj\n${objects[index]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let index = 1; index < objects.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  downloadBlob(new Blob([pdf], { type: "application/pdf" }), filename);
}
