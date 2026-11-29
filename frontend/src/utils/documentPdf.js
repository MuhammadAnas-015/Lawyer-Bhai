import { jsPDF } from "jspdf";
import { documentFilename, documentLines } from "./documentBuilder.js";

const WIDTH = 595.28;
const HEIGHT = 841.89;
const MARGIN = 53;
const FOOTER = HEIGHT - 32;

function writePages(title, lines, draw, nextPage) {
  let page = 1;
  let y = MARGIN + 18;
  function newPage() {
    draw.footer(page++);
    nextPage();
    y = MARGIN + 14;
  }

  for (const line of draw.wrap(title, true)) {
    if (y >= HEIGHT - MARGIN) newPage();
    draw.line(line, y, true);
    y += 24;
  }
  y += 13;
  for (const paragraph of lines) {
    for (const line of draw.wrap(paragraph, false)) {
      if (y >= HEIGHT - MARGIN) newPage();
      if (line) draw.line(line, y, false);
      y += line ? 17 : 10;
    }
  }
  draw.footer(page);
}

function writeLatin(pdf, title, lines) {
  function font(isTitle) {
    pdf.setFont("helvetica", isTitle ? "bold" : "normal");
    pdf.setFontSize(isTitle ? 19 : 11);
  }

  writePages(title, lines, {
    wrap(text, isTitle) {
      font(isTitle);
      return text ? pdf.splitTextToSize(text, WIDTH - 2 * MARGIN) : [""];
    },
    line(text, y, isTitle) {
      font(isTitle);
      pdf.setTextColor(26, 40, 34);
      pdf.text(text, MARGIN, y);
    },
    footer(page) {
      pdf.setFontSize(9);
      pdf.setTextColor(83, 102, 91);
      pdf.text(String(page), WIDTH / 2, FOOTER, { align: "center" });
    },
  }, () => pdf.addPage());
}

function writeUnicode(pdf, title, lines) {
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

  function style(isTitle) {
    drawing.font = (isTitle ? "bold 19px" : "13px") + ' "Noto Sans Arabic", "Segoe UI", Arial, sans-serif';
    drawing.fillStyle = "#1a2822";
  }

  function wrap(text, isTitle) {
    if (!text) return [""];
    style(isTitle);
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
      line(text, y, isTitle) {
        style(isTitle);
        const rtl = /^\P{L}*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(text);
        drawing.direction = rtl ? "rtl" : "ltr";
        drawing.textAlign = rtl ? "right" : "left";
        drawing.fillText(text, rtl ? WIDTH - MARGIN : MARGIN, y);
      },
      footer(page) {
        drawing.direction = "ltr";
        drawing.textAlign = "center";
        drawing.font = "9px Arial, sans-serif";
        drawing.fillStyle = "#53665b";
        drawing.fillText(String(page), WIDTH / 2, FOOTER);
        pdf.addImage(canvas.toDataURL("image/jpeg", .94), "JPEG", 0, 0, WIDTH, HEIGHT);
      },
    }, () => { pdf.addPage(); clear(); });
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function downloadPdf(title, body) {
  // eslint-disable-next-line no-control-regex
  const clean = text => text.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/gu, "");
  const heading = clean(title);
  const lines = documentLines(title, body).map(clean);
  const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
  if (/[^\x20-\x7e\t]/u.test(heading + lines.join(""))) {
    await document.fonts?.ready;
    writeUnicode(pdf, heading, lines);
  } else {
    writeLatin(pdf, heading, lines);
  }
  pdf.save(documentFilename(title) + ".pdf");
}
