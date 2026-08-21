import { IconHistory, IconHome, IconShield, IconUser } from "./Icons";

export type TabKey = "map" | "safety" | "history" | "mypage";

const TABS: { key: TabKey; icon: (size?: number) => React.ReactNode; label: string }[] = [
  { key: "map", icon: (s) => <IconHome size={s} />, label: "홈" },
  { key: "safety", icon: (s) => <IconShield size={s} />, label: "안전정보" },
  { key: "history", icon: (s) => <IconHistory size={s} />, label: "이용내역" },
  { key: "mypage", icon: (s) => <IconUser size={s} />, label: "마이페이지" },
];

export default function BottomNav({ active, onNavigate }: { active: TabKey; onNavigate: (tab: TabKey) => void }) {
  return (
    <div className="bottom-nav">
      {TABS.map((t) => (
        <button key={t.key} className={"tab" + (active === t.key ? " active" : "")} onClick={() => onNavigate(t.key)}>
          <span className="ic">{t.icon(20)}</span>
          {t.label}
        </button>
      ))}
    </div>
  );
}
