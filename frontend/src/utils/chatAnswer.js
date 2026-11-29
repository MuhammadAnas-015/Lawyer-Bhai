const LEGACY_SCORE = /^\s*(?:\*\*)?(?:case strength|aapke case ki mazbooti|آپ کے کیس کی مضبوطی)(?:\*\*)?\s*[:：]\s*[\d۰-۹٠-٩]+(?:[.,٫][\d۰-۹٠-٩]+)?\s*[%٪]\s*$/iu;

export function cleanAnswer(content) {
  return content.split(/\r?\n/).filter(line => !LEGACY_SCORE.test(line)).join("\n").trim();
}

export function safeSourceUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

const text = (value) => typeof value === "string" ? value.trim() : "";

export function saveReferences(laws) {
  if (!Array.isArray(laws)) return [];

  return laws.filter(law => law && (text(law.act_name) || text(law.title))).map(law => ({
    act_name: text(law.act_name),
    section_num: text(law.section_num),
    act_short: text(law.act_short),
    title: text(law.title),
    catalog_source: text(law.catalog_source),
    excerpt: text(law.excerpt || law.text_en).slice(0, 1000),
    source_url: safeSourceUrl(law.source_url),
    jurisdiction: text(law.jurisdiction),
    effective_from: text(law.effective_from),
    revision: text(law.revision),
  }));
}

