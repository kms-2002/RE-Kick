"use client";

import { useMemo, useRef, useState } from "react";
import HomeButton from "./HomeButton";
import CameraCapture, { CameraCaptureHandle } from "./CameraCapture";

type Step = "terms" | "info" | "license" | "face" | "done";
const STEPS: Step[] = ["terms", "info", "license", "face"];
const STEP_TITLE: Record<Step, string> = {
  terms: "약관 동의",
  info: "기본 정보",
  license: "운전면허 등록",
  face: "얼굴 등록",
  done: "가입 완료",
};

type AgreeKey = "service" | "privacy" | "location" | "ageLicense" | "marketing";
type Agreements = Record<AgreeKey, boolean>;
const AGREE_ITEMS: { key: AgreeKey; label: string; required: boolean }[] = [
  { key: "service", label: "서비스 이용약관 동의", required: true },
  { key: "privacy", label: "개인정보 수집 및 이용 동의", required: true },
  { key: "location", label: "위치기반서비스 이용약관 동의", required: true },
  { key: "ageLicense", label: "만 16세 이상이며, 원동기장치자전거 이상 운전면허 보유자입니다", required: true },
  { key: "marketing", label: "이벤트·혜택 정보 수신 동의", required: false },
];

const LICENSE_TYPES = ["2종 원동기장치자전거", "2종 보통", "1종 보통", "1종 대형"];

