"use client";

import { useState } from "react";
import Gauge from "./Gauge";

type AuthDone = { face: boolean; license: boolean; history: boolean };

const CHECK_ITEMS: { key: keyof AuthDone; label: string }[] = [
  { key: "face", label: "안면 인식 대조" },
  { key: "license", label: "운전면허 정보 대조" },
  { key: "history", label: "최근 이용 이력 확인" },
];

export default function AuthScreen({
  scooterId,
  onBack,
  onDone,
}: {
  scooterId: string;
  onBack: () => void;
  onDone: () => void;
}) {
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<AuthDone>({ face: false, license: false, history: false });
  const [allDone, setAllDone] = useState(false);
  const [time, setTime] = useState<string | null>(null);

  function startScan() {
    if (busy) return;
    setBlocked(false);
    setDone({ face: false, license: false, history: false });
    setAllDone(false);
    setBusy(true);

    const order: (keyof AuthDone)[] = ["face", "license", "history"];
    order.forEach((key, i) => {
      setTimeout(() => {
        setDone((prev) => ({ ...prev, [key]: true }));
        if (i === order.length - 1) {
          setBusy(false);
          setAllDone(true);
          setTime("08:42");
        }
      }, 650 * (i + 1));
    });
  }

  const doneCount = Object.values(done).filter(Boolean).length;
  const percent = Math.round((doneCount / CHECK_ITEMS.length) * 100);
  const gaugeColor = allDone ? "var(--pass)" : busy ? "var(--accent)" : "var(--ink-dim)";
  const currentStep = CHECK_ITEMS.find((it) => !done[it.key]);
  const gaugeNote = allDone ? "인증 완료" : busy && currentStep ? `${currentStep.label} 중` : "재인증을 시작하면 신원과 면허를 확인해요";

  if (blocked) {
    return (
      <div className="app-main">
        <div className="page-head">
          <button className="back-btn" onClick={onBack}>
            ←
          </button>
          <div className="titles">
            <div className="scr-title" style={{ fontSize: 17 }}>
              본인·면허 재인증
            </div>
            <div className="scr-sub" style={{ fontSize: 12 }}>
              위반 사례 데모
            </div>
          </div>
        </div>
        <div className="rider-card">
          <div className="avatar" style={{ background: "var(--block)" }}>
            ?
          </div>
          <div>
            <div className="name">등록되지 않은 이용자</div>
            <div className="meta">LICENSE 불일치 · 만 16세</div>
          </div>
        </div>
        <div className="viewfinder">
          <span className="corner c-tl" style={{ borderColor: "var(--block)" }}></span>
          <span className="corner c-tr" style={{ borderColor: "var(--block)" }}></span>
          <span className="corner c-bl" style={{ borderColor: "var(--block)" }}></span>
          <span className="corner c-br" style={{ borderColor: "var(--block)" }}></span>
        </div>
        <div className="banner block">🚫 면허 정보가 확인되지 않았습니다. 무면허 이용이 의심되어 대여가 제한됩니다.</div>
        <div style={{ flex: 1 }}></div>
        <button className="btn btn-block" disabled>
          대여 제한됨
        </button>
        <button className="btn-link" onClick={() => setBlocked(false)}>
          정상 인증 흐름 다시 보기
        </button>
      </div>
    );
  }

  return (
    <div className="app-main">
      <div className="page-head">
        <button className="back-btn" onClick={onBack}>
          ←
        </button>
        <div className="titles">
          <div className="scr-title" style={{ fontSize: 17 }}>
            본인·면허 재인증
          </div>
          <div className="scr-sub" style={{ fontSize: 12 }}>
            {allDone ? "재인증 완료됨" : `탑승 전 신원과 면허를 다시 확인할게요 · ${scooterId}`}
          </div>
        </div>
      </div>
      <div className="rider-card">
        <div className="avatar">민서</div>
        <div>
          <div className="name">김민서 님</div>
          <div className="meta">LICENSE •••• 4821 · 2종 원동기</div>
        </div>
      </div>
      <div className="viewfinder">
        <span className="corner c-tl"></span>
        <span className="corner c-tr"></span>
        <span className="corner c-bl"></span>
        <span className="corner c-br"></span>
        {busy && <div className="scanline"></div>}
      </div>
      <div className="gauge-row">
        <Gauge percent={percent} color={gaugeColor} />
        <div className="gauge-note">
          <b>{allDone ? "인증 완료" : busy ? "인증 진행 중" : "인증 대기 중"}</b>
          {gaugeNote}
        </div>
      </div>
      <div className="checklist">
        {CHECK_ITEMS.map((it) => (
          <div key={it.key} className={"check-item" + (done[it.key] ? " done" : "")}>
            <span className="box"></span>
            {it.label}
          </div>
        ))}
      </div>
      {allDone && <div className="banner pass">✅ 재인증이 완료되었습니다. {time}</div>}
      <div style={{ flex: 1 }}></div>
      {allDone ? (
        <button className="btn btn-primary" onClick={onDone}>
          헬멧 확인하러 가기 →
        </button>
      ) : (
        <button className="btn btn-primary" disabled={busy} onClick={startScan}>
          {busy ? "대조 중…" : "재인증 시작"}
        </button>
      )}
      <button className="btn-link" onClick={() => setBlocked(true)}>
        위반 사례 보기 (면허 불일치 데모)
      </button>
    </div>
  );
}
