"use client";

import { useState } from "react";
import type { Scooter } from "./MapScreen";
import HomeButton from "./HomeButton";

export default function UnlockScreen({
  scooter,
  onBack,
  onFinish,
  onHome,
}: {
  scooter: Scooter;
  onBack: () => void;
  onFinish: () => void;
  onHome: () => void;
}) {
  const [unlocked, setUnlocked] = useState(false);

  return (
    <div className="app-main">
      <div className="page-head">
        <button className="back-btn" onClick={onBack}>
          ←
        </button>
        <div className="titles">
          <div className="scr-title" style={{ fontSize: 17 }}>
            주행 시작
          </div>
          <div className="scr-sub" style={{ fontSize: 12 }}>
            모든 확인이 완료되었습니다
          </div>
        </div>
        <HomeButton onHome={onHome} />
      </div>

      <div className="card">
        <div className="kick-card">
          <div className="kick-icon">🛴</div>
          <div className="kick-info">
            <b>{scooter.id}</b>
            <span>가좌캠퍼스 공학관 앞</span>
          </div>
        </div>
        <div className="kick-stats">
          <div className="kick-stat">
            <b>{scooter.battery}%</b>
            <span>배터리</span>
          </div>
          <div className="kick-stat">
            <b>180원</b>
            <span>분당 요금</span>
          </div>
          <div className="kick-stat">
            <b>25km/h</b>
            <span>최고 속도</span>
          </div>
        </div>
      </div>

      <div className="checklist">
        <div className="check-item done">
          <span className="box"></span>면허 재인증 완료
        </div>
        <div className="check-item done">
          <span className="box"></span>헬멧 착용 확인됨
        </div>
      </div>

      <div className="unlock-dial-wrap">
        <div className="unlock-dial">
          <svg viewBox="0 0 172 172">
            <circle cx="86" cy="86" r="78" fill="none" stroke="var(--line)" strokeWidth={8} />
            <circle
              cx="86"
              cy="86"
              r="78"
              fill="none"
              stroke={unlocked ? "var(--pass)" : "var(--accent)"}
              strokeWidth={8}
              strokeDasharray={2 * Math.PI * 78}
              strokeDashoffset={0}
            />
          </svg>
          <button className={"unlock-btn" + (unlocked ? " unlocked" : "")} onClick={() => setUnlocked(true)}>
            <span style={{ fontSize: 26 }}>{unlocked ? "🔓" : "🔒"}</span>
            <b>{unlocked ? "주행을 시작합니다" : "잠금 해제"}</b>
            <span>{unlocked ? "안전하게 이동하세요" : "탭하여 시작"}</span>
          </button>
        </div>
      </div>

      {unlocked && (
        <button className="btn btn-ghost" onClick={onFinish}>
          지도로 돌아가기
        </button>
      )}
    </div>
  );
}
