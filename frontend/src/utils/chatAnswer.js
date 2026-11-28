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
    title: text(law.title),
    catalog_source: text(law.catalog_source),
    excerpt: text(law.excerpt || law.text_en).slice(0, 1000),
    source_url: safeSourceUrl(law.source_url),
    jurisdiction: text(law.jurisdiction),
    effective_from: text(law.effective_from),
    revision: text(law.revision),
  }));
}
