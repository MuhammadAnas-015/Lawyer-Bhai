import { lazy, Suspense, useState } from "react";
import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import HomeTab from "./HomeTab";
import ProfileTab from "./ProfileTab";
import SettingsTab from "./SettingsTab";
import { LangProvider } from "../utils/i18n.jsx";

const ChatWorkspace  = lazy(() => import("./ChatWorkspace"));
const DocsTab        = lazy(() => import("./DocsTab"));
const LawBookTab     = lazy(() => import("./LawBookTab"));
const MyCasesTab     = lazy(() => import("./MyCasesTab"));

const Loader = () => (
  <div style={{ padding: 48, textAlign: "center", color: "#9CA3AF" }}>
    <div className="char-3d-spinner" style={{ margin: "0 auto 12px" }} />
    Loading…
  </div>
);

const Dashboard = ({ lang, setLang, onSignOut, user }) => {
  const [activeNav, setActiveNav] = useState("home");
  const [chatOpened, setChatOpened] = useState(false);
  const navigate = (page) => {
    if (page === "chat") setChatOpened(true);
    setActiveNav(page);
  };
  const isUr = lang === "ur";
  const firstName = user.name ? user.name.split(" ")[0] : "Aap";

  const renderMain = () => {
    switch (activeNav) {
      case "home":        return <HomeTab onNavigate={navigate} firstName={firstName} />;
      case "chat":        return null;
      case "docs":        return <Suspense fallback={<Loader />}><DocsTab lang={lang} /></Suspense>;
      case "lawbook":     return <Suspense fallback={<Loader />}><LawBookTab /></Suspense>;
      case "my-cases":    return <Suspense fallback={<Loader />}><MyCasesTab /></Suspense>;
      case "profile":     return <ProfileTab onSignOut={onSignOut} user={user} />;
      case "settings":    return <SettingsTab lang={lang} setLang={setLang} onSignOut={onSignOut} user={user} />;
      default:            return <HomeTab onNavigate={navigate} firstName={firstName} />;
    }
  };

  return (
    <LangProvider lang={lang}>
      <div className={`app${isUr ? " is-rtl" : ""}`} dir={isUr ? "rtl" : "ltr"}>
        <TopBar lang={lang} setLang={setLang} onSignOut={onSignOut}
          onProfile={() => setActiveNav("profile")}
          onSettings={() => setActiveNav("settings")} user={user} />
        <div className="shell">
          <Sidebar active={activeNav} onSelect={navigate} />
          <main className={`main${activeNav === "chat" ? " main--chat" : ""}`}>
            {renderMain()}
            {chatOpened && (
              <div hidden={activeNav !== "chat"}>
                <Suspense fallback={<Loader />}>
                  <ChatWorkspace key={user.email} active={activeNav === "chat"} lang={lang} />
                </Suspense>
              </div>
            )}
          </main>
        </div>
      </div>
    </LangProvider>
  );
};

export default Dashboard;
