export type TabKey = "map" | "history" | "mypage";

const TABS: { key: TabKey; icon: string; label: string }[] = [
  { key: "map", icon: "🏠", label: "홈" },
  { key: "history", icon: "🧾", label: "이용내역" },
  { key: "mypage", icon: "👤", label: "마이페이지" },
];

export default function BottomNav({ active, onNavigate }: { active: TabKey; onNavigate: (tab: TabKey) => void }) {
  return (
    <div className="bottom-nav">
      {TABS.map((t) => (
        <button key={t.key} className={"tab" + (active === t.key ? " active" : "")} onClick={() => onNavigate(t.key)}>
          <span className="ic">{t.icon}</span>
          {t.label}
        </button>
      ))}
    </div>
  );
}
