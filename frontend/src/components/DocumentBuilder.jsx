import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUp, FileText, Pencil } from "lucide-react";
import { api } from "../utils/api";
import { documentLines, documentPrompt, filledFields, readDraftReply, rentMasthead, templateText, TEMPLATES } from "../utils/documentBuilder";
import { documentRows, RENT_BLANK_PATTERN, RENT_MASTHEAD_LABEL } from "../utils/documentLayouts.js";
import { useT } from "../utils/i18n.jsx";
import "./DocumentBuilder.css";

const GROUPS = ["all", "property", "work", "family", "personal"];
const NEW_SESSION = { turns: [], mode: "ai", answers: {}, draft: "", title: "" };
const templateName = (item, lang) => lang === "ur" ? item.ur : item.en;
const documentName = (item, lang) => lang === "en" && item.documentEn ? item.documentEn : templateName(item, lang);

function DocumentSheet({ title, body, label, style, compact = false }) {
  const rent = style === "rent";
  const Surface = compact ? "span" : "article";
  const Title = compact ? "span" : "h2";
  const Header = compact ? "span" : "header";
  const Heading = compact ? "span" : "h3";
  const Paragraph = compact ? "span" : "p";
  return (
    <Surface className={"builder-sheet" + (rent ? " builder-sheet--rent" : "")}>
      <Header className="builder-sheet-header">
        {rent
          ? <img className="builder-rent-masthead" src={rentMasthead} alt={RENT_MASTHEAD_LABEL} width="1200" height="284" />
          : <span>{label}</span>}
        <Title className="builder-sheet-title" dir="auto">{title}</Title>
      </Header>
      {documentRows(documentLines(title, body).join("\n")).map(({ type, text }, index) => type === "heading"
        ? <Heading className="builder-sheet-heading" key={index} dir="auto">{text}</Heading>
        : type !== "space" && <Paragraph
          className={"builder-sheet-body" + (type === "center" ? " builder-sheet-center" : "")}
          key={index} dir="auto">
          {rent ? text.split(RENT_BLANK_PATTERN).map((part, partIndex) => partIndex % 2
            ? <span className="builder-rent-blank" key={partIndex} title={part.slice(2, -2)}>{part.slice(2, -2)}</span>
            : part) : text}
        </Paragraph>)}
    </Surface>
  );
}

function PaperPreview({ item, lang, t }) {
  return (
    <span className={"builder-preview builder-preview--" + item.group} aria-hidden="true">
      <DocumentSheet title={documentName(item, lang)} style={item.id} body={templateText(item, {}, lang)} label={t("builder.sample")} compact />
    </span>
  );
}

