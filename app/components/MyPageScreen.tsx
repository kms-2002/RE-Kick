"use client";

import { useState } from "react";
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
  riderName,
  onUpdateName,
}: {
  onNavigate: (tab: TabKey) => void;
  onHome: () => void;
  toast: (msg: string) => void;
  riderName: string | null;
  onUpdateName: (name: string) => void;
}) {
  const displayName = riderName?.trim() || "라이더";
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(displayName);

  function startEdit() {
    setDraft(displayName);
    setEditing(true);
  }

  function saveEdit() {
    const trimmed = draft.trim();
    if (!trimmed) { toast("이름을 입력해주세요."); return; }
    onUpdateName(trimmed);
    setEditing(false);
  }

  return (
    <>
      <div className="app-main">
        <div className="scr-header-row">
          <div className="scr-title">마이페이지</div>
          <HomeButton onHome={onHome} />
        </div>

        <div className="profile-row">
          <div className="avatar-lg">{displayName.slice(0, 1)}</div>
          <div>
            {editing ? (
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input
                  className="text-input"
                  style={{ padding: "6px 10px", fontSize: 14, width: 120 }}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Enter") saveEdit(); }}
                  autoFocus
                />
                <button className="btn-link" onClick={saveEdit}>저장</button>
                <button className="btn-link" onClick={() => setEditing(false)}>취소</button>
              </div>
            ) : (
              <div className="profile-name">
                {displayName} 님
                <button className="btn-link" style={{ marginLeft: 6, fontSize: 11 }} onClick={startEdit}>수정</button>
              </div>
            )}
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