function words(value) {
  return text(value).normalize("NFKC").toLowerCase()
    .replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const casualPatterns = [
  ["greeting", /^(?:hi|hii+|hello|hey|hi there|hey there|hello there|salam|salaam|ass?alam ?(?:o |u )?alaik(?:um|am)|asalamualaikum|السلام علیکم|سلام)(?: (?:how are you|kaise ho|kya haal hai))?$/iu],
  ["greeting", /^(?:how are you|kaise ho|kya haal hai|کیا حال ہے)$/u],
  ["thanks", /^(?:thank you|thank you so much|thanks|thx|shukriya|bohat shukriya|jazakallah|شکریہ|بہت شکریہ)$/u],
  ["goodbye", /^(?:bye|goodbye|take care|allah hafiz|khuda hafiz|اللہ حافظ|خدا حافظ)$/u],
  ["identity", /^(?:who are you|what can you do|what do you do|aap kaun ho|tum kaun ho|آپ کون ہیں)$/u],
  ["confirm", /^(?:yes|yeah|yep|ok|okay|han|haan|ji|jee|theek hai|ہاں|جی|ٹھیک ہے)$/u],
  ["decline", /^(?:no|nope|not now|nah|nahi|nahin|nhi|نہیں|ابھی نہیں)$/u],
];

function casualKind(content) {
  const simplified = words(content);
  return casualPatterns.find(([, pattern]) => pattern.test(simplified))?.[0];
}

const casualReplies = {
  en: {
    greeting: "Hi! How can I help?",
    thanks: "You're welcome. Let me know if you'd like to ask anything else.",
    goodbye: "Take care. I'm here whenever you need me.",
    identity: "I'm Lawyer Bhai AI. I can help you understand a legal issue in Pakistan or discuss a document you've uploaded.",
    confirm: "Sure. Tell me what you'd like to discuss.",
    decline: "No problem. I'm here whenever you'd like to talk.",
  },
  "roman-ur": {
    greeting: "Salam! Batao, main kaise madad kar sakta hoon?",
    thanks: "Koi baat nahi. Aur kuch poochna ho to batao.",
    goodbye: "Allah hafiz. Jab zarurat ho, wapas aa jana.",
    identity: "Main Lawyer Bhai AI hoon. Pakistan mein qanooni masla samajhne ya kisi uploaded document par baat karne mein madad kar sakta hoon.",
    confirm: "Theek hai. Batao kis baare mein baat karni hai.",
    decline: "Koi baat nahi. Jab baat karni ho, main yahin hoon.",
  },
  ur: {
    greeting: "وعلیکم السلام! بتائیں، میں کیا مدد کر سکتا ہوں؟",
    thanks: "کوئی بات نہیں۔ مزید سوال ہو تو بتائیں۔",
    goodbye: "اللہ حافظ۔ جب بھی مدد چاہیے، واپس آئیں۔",
    identity: "میں لائر بھائی اے آئی ہوں۔ پاکستان میں قانونی مسئلہ سمجھنے یا اپلوڈ کی گئی دستاویز پر گفتگو میں مدد کر سکتا ہوں۔",
    confirm: "ٹھیک ہے۔ بتائیں، آپ کس بارے میں بات کرنا چاہتے ہیں؟",
    decline: "کوئی بات نہیں۔ جب بھی بات کرنا چاہیں، میں حاضر ہوں۔",
  },
};

export function isUnavailableReply(content) {
  return /^(?:(?:im having a )?connection issue (?:right now )?(?:please|try)|abhi connection mein masla|ابھی کنیکشن میں مسئلہ)/u.test(words(content));
}

function isClarificationReply(content) {
  return /^(?:(?:sorry )?i couldnt find a specific pakistani law|no (?:specific|relevant) pakistani law|maafi chahta hun is sawaal|koi relevant qanooni hawala nahi mila|معذرت اس سوال|کوئی متعلقہ حوالہ نہیں ملا)/u.test(words(content));
}

export function getCasualReply(content, history, preferredLang) {
  const kind = casualKind(content);
  if (!kind) return null;
  const lastUser = [...history].reverse().find(message => message.role === "user" && !casualKind(message.content));
  const latestReply = [...history].reverse().find(message => message.role === "assistant");
  if ((kind === "confirm" || kind === "decline") && lastUser &&
      !isClarificationReply(latestReply?.content) &&
      !isUnavailableReply(latestReply?.content) &&
      !Object.values(casualReplies).some(replies => Object.values(replies).includes(latestReply?.content))) {
    return null;
  }
  const lang = /[\u0600-\u06ff]/u.test(content) || preferredLang === "ur" ? "ur"
    : preferredLang === "roman-ur" || /^(?:salam|salaam|ass?alam|asalam|shukriya|bohat shukriya|jazakallah|allah hafiz|khuda hafiz|haan|nahi|nhi|ji|jee)/u.test(words(content)) ? "roman-ur"
    : "en";
  return { content: casualReplies[lang][kind], lang };
}

export function legalHistory(messages) {
  const result = [];
  let includeReply = false;
  const recent = messages.slice(-16);
  for (const [index, message] of recent.entries()) {
    if (message.role === "user") {
      includeReply = !getCasualReply(message.content, recent.slice(0, index));
      if (includeReply) result.push({ role: "user", content: message.content });
    } else if (includeReply && !isUnavailableReply(message.content)) {
      const content = cleanAnswer(message.content);
      if (content) result.push({ role: "assistant", content });
    }
  }
  return result.slice(-8);
}

export function citedReferences(content, laws) {
  if (!Array.isArray(laws) || isUnavailableReply(content) || isClarificationReply(content)) return [];
  if (Object.values(casualReplies).some(replies => Object.values(replies).includes(content))) return [];

  const answer = " " + words(content) + " ";
  return laws.filter(law => {
    const section = words(law.section_num).replace(/^(?:section|article|rule|regulation) /u, "");
    if (!section) return false;
    const marker = " " + section + " ";
    return [law.act_name, law.act_short].some(value => {
      const name = words(value);
      if (!name || name.length < 3) return false;
      for (let at = answer.indexOf(" " + name + " "); at >= 0; at = answer.indexOf(" " + name + " ", at + name.length)) {
        const before = answer.slice(Math.max(0, at - 48), at + 1);
        const after = answer.slice(at + name.length + 1, at + name.length + 48);
        if (before.includes(marker) || after.includes(marker)) return true;
      }
      return false;
    });
  });
}
