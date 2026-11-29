import { lazy, Suspense, useEffect, useRef, useState } from "react";
import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import HomeTab from "./HomeTab";
import ProfileTab from "./ProfileTab";
import SettingsTab from "./SettingsTab";
import { LangProvider } from "../utils/i18n.jsx";

const ChatWorkspace  = lazy(() => import("./ChatWorkspace"));
const DocumentBuilder = lazy(() => import("./DocumentBuilder"));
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
  const [builderOpened, setBuilderOpened] = useState(false);
  const app = useRef(null);

  useEffect(() => {
    const viewport = window.visualViewport;
    const wrapper = app.current;
    if (!["chat", "builder"].includes(activeNav) || !viewport || !wrapper) return;

    const mobile = window.matchMedia("(max-width: 768px)");
    const updateViewport = () => {
      if (mobile.matches && Math.abs(viewport.scale - 1) < 0.05) {
        wrapper.style.setProperty("--chat-viewport-height", `${viewport.height}px`);
        wrapper.style.setProperty("--chat-viewport-top", `${viewport.offsetTop}px`);
        wrapper.toggleAttribute("data-chat-keyboard", window.innerHeight - viewport.height > 120);
      } else {
        wrapper.style.removeProperty("--chat-viewport-height");
        wrapper.style.removeProperty("--chat-viewport-top");
        wrapper.removeAttribute("data-chat-keyboard");
      }
    };

    updateViewport();
    viewport.addEventListener("resize", updateViewport);
    viewport.addEventListener("scroll", updateViewport);
    mobile.addEventListener("change", updateViewport);
    return () => {
      viewport.removeEventListener("resize", updateViewport);
      viewport.removeEventListener("scroll", updateViewport);
      mobile.removeEventListener("change", updateViewport);
      wrapper.style.removeProperty("--chat-viewport-height");
      wrapper.style.removeProperty("--chat-viewport-top");
      wrapper.removeAttribute("data-chat-keyboard");
    };
  }, [activeNav]);
  const navigate = (page) => {
    if (page === "chat") setChatOpened(true);
    if (page === "builder") setBuilderOpened(true);
    setActiveNav(page);
  };
  const isUr = lang === "ur";
  const firstName = user.name ? user.name.split(" ")[0] : "Aap";

  const renderMain = () => {
    switch (activeNav) {
      case "home":        return <HomeTab onNavigate={navigate} firstName={firstName} />;
      case "chat":        return null;
      case "builder":     return null;
      case "lawbook":     return <Suspense fallback={<Loader />}><LawBookTab /></Suspense>;
      case "my-cases":    return <Suspense fallback={<Loader />}><MyCasesTab /></Suspense>;
      case "profile":     return <ProfileTab onSignOut={onSignOut} user={user} />;
      case "settings":    return <SettingsTab lang={lang} setLang={setLang} onSignOut={onSignOut} user={user} />;
      default:            return <HomeTab onNavigate={navigate} firstName={firstName} />;
    }
  };

  return (
    <LangProvider lang={lang}>
      <div ref={app} className={`app${isUr ? " is-rtl" : ""}${activeNav === "chat" ? " is-chat" : ""}`} dir={isUr ? "rtl" : "ltr"}>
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
            {builderOpened && (
              <div hidden={activeNav !== "builder"}>
                <Suspense fallback={<Loader />}><DocumentBuilder key={user.email} lang={lang} /></Suspense>
              </div>
            )}
          </main>
        </div>
      </div>
    </LangProvider>
  );
};

export default Dashboard;
