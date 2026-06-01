// ============================================================
//  OFFGRIDAPPLY  —  background.js  (service worker)
//  Builds properly-formatted .docx files with the docx library
//  and triggers downloads. Keeps the heavy library out of the popup.
// ============================================================

importScripts('docx.iife.js'); // exposes the global `docx`

const {
  Document, Packer, Paragraph, TextRun, TabStopType,
  AlignmentType, LevelFormat, BorderStyle
} = docx;

// ---- shared style constants (match the master resume) ------
const BLUE = "1d4ed8";
const RULE = "2563eb";
const BLACK = "111111";
const DARK = "222222";
const GREY = "555555";
const CONTENT_RIGHT = 9504; // right tab stop for US Letter @ 0.7" margins (12240 - 2016)

// ---- paragraph builders ------------------------------------
function nameP(name) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
    children: [new TextRun({ text: name, bold: true, size: 44, font: "Arial", color: BLACK })]
  });
}
function contactP(contact) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text: contact, size: 20, font: "Arial", color: GREY })]
  });
}
function sectionHeading(text) {
  return new Paragraph({
    spacing: { before: 220, after: 80 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 1 } },
    children: [new TextRun({ text: text.toUpperCase(), bold: true, color: BLUE, size: 26, font: "Arial" })]
  });
}
function bodyP(text, opts = {}) {
  return new Paragraph({
    spacing: { before: opts.before || 0, after: opts.after ?? 80 },
    alignment: opts.alignment || AlignmentType.LEFT,
    children: [new TextRun({ text, size: 21, font: "Arial", color: DARK, italics: !!opts.italics, bold: !!opts.bold })]
  });
}
function skillLine(label, items) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: [
      new TextRun({ text: label + ": ", bold: true, size: 21, font: "Arial", color: DARK }),
      new TextRun({ text: items, size: 21, font: "Arial", color: DARK })
    ]
  });
}
function jobTitleLine(company, role, dates) {
  return new Paragraph({
    spacing: { before: 160, after: 60 },
    tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_RIGHT }],
    children: [
      new TextRun({ text: company, bold: true, size: 22, font: "Arial", color: BLACK }),
      new TextRun({ text: "  |  ", size: 22, font: "Arial", color: BLACK }),
      new TextRun({ text: role, bold: true, italics: true, size: 22, font: "Arial", color: BLACK }),
      new TextRun({ text: "\t", size: 22, font: "Arial" }),
      new TextRun({ text: dates, bold: true, size: 22, font: "Arial", color: BLACK })
    ]
  });
}
function clientHeader(company, dates) {
  return new Paragraph({
    spacing: { before: 120, after: 40 },
    tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_RIGHT }],
    children: [
      new TextRun({ text: company + "  ", bold: true, size: 21, font: "Arial", color: BLACK }),
      new TextRun({ text: "\t", size: 21, font: "Arial" }),
      new TextRun({ text: dates, italics: true, size: 21, font: "Arial", color: BLACK })
    ]
  });
}
function bulletP(text) {
  return new Paragraph({
    spacing: { before: 40, after: 40 },
    numbering: { reference: "bullets", level: 0 },
    children: [new TextRun({ text, size: 21, font: "Arial", color: DARK })]
  });
}
function certLine(text) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 21, font: "Arial", color: DARK })]
  });
}
function educationLine(degree, institution, year) {
  return new Paragraph({
    spacing: { before: 80, after: 60 },
    tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_RIGHT }],
    children: [
      new TextRun({ text: degree, bold: true, size: 21, font: "Arial", color: BLACK }),
      new TextRun({ text: "  |  " + institution + "  ", size: 21, font: "Arial", color: DARK }),
      new TextRun({ text: "\t", size: 21, font: "Arial" }),
      new TextRun({ text: year, bold: true, size: 21, font: "Arial", color: BLACK })
    ]
  });
}

