import { useEffect, useRef } from "react";
import { cleanAnswer, safeSourceUrl } from "../utils/chatAnswer";
import { useT } from "../utils/i18n.jsx";
import { renderMd } from "../utils/renderMd.jsx";
import Icon from "./Icon";

const DETAILS = ["province", "dates", "documents"];

export function SourceViewer({ sources, close }) {
  const { t } = useT();
  const dialog = useRef(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog className="chat-source-dialog" ref={dialog} aria-labelledby="chat-source-title" onClose={close}
      onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}>
      <div className="chat-source-sheet">
        <header>
          <div>
            <h2 id="chat-source-title">{t("answer.sources")}</h2>
            <p>{t("answer.sourceNote")}</p>
          </div>
          <button type="button" onClick={() => dialog.current.close()} aria-label={t("answer.closeSources")}>
            <Icon name="x" size={20} />
          </button>
        </header>
        <ol>
          {sources.map((law, index) => {
            const href = safeSourceUrl(law.source_url);
            const metadata = [
              law.jurisdiction && [t("answer.province"), law.jurisdiction],
              law.effective_from && [t("answer.effective"), law.effective_from],
              law.revision && [t("answer.revision"), law.revision],
            ].filter(Boolean);
            return (
              <li key={index} className="chat-source-entry">
                <div className="chat-source-kicker">
                  <span aria-hidden="true">{index + 1}</span>
                  {t(law.catalog_source === "official" ? "answer.officialCatalog" : "answer.catalogMatch")}
                </div>
                <h3 dir="auto">{law.act_name || law.title}</h3>
                {law.section_num && <p className="chat-source-section" dir="auto">{law.section_num}</p>}
                {law.act_name && law.title && <p dir="auto">{law.title}</p>}
                {!!metadata.length && <dl>
                  {metadata.map(([label, value]) => <div key={label}>
                    <dt>{label}</dt><dd dir="auto">{value}</dd>
                  </div>)}
                </dl>}
                {law.excerpt && <blockquote dir="auto">{law.excerpt}</blockquote>}
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer">{t("answer.openSource")}</a>
                ) : <p className="chat-source-unavailable">{t("answer.noSourceLink")}</p>}
              </li>
            );
          })}
        </ol>
      </div>
    </dialog>
  );
}

export default function ChatAnswerCard({ message, onPrepare, onSources, busy }) {
  const { t } = useT();
  const sources = Array.isArray(message.laws) ? message.laws : [];
  const answer = cleanAnswer(message.content);

  return (
    <article className="chat-answer chat-answer-card">
      <div className="chat-answer-label"><Icon name="shield" size={16} /> {t("chat.name")}</div>
      <div className="chat-answer-section">
        <h3>{t("answer.summary")}</h3>
        <div dir="auto">{answer ? renderMd(answer) : t("answer.empty")}</div>
      </div>
      <div className="chat-answer-review">
        <h3>{t("answer.depends")}</h3>
        <p>{t("answer.reviewNote")}</p>
        <ul>{DETAILS.map(detail => <li key={detail}>{t("answer." + detail)}</li>)}</ul>
      </div>
      <div className="chat-answer-next">
        <div>
          <h3>{t("answer.next")}</h3>
          <p>{t("answer.nextDescription")}</p>
        </div>
        <button className="chat-answer-primary" type="button" disabled={busy} onClick={onPrepare}>
          {t("answer.prepare")}
        </button>
      </div>
      <footer>
        {sources.length ? (
          <button className="chat-view-sources" type="button" onClick={() => onSources(sources)}>
            <Icon name="book-open" size={17} /> {t("answer.viewSources")}
            <span className="chat-source-count">{sources.length}</span>
          </button>
        ) : <p>{t("answer.noSources")}</p>}
      </footer>
    </article>
  );
}
