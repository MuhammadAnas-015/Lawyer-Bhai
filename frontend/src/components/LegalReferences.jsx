const COPY = {
  en: {
    title: "Possible legal references",
    note: "Verify the current text and whether it applies to your situation before relying on it.",
    local: "Lawyer Bhai catalog",
    paklaw: "PakLaw catalog",
    official: "Open official source",
  },
  "roman-ur": {
    title: "Mumkin qanooni hawalay",
    note: "In par rely karne se pehle current qanoon aur apne maslay par uska itlaq verify karein.",
    local: "Lawyer Bhai catalog",
    paklaw: "PakLaw catalog",
    official: "Open official source",
  },
  ur: {
    title: "ممکنہ قانونی حوالے",
    note: "ان حوالوں پر عمل کرنے سے پہلے موجودہ قانون اور اپنے معاملے پر اس کے اطلاق کی تصدیق کریں۔",
    local: "لائر بھائی کیٹلاگ",
    paklaw: "پاک لا کیٹلاگ",
    official: "سرکاری ماخذ کھولیں",
  },
};

export default function LegalReferences({ laws, lang }) {
  if (!laws.length) return null;

  const copy = COPY[lang] || COPY.en;
  return (
    <section className="lg-laws" dir={lang === "ur" ? "rtl" : undefined} style={{ marginTop: 12 }}>
      <h2 className="lg-laws-title">{copy.title}</h2>
      <p className="lg-law-desc">{copy.note}</p>
      {laws.map((law) => (
        <div key={`${law.act_key || law.act_name}:${law.jurisdiction || ""}:${law.revision || ""}:${law.language || ""}:${law.section_num}:${law.title}`} className="lg-law-item">
          <div>
            <span className="lg-law-code">{law.act_name}</span>{" "}
            <span className="lg-law-section">{law.section_num}</span>
            <div className="lg-law-desc">{law.title}</div>
            {law.catalog_source === "official" && law.source_url?.startsWith("https://") ? (
              <a href={law.source_url} target="_blank" rel="noopener noreferrer">{copy.official}</a>
            ) : (
              copy[law.catalog_source] && <small>{copy[law.catalog_source]}</small>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