// ---- document assemblers -----------------------------------
function buildResumeDoc(r) {
  const children = [];
  children.push(nameP(r.header.name));
  children.push(contactP(r.header.contact));

  children.push(sectionHeading("Professional Summary"));
  children.push(bodyP(r.summary, { after: 120 }));

  children.push(sectionHeading("Technical Skills & Competencies"));
  r.skills.forEach(s => children.push(skillLine(s.label, s.items)));

  children.push(sectionHeading("Professional Experience"));
  children.push(jobTitleLine(r.primaryRole.company, r.primaryRole.role, r.primaryRole.dates));
  r.primaryRole.bullets.forEach(b => children.push(bodyP(b)));

  children.push(new Paragraph({
    spacing: { before: 100, after: 60 },
    children: [new TextRun({
      text: "Strategic Client Assignments & Accomplishments:",
      italics: true, bold: true, size: 21, font: "Arial", color: DARK
    })]
  }));

  r.clientAssignments.forEach(c => {
    children.push(clientHeader(c.company, c.dates));
    c.bullets.forEach(b => children.push(bulletP(b)));
  });

  children.push(sectionHeading("Certifications & Professional Credentials"));
  r.certifications.forEach(c => children.push(certLine(c)));

  children.push(sectionHeading("Education"));
  r.education.forEach(e => children.push(educationLine(e.degree, e.institution, e.year)));

  return new Document({
    numbering: {
      config: [{
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "\u2022",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 480, hanging: 240 } } }
        }]
      }]
    },
    sections: [{
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1008, right: 1008, bottom: 1008, left: 1008 }
        }
      },
      children
    }]
  });
}

function buildCoverLetterDoc(header, company, body) {
  const today = new Date().toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
  const children = [];

  children.push(nameP(header.name));
  children.push(contactP(header.contact));

  children.push(bodyP(today, { after: 160 }));
  children.push(bodyP(`Hiring Team`, { after: 0 }));
  children.push(bodyP(company, { after: 160 }));
  children.push(bodyP("Dear Hiring Manager,", { after: 120 }));

  // Split the generated body into paragraphs
  String(body).split(/\n{2,}/).map(p => p.trim()).filter(Boolean).forEach(para => {
    children.push(bodyP(para, { after: 120 }));
  });

  children.push(bodyP("Sincerely,", { before: 120, after: 0 }));
  children.push(bodyP(header.name.replace(/\b\w+/g, w => w[0] + w.slice(1).toLowerCase())));

  return new Document({
    sections: [{
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
        }
      },
      children
    }]
  });
}

// ---- download helper ---------------------------------------
function sanitizeFilename(name) {
  return String(name).replace(/[/\\:*?"<>|]/g, '').replace(/\s+/g, ' ').trim() || 'Company';
}

// Turn a full name like "MANU JOSEPH JOHN" into a filename-friendly "Manu John"
// (first + last word, title-cased). Falls back gracefully.
function displayName(fullName) {
  const words = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'Resume';
  const tc = w => w[0].toUpperCase() + w.slice(1).toLowerCase();
  const picked = words.length >= 2 ? [words[0], words[words.length - 1]] : words;
  return picked.map(tc).join(' ');
}

async function packAndDownload(doc, filename) {
  const blob = await Packer.toBlob(doc);
  // Service workers can't use URL.createObjectURL reliably for downloads in MV3,
  // so convert to a data URL via FileReader.
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to encode document."));
    reader.readAsDataURL(blob);
  });

  return new Promise((resolve, reject) => {
    chrome.downloads.download(
      { url: dataUrl, filename, conflictAction: 'uniquify', saveAs: false },
      (id) => {
        if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
        else resolve(id);
      }
    );
  });
}

// ---- message router ----------------------------------------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      if (msg.action === 'buildResume') {
        const company = sanitizeFilename(msg.company);
        const who = displayName(msg.resume?.header?.name);
        const doc = buildResumeDoc(msg.resume);
        await packAndDownload(doc, `${who} - ${company} resume.docx`);
        sendResponse({ ok: true });
      } else if (msg.action === 'buildCoverLetter') {
        const company = sanitizeFilename(msg.company);
        const who = displayName(msg.header?.name);
        const doc = buildCoverLetterDoc(msg.header, msg.company, msg.body);
        await packAndDownload(doc, `${who} - ${company} cover letter.docx`);
        sendResponse({ ok: true });
      } else {
        sendResponse({ ok: false, error: "Unknown action." });
      }
    } catch (err) {
      console.error("Background build error:", err);
      sendResponse({ ok: false, error: err.message || String(err) });
    }
  })();
  return true; // keep the message channel open for the async response
});
