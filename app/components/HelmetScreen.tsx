"use client";

import { useState } from "react";
import Gauge from "./Gauge";

export default function HelmetScreen({
  scooterId,
  onBack,
  onDone,
}: {
  scooterId: string;
  onBack: () => void;
  onDone: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<boolean | null>(null);

  function runScan(withHelmet: boolean) {
    setBusy(true);
    setResult(null);
    setTimeout(() => {
      setBusy(false);
      setResult(withHelmet);
    }, 900);
  }

  const showResult = result !== null && !busy;
  const percent = busy ? 60 : result === true ? 96 : result === false ? 24 : 0;
  const color = busy ? "var(--accent)" : result === true ? "var(--pass)" : result === false ? "var(--block)" : "var(--ink-dim)";
  const note = busy
    ? "AI가 헬멧 착용 여부를 판별하고 있어요"
    : result === true
    ? "착용 확인됨"
    : result === false
    ? "미착용이 감지됐어요"
    : "스캔을 시작해보세요";

  return (
    <div className="app-main">
      <div className="page-head">
        <button className="back-btn" onClick={onBack}>
          ←
        </button>
        <div className="titles">
          <div className="scr-title" style={{ fontSize: 17 }}>
            헬멧 착용 확인
          </div>
          <div className="scr-sub" style={{ fontSize: 12 }}>
            {scooterId} · AI 카메라가 착용 여부를 실시간으로 판별해요
          </div>
        </div>
      </div>
      <div className="viewfinder">
        <span className="corner c-tl"></span>
        <span className="corner c-tr"></span>
        <span className="corner c-bl"></span>
        <span className="corner c-br"></span>
        {busy && <div className="scanline"></div>}
        {showResult && (
          <div className={"bbox" + (result === false ? " fail" : "")}>
            <span className="tag">{result === false ? "NO HELMET" : "HELMET OK"}</span>
          </div>
        )}
      </div>

      <div className="gauge-row">
        <Gauge percent={percent} color={color} />
        <div className="gauge-note">
          <b>{result === true ? "헬멧 착용 확인됨" : result === false ? "다시 스캔이 필요해요" : "판별 대기 중"}</b>
          {note}
        </div>
      </div>

      {showResult && result === false && <div className="banner block">🚫 안전모가 감지되지 않았습니다. 착용 후 다시 시도해주세요.</div>}
      {showResult && result === true && <div className="banner pass">✅ 헬멧 착용이 확인됐어요. 주행을 시작할 수 있어요.</div>}

      <div style={{ flex: 1 }}></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {busy ? (
          <button className="btn btn-primary" disabled>
            판별 중…
          </button>
        ) : result === true ? (
          <button className="btn btn-primary ok" onClick={onDone}>
            주행 시작하기 →
          </button>
        ) : result === false ? (
          <button className="btn btn-primary" onClick={() => runScan(true)}>
            헬멧 착용 후 다시 스캔
          </button>
        ) : (
          <>
            <button className="btn btn-primary" onClick={() => runScan(true)}>
              헬멧 착용 상태로 스캔
            </button>
            <button className="btn btn-ghost" onClick={() => runScan(false)}>
              헬멧 미착용 상태로 스캔
            </button>
          </>
        )}
      </div>
    </div>
  );
}
