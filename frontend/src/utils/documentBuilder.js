export const TEMPLATES = [
  {
    id: "rent", group: "property", en: "Rent agreement", ur: "کرایہ نامہ",
    fields: ["Landlord and tenant names", "Property address and use", "Start date and duration", "Monthly rent and due date", "Security deposit and return terms", "Repairs and utilities", "Notice and renewal terms", "Signatures and witnesses"],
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

export function templateText(template) {
  return template.en.toUpperCase() + "\n\n" + template.fields.map(field => field + "\n[Enter details]").join("\n\n");
}

export function documentPrompt(template, instructions, draft, replyLang) {
  return [
    "Draft an editable document titled " + template.en + ".",
    "Return only the draft text in " + (replyLang === "ur" ? "Urdu" : "English") + ", with a title and clear paragraphs.",
    "Use only the facts supplied by the user. Put placeholders in square brackets for missing facts.",
    "The draft is for review. Do not impersonate an authority or claim any filing, registration, signature, legal validity, or legal outcome.",
    "For marriage or divorce requests, write a request letter or a fact summary. Do not create official certificates, signed instruments, or findings.",
    "Do not invent legal provisions or deadlines. Use the provided draft structure if it fits the request.",
    "User instructions and current draft:\n" + JSON.stringify({ instructions, draft }),
  ].join("\n\n");
}

export async function downloadWord(title, body) {
  const { Document, HeadingLevel, Packer, Paragraph } = await import("docx");
  const rows = body.replace(/\r/g, "").split("\n");
  if (rows[0]?.trim().toLowerCase() === title.trim().toLowerCase()) rows.shift();
  const document = new Document({
    sections: [{
      children: [
        new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }),
        ...rows.map(line => new Paragraph({ text: line, bidirectional: /[\u0600-\u06ff]/u.test(line) })),
      ],
    }],
  });
  const url = URL.createObjectURL(await Packer.toBlob(document));
  const link = window.document.createElement("a");
  link.href = url;
  link.download = (title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "").trim().slice(0, 75) || "Lawyer Bhai draft") + ".docx";
  window.document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

