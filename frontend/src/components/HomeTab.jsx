import CharacterBanner from "./CharacterBanner";
import Icon from "./Icon";
import { useT } from "../utils/i18n.jsx";

const ACTIONS = [
  { id: "chat", key: "chat", icon: "chat", theme: "blue", color: "#3B82F6" },
  { id: "builder", key: "doc", icon: "file-text", theme: "green", color: "#0E7A45" },
];

const HomeTab = ({ onNavigate, firstName = "Aap" }) => {
  const { t } = useT();
  return (
    <div className="home-wrap">
      <CharacterBanner />
      <div className="home-inner">
        <div className="home-greet">
          <h1>{t("home.greeting")}, {firstName}!</h1>
          <p>{t("home.subtitle")}</p>
        </div>
        <div className="home-main-actions">
          {ACTIONS.map(({ id, key, icon, theme, color }) => (
            <button key={id} type="button" className={`main-action-card main-action-card--${theme}`}
              onClick={() => onNavigate(id)} style={{ textAlign: "start", font: "inherit" }}>
              <span className="main-action-icon" style={id === "chat" ? { background: "#EFF6FF" } : undefined}>
                <Icon name={icon} size={32} color={color} strokeWidth={1.5} />
              </span>
              <span className="main-action-content">
                <span className="main-action-title" style={{ display: "block" }}>{t(`home.${key}Title`)}</span>
                <span className="main-action-desc" style={{ display: "block" }}>{t(`home.${key}Desc`)}</span>
              </span>
              <Icon name="chevron-right" size={20} color="#9CA3AF" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomeTab;
