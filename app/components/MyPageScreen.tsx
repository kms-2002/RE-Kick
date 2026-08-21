import BottomNav, { TabKey } from "./BottomNav";
import HomeButton from "./HomeButton";
import { RIDE_HISTORY } from "../data/rides";

const MENU = [
  { icon: "💳", label: "결제 수단" },
  { icon: "🔔", label: "알림 설정" },
  { icon: "💬", label: "고객센터" },
];

export default function MyPageScreen({
  onNavigate,
  onHome,
  toast,
}: {
  onNavigate: (tab: TabKey) => void;
  onHome: () => void;
  toast: (msg: string) => void;
}) {
  return (
    <>
      <div className="app-main">
        <div className="scr-header-row">
          <div className="scr-title">마이페이지</div>
          <HomeButton onHome={onHome} />
        </div>

        <div className="profile-row">
          <div className="avatar-lg">민</div>
          <div>
            <div className="profile-name">김민서 님</div>
            <div className="profile-sub">RIDER · RK 시리즈 단골 이용자</div>
          </div>
        </div>

        <div className="stat-grid">
          <div className="stat-box">
            <div className="lab">면허 인증 유효기간</div>
            <div className="val" style={{ color: "var(--pass)" }}>
              D-84
            </div>
          </div>
          <div className="stat-box">
            <div className="lab">헬멧 착용률</div>
            <div className="val" style={{ color: "var(--accent)" }}>
              98%
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: "4px 14px" }}>
          {RIDE_HISTORY.slice(0, 3).map((r, i) => (
            <div className="history-row" key={i}>
              <div>
                <div className="h1">{r.route}</div>
                <div className="h2">
                  {r.date} · {r.duration} · {r.distance}
                </div>
              </div>
              <div className="price">{r.price.toLocaleString()}원</div>
            </div>
          ))}
        </div>
        <button className="btn-link" style={{ alignSelf: "flex-end", marginTop: -8 }} onClick={() => onNavigate("history")}>
          이용내역 전체보기
        </button>

        <div className="menu-list">
          {MENU.map((m) => (
            <button key={m.label} className="menu-row" onClick={() => toast("준비 중인 기능이에요")}>
              <span>{m.icon}</span>
              {m.label}
              <span className="chev">›</span>
            </button>
          ))}
        </div>
        <div style={{ flex: 1 }}></div>
      </div>
      <BottomNav active="mypage" onNavigate={onNavigate} />
    </>
  );
}
