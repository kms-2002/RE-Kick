"use client";

import { useRef, useState } from "react";
import Gauge from "./Gauge";
import HomeButton from "./HomeButton";
import CameraCapture, { CameraCaptureHandle } from "./CameraCapture";

type AuthDone = { face: boolean; license: boolean; history: boolean };

const CHECK_ITEMS: { key: keyof AuthDone; label: string }[] = [
  { key: "face", label: "안면 인식 대조" },
  { key: "license", label: "운전면허 정보 대조" },
  { key: "history", label: "최근 이용 이력 확인" },
];

const STEP_PROMPT: Record<keyof AuthDone, string> = {
  face: "얼굴이 카메라에 잘 보이도록 비춰주세요",
  license: "운전면허증을 카메라에 비춰주세요",
  history: "최근 이용 이력을 확인하고 있어요",
};

export default function AuthScreen({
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
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<AuthDone>({ face: false, license: false, history: false });
  const [allDone, setAllDone] = useState(false);
  const [time, setTime] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);

  async function scanCurrentStep() {
    const currentStep = CHECK_ITEMS.find((it) => !done[it.key]);
    if (!currentStep || busy) return;
    const key = currentStep.key;

    setBusy(true);
    setStepError(null);

    if (key === "history") {
      await new Promise((r) => setTimeout(r, 700));
      setDone((prev) => ({ ...prev, history: true }));
      setBusy(false);
      setAllDone(true);
      setTime(new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }));
      return;
    }

    const frame = camRef.current?.capture();
    if (!frame) {
      setBusy(false);
      setStepError("카메라 화면을 아직 불러오지 못했어요. 잠시 후 다시 시도해주세요.");
      return;
    }

    try {
      const res = await fetch("/api/vision-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: frame, mode: key }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "판별에 실패했어요.");
      if (!data.pass) {
        setStepError(data.reason || "다시 시도해주세요.");
        return;
      }
      setDone((prev) => ({ ...prev, [key]: true }));
    } catch (err) {
      setStepError(err instanceof Error ? err.message : "판별 중 오류가 발생했어요.");
    } finally {
      setBusy(false);
    }
  }

  function retryFromScratch() {
    setBlocked(false);
    setDone({ face: false, license: false, history: false });
    setAllDone(false);
    setStepError(null);
  }

  const doneCount = Object.values(done).filter(Boolean).length;
  const percent = Math.round((doneCount / CHECK_ITEMS.length) * 100);
  const gaugeColor = allDone ? "var(--pass)" : busy ? "var(--accent)" : "var(--ink-dim)";
  const currentStep = CHECK_ITEMS.find((it) => !done[it.key]);
  const gaugeNote = allDone
    ? "인증 완료"
    : stepError
    ? stepError
    : busy && currentStep
    ? `${currentStep.label} 중`
    : currentStep
    ? STEP_PROMPT[currentStep.key]
    : "재인증을 시작하면 신원과 면허를 확인해요";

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
          <HomeButton onHome={onHome} />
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
        <button className="btn-link" onClick={retryFromScratch}>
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
        <HomeButton onHome={onHome} />
      </div>
      <div className="rider-card">
        <div className="avatar">민서</div>
        <div>
          <div className="name">김민서 님</div>
          <div className="meta">LICENSE •••• 4821 · 2종 원동기</div>
        </div>
      </div>
      <div className="viewfinder">
        <CameraCapture ref={camRef} active={true} onError={setCameraError} />
        <span className="corner c-tl"></span>
        <span className="corner c-tr"></span>
        <span className="corner c-bl"></span>
        <span className="corner c-br"></span>
        {busy && <div className="scanline"></div>}
        {cameraError && <div className="camera-fallback">📷 {cameraError}</div>}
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
      {stepError && !allDone && <div className="banner block">⚠️ {stepError}</div>}
      {allDone && <div className="banner pass">✅ 재인증이 완료되었습니다. {time}</div>}
      <div style={{ flex: 1 }}></div>
      {allDone ? (
        <button className="btn btn-primary" onClick={onDone}>
          헬멧 확인하러 가기 →
        </button>
      ) : (
        <button
          className="btn btn-primary"
          disabled={busy || (currentStep?.key !== "history" && !!cameraError)}
          onClick={scanCurrentStep}
        >
          {busy ? "대조 중…" : currentStep ? `${currentStep.label} 스캔하기` : "재인증 시작"}
        </button>
      )}
      <button className="btn-link" onClick={() => setBlocked(true)}>
        위반 사례 보기 (면허 불일치 데모)
      </button>
    </div>
  );
}