export default function SignupScreen({
  onBack,
  onDone,
  onHome,
  toast,
  initialEmail,
}: {
  onBack: () => void;
  onDone: (id: string, name: string, licenseNumber: string, facePhoto: string | null) => void;
  onHome: () => void;
  toast: (msg: string) => void;
  initialEmail?: string;
}) {
  const [step, setStep] = useState<Step>("terms");

  // 1) 약관 동의
  const [agree, setAgree] = useState<Agreements>({
    service: false,
    privacy: false,
    location: false,
    ageLicense: false,
    marketing: false,
  });

  // 2) 기본 정보
  const [name, setName] = useState("");
  const [birth, setBirth] = useState("");
  const [phone, setPhone] = useState("");
  const [sentCode, setSentCode] = useState<string | null>(null);
  const [phoneCode, setPhoneCode] = useState("");
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [userId, setUserId] = useState(initialEmail ?? "");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");

  // 3) 운전면허 등록
  const [licenseType, setLicenseType] = useState(LICENSE_TYPES[0]);
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseExpiry, setLicenseExpiry] = useState("");
  const [licensePhoto, setLicensePhoto] = useState<string | null>(null);
  const [licenseVerified, setLicenseVerified] = useState(false);
  const [licenseChecking, setLicenseChecking] = useState(false);
  const [licenseError, setLicenseError] = useState<string | null>(null);
  const [licenseMethod, setLicenseMethod] = useState<"scan" | "manual">("scan");
  const [manualLicenseConfirmed, setManualLicenseConfirmed] = useState(false);
  const [facePhoto, setFacePhoto] = useState<string | null>(null);
  const [faceVerified, setFaceVerified] = useState(false);
  const [faceChecking, setFaceChecking] = useState(false);
  const [faceError, setFaceError] = useState<string | null>(null);
  const [signupSaving, setSignupSaving] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const camRef = useRef<CameraCaptureHandle>(null);

  const allRequiredAgreed = AGREE_ITEMS.filter((a) => a.required).every((a) => agree[a.key]);
  const allAgreed = AGREE_ITEMS.every((a) => agree[a.key]);

  const phoneDigits = phone.replace(/\D/g, "");
  const idValid = /\S+@\S+\.\S+/.test(userId);
  const pwValid = pw.length >= 8;
  const infoValid = name.trim().length > 0 && birth.length === 8 && phoneVerified && idValid && pwValid && pw === pw2;

  const licenseValid = licenseNumber.trim().length > 0 && licenseExpiry.length > 0 && (licenseVerified || manualLicenseConfirmed);

  const activeIndex = STEPS.indexOf(step === "done" ? "face" : step);

  const canGoNext = useMemo(() => {
    if (step === "terms") return allRequiredAgreed;
    if (step === "info") return infoValid;
    if (step === "license") return licenseValid;
    if (step === "face") return true;
    return false;
  }, [step, allRequiredAgreed, infoValid, licenseValid, faceVerified]);

  function toggleAgree(key: AgreeKey) {
    setAgree((prev) => ({ ...prev, [key]: !prev[key] }));
  }
  function toggleAgreeAll() {
    const next = !allAgreed;
    setAgree({ service: next, privacy: next, location: next, ageLicense: next, marketing: next });
  }

  function sendCode() {
    if (phoneDigits.length < 10) {
      setPhoneError("휴대폰 번호를 정확히 입력해주세요.");
      return;
    }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setSentCode(code);
    setPhoneVerified(false);
    setPhoneCode("");
    setPhoneError(null);
    toast(`인증번호가 발송됐어요 (데모 코드: ${code})`);
  }
  function verifyCode() {
    if (!sentCode) return;
    if (phoneCode.trim() === sentCode) {
      setPhoneVerified(true);
      setPhoneError(null);
    } else {
      setPhoneVerified(false);
      setPhoneError("인증번호가 일치하지 않아요.");
    }
  }

  async function captureAndCheck() {
    const frame = camRef.current?.capture();
    if (!frame) {
      setLicenseError("카메라 화면을 아직 불러오지 못했어요. 잠시 후 다시 시도해주세요.");
      return;
    }
    setLicenseChecking(true);
    setLicenseError(null);
    try {
      const res = await fetch("/api/vision-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: frame, mode: "license" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "판별에 실패했어요.");
      if (!data.pass) {
        const msg = data.reason || "다시 시도해주세요.";
        setLicenseError(msg);
        return;
      }
      setLicensePhoto(frame);
      setLicenseVerified(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "판별 중 오류가 발생했어요.";
      setLicenseError(msg);
    } finally {
      setLicenseChecking(false);
    }
  }

  async function captureFace() {
    const frame = camRef.current?.capture();
    if (!frame) { setFaceError("카메라 화면을 아직 불러오지 못했어요. 잠시 후 다시 시도해주세요."); return; }
    setFaceChecking(true); setFaceError(null);
    try {
      const response = await fetch("/api/vision-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: frame, mode: "face" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "판별에 실패했어요.");
      if (!data.pass) { setFaceError(data.reason || "정면 얼굴이 잘 보이도록 다시 촬영해주세요."); return; }
      setFacePhoto(frame); setFaceVerified(true);
    } catch (error) { setFaceError(error instanceof Error ? error.message : "얼굴 등록 중 오류가 발생했어요."); }
    finally { setFaceChecking(false); }
  }

  async function completeSignup() {
    setSignupSaving(true);
    setSignupError(null);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, password: pw, name, licenseNumber, licenseType, licenseExpiry, facePhoto }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "회원 정보를 저장하지 못했어요.");
      onDone(userId, name, licenseNumber, facePhoto);
    } catch (error) {
      setSignupError(error instanceof Error ? error.message : "회원 정보를 저장하지 못했어요.");
    } finally {
      setSignupSaving(false);
    }
  }

  function goNext() {
    if (!canGoNext) return;
    if (step === "terms") setStep("info");
    else if (step === "info") setStep("license");
    else if (step === "license") setStep("face");
    else if (step === "face") void completeSignup();
  }
  function goPrev() {
    if (step === "terms") return onBack();
    if (step === "info") setStep("terms");
    else if (step === "license") setStep("info");
    else if (step === "face") setStep("license");
  }

  if (step === "done") {
    return (
      <div className="hero-main">
        <div className="hero-icon">🎉</div>
        <div className="hero-title">
          {name || "회원"}님, 가입을 환영해요!
        </div>
        <div className="hero-sub">면허 정보 등록을 마쳤어요. 얼굴 등록을 건너뛴 경우, 첫 대여 전 실시간 얼굴 인증이 필요해요.</div>
        <div className="card summary-card">
          <div className="summary-row">
            <span className="k">이름</span>
            <span className="v">{name}</span>
          </div>
          <div className="summary-row">
            <span className="k">면허 종류</span>
            <span className="v">{licenseType}</span>
          </div>
          <div className="summary-row">
            <span className="k">면허 번호</span>
            <span className="v">{licenseNumber}</span>
          </div>
        </div>
        <button className="btn btn-primary hero-cta" onClick={() => onDone(userId, name, licenseNumber, facePhoto)}>
          RE:Kick 시작하기
        </button>
      </div>
    );
  }

  return (
    <div className="app-main">
      <div className="page-head">
        <button className="back-btn" onClick={goPrev}>
          ←
        </button>
        <div className="titles">
          <div className="scr-title" style={{ fontSize: 17 }}>
            회원가입
          </div>
          <div className="scr-sub" style={{ fontSize: 12 }}>
            {STEP_TITLE[step]}
          </div>
        </div>
        <HomeButton onHome={onHome} />
      </div>

      <div>
        <div className="step-track">
          {STEPS.map((s, i) => (
            <span key={s} className={"seg" + (i <= activeIndex ? " done" : "")} />
          ))}
        </div>
        <div className="step-label">
          STEP {activeIndex + 1} / {STEPS.length}
        </div>
      </div>

      {step === "terms" && (
        <>
          <div className="agree-all" onClick={toggleAgreeAll}>
            <span className={"agree-check" + (allAgreed ? " on" : "")}></span>
            약관 전체 동의
          </div>
          <div className="agree-list">
            {AGREE_ITEMS.map((item) => (
              <div className="agree-row" key={item.key} onClick={() => toggleAgree(item.key)}>
                <span className={"agree-check" + (agree[item.key] ? " on" : "")}></span>
                <span className={"tag" + (item.required ? "" : " opt")}>{item.required ? "필수" : "선택"}</span>
                <span className="txt">{item.label}</span>
                <span className="chev">›</span>
              </div>
            ))}
          </div>
        </>
      )}

      {step === "info" && (
        <>
          <div className="field">
            <label className="field-label">이름</label>
            <input className="text-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="홍길동" />
          </div>
          <div className="field">
            <label className="field-label">생년월일</label>
            <input
              className="text-input"
              value={birth}
              onChange={(e) => setBirth(e.target.value.replace(/\D/g, "").slice(0, 8))}
              placeholder="YYYYMMDD"
              inputMode="numeric"
            />
          </div>
          <div className="field">
            <label className="field-label">휴대폰 번호</label>
            <div className="input-row">
              <input
                className="text-input"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 11));
                  setPhoneVerified(false);
                }}
                placeholder="01012345678"
                inputMode="numeric"
                disabled={phoneVerified}
              />
              <button className="btn-mini" onClick={sendCode} disabled={phoneVerified}>
                {sentCode ? "재발송" : "인증번호 받기"}
              </button>
            </div>
            {sentCode && !phoneVerified && (
              <div className="input-row">
                <input
                  className="text-input"
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="인증번호 4자리"
                  inputMode="numeric"
                />
                <button className="btn-mini" onClick={verifyCode}>
                  확인
                </button>
              </div>
            )}
            {phoneVerified && <div className="field-hint">✓ 휴대폰 인증이 완료됐어요.</div>}
            {phoneError && <div className="field-hint error">{phoneError}</div>}
          </div>
          <div className="field">
            <label className="field-label">아이디 (이메일)</label>
            <input className="text-input" value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="rider@example.com" />
          </div>
          <div className="field">
            <label className="field-label">비밀번호</label>
            <input className="text-input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="8자 이상" />
          </div>
          <div className="field">
            <label className="field-label">비밀번호 확인</label>
            <input className="text-input" type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="비밀번호 재입력" />
            {pw2.length > 0 && pw !== pw2 && <div className="field-hint error">비밀번호가 일치하지 않아요.</div>}
          </div>
        </>
      )}

      {step === "license" && (
        <>
          <div className="field">
            <label className="field-label">면허 종류</label>
            <select className="select-input" value={licenseType} onChange={(e) => setLicenseType(e.target.value)}>
              {LICENSE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label">면허 번호</label>
            <input
              className="text-input"
              value={licenseNumber}
              onChange={(e) => { setLicenseNumber(e.target.value); setManualLicenseConfirmed(false); }}
              placeholder="12-34-567890-00"
            />
          </div>
          <div className="field">
            <label className="field-label">면허 만료일</label>
            <input
              className="text-input"
              value={licenseExpiry}
              onChange={(e) => { setLicenseExpiry(e.target.value.replace(/\D/g, "").slice(0, 8)); setManualLicenseConfirmed(false); }}
              placeholder="YYYYMMDD"
              inputMode="numeric"
            />
          </div>

          <div className="license-methods" role="group" aria-label="면허 인증 방식">
            <button className={`method-chip${licenseMethod === "scan" ? " active" : ""}`} onClick={() => { setLicenseMethod("scan"); setManualLicenseConfirmed(false); }}>카메라 스캔</button>
            <button className={`method-chip${licenseMethod === "manual" ? " active" : ""}`} onClick={() => { setLicenseMethod("manual"); setLicenseVerified(false); setLicensePhoto(null); setLicenseError(null); }}>직접 입력</button>
          </div>

          <div className="field">
            <label className="field-label">{licenseMethod === "scan" ? "면허증 촬영" : "수동 입력 확인"}</label>
            {licenseMethod === "scan" && licenseVerified && licensePhoto ? (
              <div className="agree-row" style={{ borderBottom: "none" }}>
                <img src={licensePhoto} className="thumb-preview" alt="" />
                <span className="txt">면허증 촬영이 확인됐어요.</span>
                <button className="btn-link" onClick={() => setLicenseVerified(false)}>
                  다시 촬영
                </button>
              </div>
            ) : licenseMethod === "scan" ? (
              <>
                <div className="viewfinder">
                  <CameraCapture ref={camRef} active={true} onError={setCameraError} />
                  <span className="corner c-tl"></span>
                  <span className="corner c-tr"></span>
                  <span className="corner c-bl"></span>
                  <span className="corner c-br"></span>
                  {licenseChecking && <div className="scanline"></div>}
                  {cameraError && <div className="camera-fallback">📷 {cameraError}</div>}
                </div>
                {licenseError && <div className="field-hint error">{licenseError}</div>}
                <button
                  className="btn btn-ghost"
                  disabled={licenseChecking || !!cameraError}
                  onClick={captureAndCheck}
                >
                  {licenseChecking ? "판별 중…" : "면허증 스캔하기"}
                </button>
              </>
            ) : (
              <div className="manual-license-card">
                <div className="banner warn">카메라를 사용할 수 없거나 스캔이 실패한 경우, 면허증 실물을 보고 직접 입력할 수 있어요.</div>
                <label className="manual-confirm"><input type="checkbox" checked={manualLicenseConfirmed} onChange={(e) => setManualLicenseConfirmed(e.target.checked)} /><span>입력한 면허 정보가 실물 면허증과 일치하며, 허위 입력 시 대여가 제한될 수 있음을 확인합니다.</span></label>
                <span className="field-hint">대여 전 면허번호와 실시간 얼굴을 다시 확인합니다.</span>
              </div>
            )}
          </div>
        </>
      )}

      {step === "face" && (
        <>
          <div className="safety-alert" role="alert"><span>🔐</span><div><b>얼굴 등록은 탑승 전 본인 확인에만 사용됩니다.</b><br />등록 사진과 실시간 셀피를 비교해 무단 이용을 줄입니다.</div></div>
          {faceVerified && facePhoto ? (
            <div className="agree-row" style={{ borderBottom: "none" }}><img src={facePhoto} className="thumb-preview" alt="등록한 얼굴" /><span className="txt">기준 얼굴 등록이 완료됐어요.</span><button className="btn-link" onClick={() => setFaceVerified(false)}>다시 촬영</button></div>
          ) : <><div className="face-guidance"><b>정면 얼굴을 등록해주세요</b><span>밝은 곳에서 마스크·모자를 벗고 정면을 바라보세요.</span></div><div className="viewfinder"><CameraCapture ref={camRef} active={true} onError={setCameraError} /><span className="corner c-tl" /><span className="corner c-tr" /><span className="corner c-bl" /><span className="corner c-br" />{faceChecking && <div className="scanline" />}{cameraError && <div className="camera-fallback">📷 {cameraError}</div>}</div>{faceError && <div className="field-hint error">{faceError}</div>}<button className="btn btn-ghost" disabled={faceChecking || !!cameraError} onClick={captureFace}>{faceChecking ? "등록 중…" : "기준 얼굴 등록하기"}</button></>}
          {!faceVerified && <div className="banner warn">지금은 건너뛸 수 있지만, 첫 대여 전에는 얼굴 등록과 실시간 대조를 완료해야 합니다.</div>}
        </>
      )}

      <div style={{ flex: 1 }}></div>
      {signupError && <div className="field-hint error">{signupError}</div>}
      <button className="btn btn-primary" disabled={!canGoNext || signupSaving} onClick={goNext}>
        {signupSaving ? "회원 정보 저장 중…" : step === "face" ? (faceVerified ? "가입 완료하기" : "얼굴 등록 건너뛰고 가입 완료") : "다음"}
      </button>
    </div>
  );
}
