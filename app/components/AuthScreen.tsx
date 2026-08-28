"use client";

import { useRef, useState } from "react";
import Gauge from "./Gauge";
import HomeButton from "./HomeButton";
import CameraCapture, { CameraCaptureHandle } from "./CameraCapture";

type AuthDone = { face: boolean; history: boolean };
const CHECK_ITEMS: { key: keyof AuthDone; label: string }[] = [
  { key: "face", label: "실시간 얼굴 대조" },
  { key: "history", label: "최근 이용 이력 확인" },
];

export default function AuthScreen({ scooterId, referenceFace, registeredLicenseNumber, riderName, onBack, onDone, onHome }: { scooterId: string; referenceFace: string | null; registeredLicenseNumber: string | null; riderName: string | null; onBack: () => void; onDone: () => void; onHome: () => void }) {
  const camRef = useRef<CameraCaptureHandle>(null);
  const displayName = riderName?.trim() || "라이더";
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<AuthDone>({ face: false, history: false });
  const [allDone, setAllDone] = useState(false);
  const [time, setTime] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const registeredNumber = registeredLicenseNumber || "";

  async function scanCurrentStep() {
    const currentStep = CHECK_ITEMS.find((item) => !done[item.key]);
    if (!currentStep || busy) return;
    setBusy(true); setStepError(null);
    if (currentStep.key === "history") {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setDone((prev) => ({ ...prev, history: true })); setAllDone(true);
      setTime(new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })); setBusy(false); return;
    }
    const image = camRef.current?.capture();
    if (!image) { setStepError("카메라 화면을 아직 불러오지 못했어요. 잠시 후 다시 시도해주세요."); setBusy(false); return; }
    if (!referenceFace) { setStepError("가입 시 얼굴 등록이 필요해요."); setBusy(false); return; }
    try {
      const response = await fetch("/api/vision-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image, referenceImage: referenceFace, mode: "face-match" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "얼굴 대조에 실패했어요.");
      if (!data.pass) { setStepError(data.reason || "얼굴 대조에 실패했어요. 정면을 바라보고 다시 촬영해주세요."); return; }
      setDone((prev) => ({ ...prev, face: true }));
    } catch (error) { setStepError(error instanceof Error ? error.message : "얼굴 대조 중 오류가 발생했어요."); }
    finally { setBusy(false); }
  }

  const doneCount = Object.values(done).filter(Boolean).length;
  const percent = Math.round((doneCount / CHECK_ITEMS.length) * 100);
  const currentStep = CHECK_ITEMS.find((item) => !done[item.key]);
  const faceStep = currentStep?.key === "face";
  const note = allDone ? "안전 인증 완료" : stepError ?? (faceStep ? "가입 시 등록된 기준 얼굴과 실시간 셀피를 대조합니다" : "최근 이용 이력을 확인합니다");

  if (blocked) return <div className="app-main"><div className="page-head"><button className="back-btn" onClick={onBack}>←</button><div className="titles"><div className="scr-title" style={{ fontSize: 17 }}>안전 인증 제한</div><div className="scr-sub" style={{ fontSize: 12 }}>얼굴 정보가 일치하지 않습니다</div></div><HomeButton onHome={onHome} /></div><div className="safety-alert" role="alert"><span>🚫</span><div><b>안전 인증이 완료되지 않았습니다.</b><br />대여와 잠금 해제가 제한됩니다.</div></div><div className="banner block">본인 인증에 실패하면 무단 이용 방지를 위해 대여할 수 없어요.</div><div style={{ flex: 1 }} /><button className="btn btn-block" disabled>대여 제한됨</button><button className="btn-link" onClick={() => { setBlocked(false); setDone({ face: false, history: false }); setAllDone(false); setStepError(null); }}>다시 인증하기</button></div>;

  return <div className="app-main"><div className="page-head"><button className="back-btn" onClick={onBack}>←</button><div className="titles"><div className="scr-title" style={{ fontSize: 17 }}>안전 인증</div><div className="scr-sub" style={{ fontSize: 12 }}>{allDone ? "안전 인증 완료됨" : `잠금 해제 전 본인 확인이 필요해요 · ${scooterId}`}</div></div><HomeButton onHome={onHome} /></div><div className="rider-card"><div className="avatar">{displayName.slice(0, 2)}</div><div><div className="name">{displayName} 님</div><div className="meta">FACE ID · LICENSE {registeredNumber ? `•••• ${registeredNumber.slice(-4)}` : "미등록"}</div></div></div><div className="safety-alert" role="alert"><span>⚠️</span><div><b>안전 인증을 완료해야 대여할 수 있어요.</b><br />실시간 얼굴 대조와 헬멧 착용 확인 전에는 잠금이 해제되지 않습니다.</div></div>{faceStep && <div className="face-guidance"><b>등록 얼굴과 비교할 실시간 셀피</b><span>안경·마스크를 벗고 정면을 바라보세요.</span></div>}{faceStep && <div className="viewfinder"><CameraCapture ref={camRef} active={true} onError={setCameraError} /><span className="corner c-tl" /><span className="corner c-tr" /><span className="corner c-bl" /><span className="corner c-br" />{busy && <div className="scanline" />}{cameraError && <div className="camera-fallback">📷 {cameraError}</div>}</div>}<div className="gauge-row"><Gauge percent={percent} color={allDone ? "var(--pass)" : busy ? "var(--accent)" : "var(--ink-dim)"} /><div className="gauge-note"><b>{allDone ? "인증 완료" : busy ? "인증 진행 중" : "인증 대기 중"}</b>{note}</div></div><div className="checklist">{CHECK_ITEMS.map((item) => <div key={item.key} className={`check-item${done[item.key] ? " done" : ""}`}><span className="box" />{item.label}</div>)}</div>{stepError && <div className="banner block">⚠️ {stepError}</div>}{allDone && <div className="banner pass">✅ 안전 인증이 완료되었습니다. {time}</div>}<div style={{ flex: 1 }} />{allDone ? <button className="btn btn-primary" onClick={onDone}>헬멧 확인하러 가기 →</button> : <button className="btn btn-primary" disabled={busy || (faceStep && !!cameraError)} onClick={scanCurrentStep}>{busy ? "대조 중…" : faceStep ? "실시간 얼굴 대조하기" : "이력 확인하기"}</button>}<button className="btn-link" onClick={() => setBlocked(true)}>인증 제한 화면 보기</button></div>;
}
