export const TEMPLATES = [
  {
    id: "rent", group: "property", en: "Rent agreement", ur: "کرایہ نامہ",
    fields: ["Landlord and tenant names", "Property address and use", "Start date and duration", "Monthly rent and due date", "Security deposit and return terms", "Repairs and utilities", "Notice and renewal terms", "Signatures and witnesses"],
    fieldUr: ["مالک مکان اور کرایہ دار کے نام", "جائیداد کا پتہ اور استعمال", "آغاز کی تاریخ اور مدت", "ماہانہ کرایہ اور مقررہ تاریخ", "زرِ ضمانت اور واپسی کی شرائط", "مرمت اور یوٹیلیٹی بل", "نوٹس اور تجدید کی شرائط", "دستخط اور گواہ"],
  },
  {
    id: "tenancy-letter", group: "property", en: "Tenancy letter", ur: "کرایہ داری کا خط",
    fields: ["Sender and recipient", "Property and agreement details", "Reason for writing", "Requested action", "Proposed reply date", "Contact information"],
  },
  {
    id: "employment", group: "work", en: "Employment terms", ur: "ملازمت کی شرائط",
    fields: ["Employer and employee names", "Role and start date", "Work location and hours", "Compensation and benefits", "Leave and notice terms", "Signatures"],
  },
  {
    id: "resignation", group: "work", en: "Resignation letter", ur: "استعفے کا خط",
    fields: ["Employee and employer names", "Position", "Date of letter", "Proposed final day", "Handover plan", "Signature"],
  },
  {
    id: "services", group: "work", en: "Services agreement", ur: "خدمات کا معاہدہ",
    fields: ["Client and provider names", "Scope and deliverables", "Milestones", "Pricing and payment schedule", "Changes and termination", "Signatures"],
  },
  {
    id: "confidentiality", group: "work", en: "Confidentiality agreement", ur: "رازداری کا معاہدہ",
    fields: ["Disclosing and receiving parties", "Purpose", "Information covered", "Permitted use and exceptions", "Duration and handling of records", "Signatures"],
  },
  {
    id: "complaint", group: "personal", en: "Consumer complaint", ur: "صارف کی شکایت",
    fields: ["Customer and business names", "Product or service", "Purchase date and evidence", "Issue and previous contact", "Requested resolution", "Contact information"],
  },
  {
    id: "payment", group: "personal", en: "Payment acknowledgment", ur: "وصولی کی تصدیق",
    fields: ["Payer and recipient", "Payment date and amount", "Payment method", "Reason and reference number", "Balance if agreed", "Signatures"],
  },
  {
    id: "authorization", group: "personal", en: "Authorization letter", ur: "اجازت نامہ",
    fields: ["Authorizing and authorized persons", "Recipient", "Specific task authorized", "Limits and validity period", "Contact information", "Signature"],
  },
  {
    id: "marriage-record", group: "family", en: "Marriage record request", ur: "شادی کے ریکارڈ کی درخواست",
    fields: ["Applicant name", "Registry or recipient", "Spouses' names", "Date and place of marriage", "Existing record reference", "Purpose of request", "Contact information"],
  },
  {
    id: "divorce-summary", group: "family", en: "Divorce matter summary", ur: "طلاق کے معاملے کا خلاصہ",
    fields: ["Names of parties", "Marriage details", "Dates and key events", "Existing notices or court documents", "Issues to discuss or review", "Supporting documents"],
  },
  {
    id: "general", group: "personal", en: "General letter", ur: "عمومی خط",
    fields: ["Sender", "Recipient", "Date and subject", "Key facts", "Requested action", "Contact and signature"],
  },
];

export function templateText(template, answers = {}, lang = "en") {
  const title = lang === "ur" ? template.ur : template.en.toUpperCase();
  const blank = lang === "ur" ? "[تفصیل درج کریں]" : "[Enter details]";
  return title + "\n\n" + template.fields.map((field, index) => {
    const label = lang === "ur" ? template.fieldUr?.[index] || field : field;
    return label + "\n" + (answers[field] || blank);
  }).join("\n\n");
}

export function filledFields(template, message) {
  const lines = message.split("\n");
  return Object.fromEntries(template.fields.flatMap(field => {
    const line = lines.find(value => value.trimStart().toLowerCase().startsWith(field.toLowerCase() + ":"));
    const answer = line?.slice(line.indexOf(":") + 1).trim();
    return answer ? [[field, answer]] : [];
  }));
}

export function documentPrompt(template, instructions, draft, replyLang) {
  return [
    "You are the drafting assistant for the selected template: " + template.en + ".",
    "Respond in " + (replyLang === "ur" ? "Urdu" : "the user's language (English or Roman Urdu)") + ".",
    'Return a JSON object only: {"message":"a brief reply for the chat","draft":"the complete draft or null"}.',
    "Ask a short clarification when essential information is missing. When the user wants the draft with blanks, use square-bracket placeholders. For edits, return the full revised draft.",
    "Use only user-provided facts. Do not invent provisions, deadlines or verification. For family records, write a request or summary only. Do not claim filing, registration, a signature, a legal outcome or official status.",
    "Suggested fields: " + template.fields.join("; "),
    "Current user message and draft:\n" + JSON.stringify({ instructions, draft }),
  ].join("\n\n");
}

export function readDraftReply(reply) {
  if (reply?.ai_provider === "rule-based" || typeof reply?.reply !== "string") throw new Error("Drafting service unavailable");
  const raw = reply.reply.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const value = JSON.parse(raw);
  if (typeof value?.message !== "string" || !value.message.trim() ||
    !(value.draft === null || typeof value.draft === "string")) throw new Error("Invalid drafting response");
  return { message: value.message.trim().slice(0, 2500), draft: value.draft?.trim().slice(0, 20000) || "" };
}

export function documentFilename(title) {
  // Strip control characters and characters reserved by common filesystems.
  // eslint-disable-next-line no-control-regex
  return title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "").trim().slice(0, 75) || "Lawyer Bhai draft";
}

export function documentLines(title, body) {
  const rows = body.replace(/\r/g, "").split("\n");
  if (rows[0]?.trim().toLowerCase() === title.trim().toLowerCase()) rows.splice(0, rows[1] === "" ? 2 : 1);
  return rows;
}

export async function downloadWord(title, body) {
  const { Document, HeadingLevel, Packer, Paragraph } = await import("docx");
  const rows = documentLines(title, body);
  const document = new Document({
    sections: [{
      children: [
        new Paragraph({ text: title, heading: HeadingLevel.HEADING_1, bidirectional: /[\u0600-\u06ff]/u.test(title) }),
        ...rows.map(line => new Paragraph({ text: line, bidirectional: /[\u0600-\u06ff]/u.test(line) })),
      ],
    }],
  });
  const url = URL.createObjectURL(await Packer.toBlob(document));
  const link = window.document.createElement("a");
  link.href = url;
  link.download = documentFilename(title) + ".docx";
  window.document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
