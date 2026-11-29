import { jsPDF } from "jspdf";
import { documentFilename, documentLines, rentMasthead } from "./documentBuilder.js";

import { documentRows, rentPrintText } from "./documentLayouts.js";

const WIDTH = 595.28;
const HEIGHT = 841.89;
const MARGIN = 53;
const FOOTER = HEIGHT - 32;

function writePages(title, rows, draw, nextPage, hasMasthead) {
  let page = 1;
  let y = MARGIN + 10;
  function newPage() {
    draw.footer(page++);
    nextPage();
    y = MARGIN + 14;
  }

  if (hasMasthead) {
    draw.masthead(y - 8);
    y += (WIDTH - 2 * MARGIN) * 284 / 1200 + 21;
  } else {
    draw.line("DRAFT", y, "label");
    y += 26;
  }
  for (const line of draw.wrap(title, "title")) {
    if (y >= HEIGHT - MARGIN) newPage();
    draw.line(line, y, "title");
    y += 25;
  }
  draw.rule(y - 9);
  y += 9;
  for (const { type, text } of rows) {
    if (type === "space") {
      y += 6;
      continue;
    }
    const wrap = draw.wrap(text, type);
    if (type === "heading" && y + (wrap.length + 1) * 17 >= HEIGHT - MARGIN) newPage();
    for (const line of wrap) {
      if (y >= HEIGHT - MARGIN) newPage();
      draw.line(line, y, type);
      y += 17;
    }
  }
  draw.footer(page);
}

function writeLatin(pdf, title, lines, masthead) {
  function font(type) {
    pdf.setFont("times", type === "body" ? "normal" : "bold");
    pdf.setFontSize(type === "title" ? 21 : type === "label" ? 9 : 12);
  }

  writePages(title, lines, {
    wrap(text, type) {
      font(type);
      return pdf.splitTextToSize(text, WIDTH - 2 * MARGIN);
    },
    line(text, y, type) {
      font(type);
      pdf.setTextColor(26, 40, 34);
      if (type === "title" || type === "label" || type === "center") {
        pdf.text(text, WIDTH / 2, y, { align: "center" });
      } else {
        pdf.text(text, MARGIN, y);
      }
    },
    masthead(y) {
      const width = WIDTH - 2 * MARGIN;
      pdf.addImage(masthead, "PNG", MARGIN, y, width, width * 284 / 1200);
    },
    rule(y) {
      pdf.setDrawColor(173, 188, 180);
      pdf.line(MARGIN, y, WIDTH - MARGIN, y);
    },
    footer(page) {
      pdf.setFontSize(9);
      pdf.setTextColor(83, 102, 91);
      pdf.text(String(page), WIDTH / 2, FOOTER, { align: "center" });
    },
  }, () => pdf.addPage(), Boolean(masthead));
}

function writeUnicode(pdf, title, lines, masthead) {
  // Let the browser shape Urdu and mixed-direction text before embedding each page.
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(WIDTH * 2);
  canvas.height = Math.ceil(HEIGHT * 2);
  const drawing = canvas.getContext("2d");
  if (!drawing) throw new Error("PDF canvas unavailable");
  drawing.scale(2, 2);

  function clear() {
    drawing.fillStyle = "#fff";
    drawing.fillRect(0, 0, WIDTH + 1, HEIGHT + 1);
  }

  function style(type) {
    drawing.font = (type === "title" ? "bold 21px" : type === "label" ? "bold 9px" : type === "heading" ? "bold 13px" : "13px") + ' "Noto Sans Arabic", "Segoe UI", Arial, sans-serif';
    drawing.fillStyle = "#1a2822";
  }

  function wrap(text, type) {
    if (!text) return [""];
    style(type);
    const width = WIDTH - 2 * MARGIN;
    const result = [];
    let line = "";
    for (const word of text.split(/\s+/u)) {
      const candidate = line ? line + " " + word : word;
      if (drawing.measureText(candidate).width <= width) {
        line = candidate;
        continue;
      }
      if (line) result.push(line);
      line = "";
      for (const character of word) {
        if (drawing.measureText(line + character).width > width) {
          result.push(line);
          line = "";
        }
        line += character;
      }
    }
    if (line) result.push(line);
    return result;
  }

  clear();
  try {
    writePages(title, lines, {
      wrap,
      line(text, y, type) {
        style(type);
        const rtl = /^\P{L}*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(text);
        drawing.direction = rtl ? "rtl" : "ltr";
        const centered = type === "title" || type === "label" || type === "center";
        drawing.textAlign = centered ? "center" : rtl ? "right" : "left";
        drawing.fillText(text, centered ? WIDTH / 2 : rtl ? WIDTH - MARGIN : MARGIN, y);
      },
      masthead(y) {
        const width = WIDTH - 2 * MARGIN;
        drawing.drawImage(masthead, MARGIN, y, width, width * 284 / 1200);
      },
      rule(y) {
        drawing.strokeStyle = "#adbcB4";
        drawing.beginPath();
        drawing.moveTo(MARGIN, y);
        drawing.lineTo(WIDTH - MARGIN, y);
        drawing.stroke();
      },
      footer(page) {
        drawing.direction = "ltr";
        drawing.textAlign = "center";
        drawing.font = "9px Arial, sans-serif";
        drawing.fillStyle = "#53665b";
        drawing.fillText(String(page), WIDTH / 2, FOOTER);
        pdf.addImage(canvas.toDataURL("image/jpeg", .94), "JPEG", 0, 0, WIDTH, HEIGHT);
      },
    }, () => { pdf.addPage(); clear(); }, Boolean(masthead));
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function downloadPdf(title, body, style) {
  // eslint-disable-next-line no-control-regex
  const clean = text => text.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/gu, "");
  const heading = clean(title);
  const rent = style === "rent";
  const lines = documentRows(documentLines(title, body).join("\n")).map(row => ({
    ...row,
    text: clean(rent ? rentPrintText(row.text) : row.text),
  }));
  const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
  let masthead;
  if (rent) {
    const response = await fetch(rentMasthead);
    if (!response.ok) throw new Error("Could not load document masthead");
    masthead = await response.arrayBuffer();
  }
  if (/[^\x20-\x7e\t]/u.test(heading + lines.map(row => row.text).join(""))) {
    await document.fonts?.ready;
    const bitmap = masthead ? await createImageBitmap(new Blob([masthead], { type: "image/png" })) : null;
    try {
      writeUnicode(pdf, heading, lines, bitmap);
    } finally {
      bitmap?.close();
    }
  } else {
    writeLatin(pdf, heading, lines, masthead && new Uint8Array(masthead));
  }
  pdf.save(documentFilename(title) + ".pdf");
}
