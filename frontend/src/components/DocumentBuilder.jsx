import { useState } from "react";
import { api } from "../utils/api";
import { cleanAnswer, isUnavailableReply } from "../utils/chatAnswer";
import { documentPrompt, downloadWord, templateText, TEMPLATES } from "../utils/documentBuilder";
import { useT } from "../utils/i18n.jsx";
import Icon from "./Icon";
import "./DocumentBuilder.css";

const GROUPS = ["all", "property", "work", "family", "personal"];

export default function DocumentBuilder({ lang }) {
  const { t } = useT();
  const [group, setGroup] = useState("all");
  const [template, setTemplate] = useState(null);
  const [title, setTitle] = useState("");
  const [draft, setDraft] = useState("");
  const [instructions, setInstructions] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  function choose(item) {
    setTemplate(item);
    setTitle(lang === "ur" ? item.ur : item.en);
    setDraft(templateText(item));
    setInstructions("");
    setFeedback("");
  }

  async function generate(event) {
    event.preventDefault();
    if (!template || !instructions.trim() || busy) return;
    setBusy(true);
    setFeedback("");
    try {
      const reply = await api.chat(documentPrompt(template, instructions.trim(), draft, lang), [], lang, true);
      if (reply.ai_provider === "rule-based" || typeof reply.reply !== "string" ||
          isUnavailableReply(reply.reply) || !cleanAnswer(reply.reply)) throw new Error("Draft model unavailable");
      setDraft(cleanAnswer(reply.reply));
      setFeedback("builder.generated");
    } catch {
      setFeedback("builder.aiError");
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    if (!draft.trim() || busy) return;
    try {
      await downloadWord(title.trim() || template.en, draft);
    } catch {
      setFeedback("builder.downloadError");
    }
  }

  return (
    <section className="document-builder" aria-labelledby="builder-title">
      <header className="builder-header">
        <div className="builder-heading">
          <span className="builder-icon"><Icon name="file-text" size={23} /></span>
          <div><h1 id="builder-title">{t("builder.title")}</h1><p>{t("builder.intro")}</p></div>
        </div>
        {template && <button type="button" className="builder-secondary" disabled={busy}
          onClick={() => setTemplate(null)}>{t("builder.templates")}</button>}
      </header>

      {!template ? (
        <>
          <div className="builder-filters" aria-label={t("builder.templates")}>
            {GROUPS.map(id => <button type="button" key={id} aria-pressed={group === id}
              onClick={() => setGroup(id)}>{t("builder." + id)}</button>)}
          </div>
          <div className="builder-grid">
            {TEMPLATES.filter(item => group === "all" || item.group === group).map(item => (
              <button type="button" key={item.id} className="builder-template" onClick={() => choose(item)}>
                <Icon name="file-text" size={19} />
                <span><strong>{lang === "ur" ? item.ur : item.en}</strong><small>{t("builder." + item.group)}</small></span>
                <Icon name="chevron-right" size={16} />
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="builder-workspace">
          <form className="builder-instructions" onSubmit={generate}>
            <h2>{t("builder.instructions")}</h2>
            <label htmlFor="builder-prompt">{t("builder.prompt")}</label>
            <textarea id="builder-prompt" dir="auto" rows={6} maxLength={6000} value={instructions}
              disabled={busy} placeholder={t("builder.example")} onChange={event => setInstructions(event.target.value)} />
            <p>{t(template.group === "family" ? "builder.familyNote" : "builder.note")}</p>
            <button type="submit" className="builder-primary" disabled={busy || !instructions.trim()}>
              {t(busy ? "builder.generating" : "builder.generate")}
            </button>
          </form>
          <div className="builder-editor">
            <div className="builder-editor-header">
              <h2>{t("builder.editor")}</h2>
              <button type="button" className="builder-secondary" onClick={download} disabled={busy || !draft.trim()}>
                {t("builder.download")}
              </button>
            </div>
            <label htmlFor="builder-filename">{t("builder.filename")}</label>
            <input id="builder-filename" dir="auto" value={title} maxLength={100} disabled={busy}
              onChange={event => setTitle(event.target.value)} />
            <label htmlFor="builder-draft">{t("builder.draft")}</label>
            <textarea id="builder-draft" dir="auto" rows={17} maxLength={20000} value={draft} disabled={busy}
              onChange={event => setDraft(event.target.value)} />
          </div>
          {feedback && <p className="builder-feedback" role="status">{t(feedback)}</p>}
        </div>
      )}
    </section>
  );
}

