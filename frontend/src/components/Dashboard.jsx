import { lazy, Suspense, useState } from "react";
import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import HomeTab from "./HomeTab";
import InlineChat from "./InlineChat";
import ProfileTab from "./ProfileTab";
import SettingsTab from "./SettingsTab";
import { LangProvider, useT } from "../utils/i18n.jsx";

const DocsTab        = lazy(() => import("./DocsTab"));
const LawBookTab     = lazy(() => import("./LawBookTab"));
const MyCasesTab     = lazy(() => import("./MyCasesTab"));

const Loader = () => (
  <div style={{ padding: 48, textAlign: "center", color: "#9CA3AF" }}>
    <div className="char-3d-spinner" style={{ margin: "0 auto 12px" }} />
    Loading…
  </div>
);

const ChatTab = ({ active, lang }) => {
  const { t } = useT();
  return (
    <div hidden={!active}>
      <section className="lg-wrap" aria-labelledby="chat-title">
        <div className="lg-header">
          <h1 id="chat-title">{t("chat.title")}</h1>
          <p>{t("chat.intro")}</p>
        </div>
        <InlineChat standalone active={active} lang={lang} placeholder={t("chat.placeholder")} />
      </section>
    </div>
  );
};

const Dashboard = ({ lang, setLang, onSignOut, user }) => {
  const [activeNav, setActiveNav] = useState("home");
  const isUr = lang === "ur";
  const firstName = user.name ? user.name.split(" ")[0] : "Aap";

  const renderMain = () => {
    switch (activeNav) {
      case "home":        return <HomeTab onNavigate={setActiveNav} firstName={firstName} />;
      case "chat":        return null;
      case "docs":        return <Suspense fallback={<Loader />}><DocsTab lang={lang} /></Suspense>;
      case "lawbook":     return <Suspense fallback={<Loader />}><LawBookTab /></Suspense>;
      case "my-cases":    return <Suspense fallback={<Loader />}><MyCasesTab /></Suspense>;
      case "profile":     return <ProfileTab onSignOut={onSignOut} user={user} />;
      case "settings":    return <SettingsTab lang={lang} setLang={setLang} onSignOut={onSignOut} user={user} />;
      default:            return <HomeTab onNavigate={setActiveNav} firstName={firstName} />;
    }
  };

  return (
    <LangProvider lang={lang}>
      <div className={`app${isUr ? " is-rtl" : ""}`} dir={isUr ? "rtl" : "ltr"}>
        <TopBar lang={lang} setLang={setLang} onSignOut={onSignOut}
          onProfile={() => setActiveNav("profile")}
          onSettings={() => setActiveNav("settings")} user={user} />
        <div className="shell">
          <Sidebar active={activeNav} onSelect={setActiveNav} />
          <main className="main">
            {renderMain()}
            <ChatTab active={activeNav === "chat"} lang={lang} />
          </main>
        </div>
      </div>
    </LangProvider>
  );
};

export default Dashboard;