export default function DocumentBuilder({ lang }) {
  const { t } = useT();
  const [group, setGroup] = useState("all");
  const [selected, setSelected] = useState(null);
  const [sessions, setSessions] = useState({});
  const galleryHeading = useRef(null);
  const visited = useRef(false);

  useEffect(() => {
    if (!selected && visited.current) galleryHeading.current?.focus();
  }, [selected]);

  if (selected) {
    const session = sessions[selected.id] || { ...NEW_SESSION, title: documentName(selected, lang) };
    return <DraftRoom key={selected.id} item={selected} lang={lang} t={t} session={session}
      onBack={() => setSelected(null)}
      onChange={changes => setSessions(previous => ({
        ...previous, [selected.id]: { ...(previous[selected.id] || session), ...changes },
      }))} />;
  }

  return (
    <section className="document-builder" aria-labelledby="builder-title">
      <header className="builder-gallery-header">
        <h1 id="builder-title" tabIndex={-1} ref={galleryHeading}>{t("builder.title")}</h1>
        <p>{t("builder.intro")}</p>
      </header>
      <div className="builder-filters" aria-label={t("builder.templates")}>
        {GROUPS.map(id => <button type="button" key={id} aria-pressed={group === id}
          onClick={() => setGroup(id)}>{t("builder." + id)}</button>)}
      </div>
      <div className="builder-grid">
        {TEMPLATES.filter(item => group === "all" || item.group === group).map(item => (
          <button type="button" key={item.id} className="builder-template" onClick={() => {
            visited.current = true;
            setSelected(item);
          }}>
            <PaperPreview item={item} lang={lang} t={t} />
            <span className="builder-card-label">
              <span><strong>{templateName(item, lang)}</strong><small>{t("builder." + item.group)}</small></span>
              <ArrowRight size={16} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function DraftRoom({ item, lang, t, session, onChange, onBack }) {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editingText, setEditingText] = useState(false);
  const [exporting, setExporting] = useState("");
  const [exportError, setExportError] = useState(false);
  const heading = useRef(null);
  const log = useRef(null);
  const editor = useRef(null);
  const composer = useRef(null);
  const { title, turns, mode, answers, draft } = session;
  const hasDraft = Boolean(draft);
  const field = item.fields.find(name => !Object.hasOwn(answers, name));
  const fieldLabel = field ? item.fieldUr?.[item.fields.indexOf(field)] || field : "";
  const currentQuestion = lang === "ur" ? fieldLabel : field;

  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns.length, busy, editing, hasDraft]);

  function showEditor() {
    setEditing(true);

  }

  function closeEditor() {
    setEditing(false);
    requestAnimationFrame(() => composer.current?.focus());
  }

  function recordField(value) {
    const next = field ? { ...answers, [field]: value } : answers;
    const pending = item.fields.some(name => !Object.hasOwn(next, name));
    onChange({
      answers: next,
      draft: templateText(item, next, lang),
      mode: pending ? "guided" : "done",
      turns: value ? [...turns, { role: "assistant", content: currentQuestion }, { role: "user", content: value }] : turns,
    });
    if (!pending) showEditor();
  }

  function finishGuided() {
    onChange({ draft: templateText(item, answers, lang), mode: "done" });
    showEditor();
  }

  async function send(event) {
    event.preventDefault();
    const message = input.trim();
    if (!message || busy || mode === "done") return;
    setInput("");
    if (mode === "guided") {
      recordField(message);
      return;
    }

    const next = [...turns, { role: "user", content: message }];
    onChange({ turns: next });
    setBusy(true);
    try {
      const reply = await api.chat(documentPrompt(item, message, draft, lang), turns.slice(-8), lang, true);
      const generated = readDraftReply(reply, item, lang);
      onChange({
        turns: [...next, { role: "assistant", content: generated.message }],
        ...(generated.draft ? { draft: generated.draft } : {}),
      });
    } catch {
      onChange({
        turns: [...next, { role: "assistant", key: draft ? "builder.aiError" : "builder.guidedIntro" }],
        ...(draft ? {} : { mode: "guided", answers: filledFields(item, message) }),
      });
    } finally {
      setBusy(false);
    }
  }

  async function download(format) {
    if (!draft.trim() || exporting) return;
    setExportError(false);
    setExporting(format);
    try {
      const name = title.trim() || documentName(item, lang);
      if (format === "pdf") {
        const { downloadPdf } = await import("../utils/documentPdf");
        await downloadPdf(name, draft, item.id);
      } else {
        const { downloadWord } = await import("../utils/documentBuilder");
        await downloadWord(name, draft, item.id);
      }
    } catch {
      setExportError(true);
    } finally {
      setExporting("");
    }
  }

  function openBlankDraft() {
    if (!draft) onChange({ draft: templateText(item, answers, lang) });
    showEditor();
  }

  return (
    <section className="document-builder builder-room" aria-labelledby="builder-title">
      <header className="builder-selection">
        <button type="button" className="builder-back" onClick={onBack} disabled={busy || Boolean(exporting)}>
          <ArrowLeft size={17} aria-hidden="true" /> {t("builder.templates")}
        </button>
        <div className="builder-selection-card">
          <PaperPreview item={item} lang={lang} t={t} />
          <div className="builder-selection-copy">
            <div className="builder-category">{t("builder." + item.group)}</div>
            <h1 id="builder-title" tabIndex={-1} ref={heading}>{templateName(item, lang)}</h1>
            <p>{t(item.group === "family" ? "builder.familyNote" : item.id === "rent" ? "builder.stampNote" : "builder.selectionHint")}</p>
          </div>
        </div>
      </header>
      {editing ? (
        <div className="builder-editor">
          <div className="builder-editor-bar">
            <button type="button" className="builder-back" onClick={closeEditor}>
              <ArrowLeft size={17} aria-hidden="true" /> {t("builder.backToChat")}
            </button>
            <button type="button" className="builder-secondary" onClick={() => download("word")} disabled={exporting || !draft.trim()}>
              {t("builder.download")}
            </button>
            <button type="button" className="builder-primary" onClick={() => download("pdf")} disabled={exporting || !draft.trim()}>
              <ArrowDownToLine size={16} aria-hidden="true" /> {t(exporting === "pdf" ? "builder.exporting" : "builder.downloadPdf")}
            </button>
          </div>
          <div className="builder-edit-page">
            <div className="builder-view-toggle">
              <button type="button" className="builder-secondary" aria-pressed={!editingText} onClick={() => setEditingText(false)}>{t("builder.previewDraft")}</button>
              <button type="button" className="builder-secondary" aria-pressed={editingText} onClick={() => {
                setEditingText(true);
                requestAnimationFrame(() => editor.current?.focus());
              }}>{t("builder.editText")}</button>
            </div>
            {editingText ? <>
              <label htmlFor="builder-filename">{t("builder.filename")}</label>
              <input id="builder-filename" dir="auto" value={title} maxLength={100} onChange={event => onChange({ title: event.target.value })} />
              <label htmlFor="builder-draft">{t("builder.draft")}</label>
              <p className="builder-edit-help">{t("builder.headingHelp")}</p>
              <textarea id="builder-draft" dir="auto" ref={editor} maxLength={20000} value={draft} onChange={event => onChange({ draft: event.target.value })} />
            </> : <DocumentSheet title={title.trim() || documentName(item, lang)} style={item.id} body={draft} label={t("builder.draftLabel")} />}
            {exportError && <p role="status">{t("builder.downloadError")}</p>}
          </div>
        </div>
      ) : (
        <>
          <div className="builder-chat-log" role="log" aria-label={t("builder.draftingChat")} ref={log}>
            <div className="builder-chat-thread">
              <div className="builder-assistant builder-chat-start">
                <span className="builder-bot"><FileText size={18} aria-hidden="true" /></span>
                <div>
                  <strong>{t("builder.draftingChat")}</strong>
                  <p>{t("builder.firstMessage")}</p>
                </div>
              </div>
              {turns.map((turn, index) => <div key={index} className={"builder-turn builder-turn--" + turn.role} dir="auto">
                {turn.key ? t(turn.key) : turn.content}
              </div>)}
              {mode === "guided" && field && <div className="builder-turn builder-turn--assistant">
                {t("builder.addField")} <strong>{currentQuestion}</strong>
              </div>}
              {busy && <div className="builder-turn builder-turn--assistant">{t("builder.generating")}</div>}
              {hasDraft && mode !== "guided" && <div className="builder-draft-card">
                <span className="builder-bot"><FileText size={18} aria-hidden="true" /></span>
                <div><strong>{title || templateName(item, lang)}</strong><small>{t("builder.editor")}</small></div>
                <button type="button" className="builder-secondary" onClick={showEditor} disabled={busy}>
                  <Pencil size={15} aria-hidden="true" /> {t("builder.openDraft")}
                </button>
              </div>}
            </div>
          </div>
          <div className="builder-compose-area">
            <div className="builder-compose-actions">
              {mode === "guided" && <>
                {field && <button type="button" className="builder-back" onClick={() => { setInput(""); recordField(""); }}>{t("builder.skipField")}</button>}
                <button type="button" className="builder-back" onClick={finishGuided}>{t("builder.finishDraft")}</button>
              </>}
              {!draft && mode === "ai" && <button type="button" className="builder-back" onClick={openBlankDraft} disabled={busy}>{t("builder.blankDraft")}</button>}
            </div>
            {(mode === "ai" || (mode === "guided" && field)) ? <form className="builder-composer" onSubmit={send}>
              <textarea rows={2} dir="auto" ref={composer} value={input} maxLength={6000} disabled={busy}
                aria-label={t("builder.prompt")} placeholder={t(mode === "guided" ? "builder.fieldPlaceholder" : "builder.chatPlaceholder")}
                onChange={event => setInput(event.target.value)}
                onKeyDown={event => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    event.currentTarget.form.requestSubmit();
                  }
                }} />
              <button type="submit" className="builder-send" aria-label={t("builder.send")} disabled={busy || !input.trim()}>
                <ArrowUp size={21} aria-hidden="true" />
              </button>
            </form> : <p className="builder-review">{t("builder.note")}</p>}
          </div>
        </>
      )}
    </section>
  );
}
