import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api } from "../utils/api";
import { auth } from "../utils/supabase";
import { createChat, deleteChat, listChats, readChat, updateChat } from "../utils/chatHistory";
import { detectTextLang, useT } from "../utils/i18n.jsx";
import { citedReferences, cleanAnswer, getCasualReply, isUnavailableReply, legalHistory, saveReferences } from "../utils/chatAnswer";
import Icon from "./Icon";
import ChatReply, { SourceViewer } from "./ChatReply";
import "./ChatWorkspace.css";

function chatTitle(text) {
  const clean = text.replace(/\s+/g, " ").trim();
  const letters = Array.from(clean);
  return letters.length > 64 ? letters.slice(0, 63).join("") + "…" : clean;
}

export default function ChatWorkspace({ active, lang }) {
  const { t } = useT();
  const [history, setHistory] = useState([]);
  const [page, setPage] = useState({ more: false, next: 0 });
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [current, setCurrent] = useState(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [action, setAction] = useState(null);
  const [title, setTitle] = useState("");
  const [sources, setSources] = useState(null);
  const locked = useRef(false);
  const composer = useRef(null);
  const dialog = useRef(null);
  const transcript = useRef(null);
  const drawer = useRef(null);
  const messages = current?.messages ?? [];

  async function loadHistory(offset = 0) {
    setLoadingHistory(true);
    setHistoryError(false);
    try {
      const result = await listChats(offset);
      setHistory(items => offset === 0 ? result.chats : [
        ...items, ...result.chats.filter(chat => !items.some(item => item.id === chat.id)),
      ]);
      setPage({ next: result.next, more: result.more });
    } catch {
      setHistoryError(true);
    } finally {
      setLoadingHistory(false);
    }
  }

  useEffect(() => { loadHistory(); }, []);
  useLayoutEffect(() => {
    if (!active || !transcript.current) return;
    transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [active, current, pending]);
  useLayoutEffect(() => {
    const input = composer.current;
    if (!active || !input) return;
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 136) + "px";
  }, [active, draft]);
  useEffect(() => {
    const panel = drawer.current;
    if (historyOpen && active && panel && !panel.open) panel.showModal();
    if ((!historyOpen || !active) && panel?.open) panel.close();
  }, [historyOpen, active]);
  useEffect(() => {
    if (action && !dialog.current?.open) dialog.current?.showModal();
  }, [action]);

  function remember(chat) {
    const { id, title, updated_at, revision } = chat;
    const summary = { id, title, updated_at, revision };
    setHistory(items => [summary, ...items.filter(item => item.id !== chat.id)]);
    setCurrent(chat);
  }

  async function run(work, failKey) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch {
      setError(failKey);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  function newChat() {
    if (locked.current) return;
    setCurrent(null);
    setDraft("");
    setError(null);
    setHistoryOpen(false);
    requestAnimationFrame(() => composer.current?.focus({ preventScroll: true }));
  }

  function openChat(id) {
    return run(async () => {
      const chat = await readChat(id);
      if (!chat) {
        setHistory(items => items.filter(item => item.id !== id));
        if (current?.id === id) setCurrent(null);
        setError("workspace.missing");
        return;
      }
      setCurrent(chat);
      setDraft("");
      setHistoryOpen(false);
    }, "workspace.openError");
  }

  async function handleConflict() {
    setCurrent(current ? await readChat(current.id) : null);
    setAction(null);
    setError("workspace.conflict");
    await loadHistory();
  }

  function submit(event) {
    event?.preventDefault();
    const content = draft.trim();
    if (!content) return;
    return run(async () => {
      const session = await auth.getSession();
      if (!session?.user.id) throw new Error("Session unavailable");
      setPending(content);
      try {
        const recentQuestions = [content, ...messages.filter(message => message.role === "user")
          .slice(-2).map(message => message.content)].join(" ");
        const replyLang = lang === "ur" ? "ur" : detectTextLang(recentQuestions);
        const local = getCasualReply(content, messages, replyLang);
        const reply = local ? { reply: local.content, matched_laws: [] } : await api.chat(content, legalHistory(messages), replyLang);
        if (typeof reply.reply !== "string" || !reply.reply.trim() || isUnavailableReply(reply.reply)) {
          throw new Error("Chat reply unavailable");
        }
        const stillSignedIn = await auth.getSession();
        if (stillSignedIn?.user.id !== session.user.id) throw new Error("Session changed");
        const answer = cleanAnswer(reply.reply);
        if (!answer) {
          setError("answer.empty");
          return;
        }
        const laws = citedReferences(answer, saveReferences(reply.matched_laws));
        const next = [...messages,
          { role: "user", content },
          { role: "assistant", content: answer, lang: local?.lang || replyLang, laws },
        ];
        let saved;
        try {
          saved = current ? await updateChat(current, { messages: next }) : await createChat(chatTitle(content), next);
        } catch {
          setError("workspace.saveError");
          return;
        }
        if (!saved) {
          await handleConflict();
          return;
        }
        remember(saved);
        setDraft("");
      } finally {
        setPending("");
      }
    }, "workspace.replyError");
  }

  function submitAction(event) {
    event.preventDefault();
    if (action === "rename" && !title.trim()) return;
    return run(async () => {
      if (!current) return;
      if (action === "rename") {
        const chat = await updateChat(current, { title: title.trim() });
        if (!chat) return handleConflict();
        remember(chat);
      } else {
        if (!await deleteChat(current)) return handleConflict();
        setHistory(items => items.filter(item => item.id !== current.id));
        setCurrent(null);
        setDraft("");
        await loadHistory();
      }
      setAction(null);
    }, "workspace.changeError");
  }

  const historyContent = (
    <>
        <button className="chat-new" type="button" disabled={busy} onClick={newChat}>
          <Icon name="plus" size={18} /> {t("workspace.new")}
        </button>
        {loadingHistory && !history.length && <p role="status">{t("workspace.loading")}</p>}
        {historyError && <button className="chat-history-more" type="button"
          onClick={() => loadHistory()}>{t("workspace.retryHistory")}</button>}
        {!loadingHistory && !historyError && !history.length && <p>{t("workspace.empty")}</p>}
        <ul>
          {history.map(chat => <li key={chat.id}>
            <button type="button" disabled={busy} aria-current={current?.id === chat.id ? "true" : undefined}
              onClick={() => openChat(chat.id)} title={chat.title}>
              <Icon name="chat" size={15} />
              <span dir="auto">{chat.title}</span>
            </button>
          </li>)}
        </ul>
        {page.more && <button type="button" className="chat-history-more"
          disabled={loadingHistory || busy} onClick={() => loadHistory(page.next)}>{t("workspace.more")}</button>}
    </>
  );

  return (
    <section className="chat-workspace" aria-label={t("chat.title")}>
      <aside className="chat-history chat-history-desktop" aria-label={t("workspace.history")}>
        <h2>{t("workspace.history")}</h2>
        {historyContent}
      </aside>
      <dialog ref={drawer} id="conversation-history" className="chat-history-drawer"
        aria-labelledby="chat-history-drawer-title" onClose={() => setHistoryOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) drawer.current?.close(); }}>
        <div className="chat-history chat-history-inner">
          <header>
            <h2 id="chat-history-drawer-title">{t("workspace.history")}</h2>
            <button className="chat-icon-button" type="button" onClick={() => drawer.current?.close()}
              aria-label={t("workspace.closeHistory")}><Icon name="x" size={21} /></button>
          </header>
          {historyContent}
        </div>
      </dialog>

      <div className="chat-thread">
        <header className="chat-thread-header">
          <div className="chat-thread-label">
            <button className="chat-icon-button chat-history-toggle" type="button" aria-controls="conversation-history"
              aria-label={t("workspace.history")} title={t("workspace.history")}
              aria-expanded={historyOpen} onClick={() => setHistoryOpen(open => !open)}>
              <Icon name="panel" size={21} />
            </button>
            <h1 dir="auto">{current?.title || t("chat.title")}</h1>
          </div>
          <div className="chat-thread-actions">
            <button type="button" className="chat-icon-button chat-start-mobile" disabled={busy} onClick={newChat}
              aria-label={t("workspace.new")} title={t("workspace.new")}><Icon name="plus" size={21} /></button>
            {current && <>
              <button type="button" className="chat-icon-button" disabled={busy}
                aria-label={t("workspace.rename")} title={t("workspace.rename")}
                onClick={() => { setTitle(current.title); setError(null); setAction("rename"); }}><Icon name="edit" size={18} /></button>
              <button type="button" className="chat-icon-button" disabled={busy}
                aria-label={t("workspace.delete")} title={t("workspace.delete")}
                onClick={() => { setError(null); setAction("delete"); }}><Icon name="trash" size={18} /></button>
            </>}
          </div>
        </header>

        <div ref={transcript} className="chat-transcript" role="log" aria-live="polite" aria-label={t("workspace.transcript")}>
          {!messages.length && !pending && <div className="chat-welcome">
            <span className="chat-brand-mark"><Icon name="shield" size={25} /></span>
            <h2>{t("workspace.welcome")}</h2>
            <p>{t("chat.intro")}</p>
          </div>}
          {messages.map((message, index) => message.role === "user" ? (
            <div className="chat-question" key={index}><div dir="auto">{message.content}</div></div>
          ) : (
            <ChatReply key={index} message={message} onSources={setSources} />
          ))}
          {pending && <>
            <div className="chat-question"><div dir="auto">{pending}</div></div>
            <p className="chat-thinking" role="status">{t("workspace.thinking")}</p>
          </>}
        </div>

        <form className="chat-composer" onSubmit={submit}>
          {error && !action && <p className="chat-error" role="alert">{t(error)}</p>}
          <div className="chat-compose-field">
            <textarea ref={composer} rows={1} dir="auto" value={draft} disabled={busy}
              aria-label={t("chat.placeholder")} placeholder={t("chat.placeholder")}
              onChange={event => setDraft(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
              }} />
            <button className="chat-send" type="submit" aria-label={t("chat.send")} disabled={busy || !draft.trim()}>
              <Icon name="arrow-up" size={21} />
            </button>
          </div>
        </form>
      </div>

      {sources && <SourceViewer sources={sources} close={() => setSources(null)} />}
      {action && <dialog ref={dialog} className="chat-dialog" aria-labelledby="chat-dialog-title"
        onCancel={event => { event.preventDefault(); if (!busy) setAction(null); }}>
        <form onSubmit={submitAction}>
          <h2 id="chat-dialog-title">{t(action === "rename" ? "workspace.rename" : "workspace.delete")}</h2>
          {action === "rename" ? (
            <label>{t("workspace.title")}
              <input required maxLength={100} value={title} onChange={event => setTitle(event.target.value)} />
            </label>
          ) : <p>{t("workspace.deleteWarning")} <strong dir="auto">{current?.title}</strong></p>}
          {error && <p className="chat-error" role="alert">{t(error)}</p>}
          <div className="chat-dialog-actions">
            <button type="button" disabled={busy} onClick={() => setAction(null)}>{t("workspace.cancel")}</button>
            <button type="submit" disabled={busy || (action === "rename" && !title.trim())}
              className={action === "delete" ? "is-delete" : "is-primary"}>
              {t(action === "rename" ? "workspace.save" : "workspace.delete")}
            </button>
          </div>
        </form>
      </dialog>}
    </section>
  );
}
