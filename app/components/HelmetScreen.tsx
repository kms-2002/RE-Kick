"use client";

import { useRef, useState } from "react";
import Gauge from "./Gauge";
import HomeButton from "./HomeButton";
import CameraCapture, { CameraCaptureHandle } from "./CameraCapture";

export default function HelmetScreen({
  scooterId,
  onBack,
  onDone,
  onHome,
}: {
  scooterId: string;
  onBack: () => void;
  onDone: () => void;
  onHome: () => void;
}) {
  const camRef = useRef<CameraCaptureHandle>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reason, setReason] = useState<string | null>(null);

  function passDemo() {
    setBusy(false);
    setErrorMsg(null);
    setResult(true);
    setReason("데모 모드: 헬멧 착용으로 처리됨");
  }

  async function runScan() {
    setBusy(true);
    setResult(null);
    setErrorMsg(null);
    setReason(null);

    const frame = camRef.current?.capture();
    if (!frame) {
      setBusy(false);
      setErrorMsg("카메라 화면을 아직 불러오지 못했어요. 잠시 후 다시 시도해주세요.");
      return;
    }

    try {
      const res = await fetch("/api/vision-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: frame, mode: "helmet" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "판별에 실패했어요.");
      setResult(Boolean(data.pass));
      setReason(typeof data.reason === "string" ? data.reason : null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "판별 중 오류가 발생했어요.");
    } finally {
      setBusy(false);
    }
  }

  const showResult = result !== null && !busy;
  const percent = busy ? 60 : result === true ? 96 : result === false ? 24 : 0;
  const color = busy ? "var(--accent)" : result === true ? "var(--pass)" : result === false ? "var(--block)" : "var(--ink-dim)";
  const note = busy
    ? "AI가 헬멧 착용 여부를 판별하고 있어요"
    : errorMsg
    ? errorMsg
    : result === true
    ? reason ?? "착용 확인됨"
    : result === false
    ? reason ?? "미착용이 감지됐어요"
    : "카메라에 얼굴과 헬멧이 잘 보이도록 비춰주세요";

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
        <HomeButton onHome={onHome} />
      </div>
      <div className="safety-alert" role="alert">
        <span>🪖</span>
        <div><b>헬멧 착용 인증은 필수입니다.</b><br />미착용 또는 판별 불가 시 대여를 시작할 수 없어요.</div>
      </div>
      <div className="viewfinder">
        <CameraCapture ref={camRef} active={true} onError={setCameraError} />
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
        {cameraError && <div className="camera-fallback">📷 {cameraError}</div>}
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
        {result === true ? (
          <button className="btn btn-primary ok" onClick={onDone}>
            주행 시작하기 →
          </button>
        ) : (
          <>
            <button className="btn btn-primary" disabled={busy || !!cameraError} onClick={runScan}>
              {busy ? "판별 중…" : result === false ? "다시 스캔하기" : "헬멧 착용 스캔하기"}
            </button>
            <button className="btn-link" onClick={passDemo}>
              🎤 발표용 데모: 헬멧 착용으로 처리하기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
