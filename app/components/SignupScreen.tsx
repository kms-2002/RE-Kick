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
}: {
  onBack: () => void;
  onDone: () => void;
  onHome: () => void;
  toast: (msg: string) => void;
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
  const [userId, setUserId] = useState("");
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

  // 4) 얼굴 등록
  const [facePhoto, setFacePhoto] = useState<string | null>(null);
  const [faceVerified, setFaceVerified] = useState(false);
  const [faceChecking, setFaceChecking] = useState(false);
  const [faceError, setFaceError] = useState<string | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const camRef = useRef<CameraCaptureHandle>(null);

  const allRequiredAgreed = AGREE_ITEMS.filter((a) => a.required).every((a) => agree[a.key]);
  const allAgreed = AGREE_ITEMS.every((a) => agree[a.key]);

  const phoneDigits = phone.replace(/\D/g, "");
  const idValid = /\S+@\S+\.\S+/.test(userId);
  const pwValid = pw.length >= 8;
  const infoValid = name.trim().length > 0 && birth.length === 8 && phoneVerified && idValid && pwValid && pw === pw2;

  const licenseValid = licenseNumber.trim().length > 0 && licenseExpiry.length > 0 && licenseVerified;

  const activeIndex = STEPS.indexOf(step === "done" ? "face" : step);

  const canGoNext = useMemo(() => {
    if (step === "terms") return allRequiredAgreed;
    if (step === "info") return infoValid;
    if (step === "license") return licenseValid;
    if (step === "face") return faceVerified;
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

  async function captureAndCheck(mode: "license" | "face") {
    const frame = camRef.current?.capture();
    if (!frame) {
      const msg = "카메라 화면을 아직 불러오지 못했어요. 잠시 후 다시 시도해주세요.";
      mode === "license" ? setLicenseError(msg) : setFaceError(msg);
      return;
    }
    if (mode === "license") {
      setLicenseChecking(true);
      setLicenseError(null);
    } else {
      setFaceChecking(true);
      setFaceError(null);
    }
    try {
      const res = await fetch("/api/vision-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: frame, mode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "판별에 실패했어요.");
      if (!data.pass) {
        const msg = data.reason || "다시 시도해주세요.";
        mode === "license" ? setLicenseError(msg) : setFaceError(msg);
        return;
      }
      if (mode === "license") {
        setLicensePhoto(frame);
        setLicenseVerified(true);
      } else {
        setFacePhoto(frame);
        setFaceVerified(true);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "판별 중 오류가 발생했어요.";
      mode === "license" ? setLicenseError(msg) : setFaceError(msg);
    } finally {
      mode === "license" ? setLicenseChecking(false) : setFaceChecking(false);
    }
  }

  function goNext() {
    if (!canGoNext) return;
    if (step === "terms") setStep("info");
    else if (step === "info") setStep("license");
    else if (step === "license") setStep("face");
    else if (step === "face") setStep("done");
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
        <div className="hero-sub">면허 정보와 얼굴 등록까지 모두 마쳤어요. 이제 탑승 전 재인증도 훨씬 빨라져요.</div>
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
        <button className="btn btn-primary hero-cta" onClick={onDone}>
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
              onChange={(e) => setLicenseNumber(e.target.value)}
              placeholder="12-34-567890-00"
            />
          </div>
          <div className="field">
            <label className="field-label">면허 만료일</label>
            <input
              className="text-input"
              value={licenseExpiry}
              onChange={(e) => setLicenseExpiry(e.target.value.replace(/\D/g, "").slice(0, 8))}
              placeholder="YYYYMMDD"
              inputMode="numeric"
            />
          </div>

          <div className="field">
            <label className="field-label">면허증 촬영</label>
            {licenseVerified && licensePhoto ? (
              <div className="agree-row" style={{ borderBottom: "none" }}>
                <img src={licensePhoto} className="thumb-preview" alt="" />
                <span className="txt">면허증 촬영이 확인됐어요.</span>
                <button className="btn-link" onClick={() => setLicenseVerified(false)}>
                  다시 촬영
                </button>
              </div>
            ) : (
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
                  onClick={() => captureAndCheck("license")}
                >
                  {licenseChecking ? "판별 중…" : "면허증 스캔하기"}
                </button>
              </>
            )}
          </div>
        </>
      )}

      {step === "face" && (
        <>
          <div className="banner warn">향후 대여할 때마다 이 사진으로 실시간 얼굴 대조를 진행해요. 정면을 바라보고 촬영해주세요.</div>
          {faceVerified && facePhoto ? (
            <div className="agree-row" style={{ borderBottom: "none" }}>
              <img src={facePhoto} className="thumb-preview" alt="" />
              <span className="txt">얼굴 등록이 완료됐어요.</span>
              <button className="btn-link" onClick={() => setFaceVerified(false)}>
                다시 촬영
              </button>
            </div>
          ) : (
            <>
              <div className="viewfinder">
                <CameraCapture ref={camRef} active={true} onError={setCameraError} />
                <span className="corner c-tl"></span>
                <span className="corner c-tr"></span>
                <span className="corner c-bl"></span>
                <span className="corner c-br"></span>
                {faceChecking && <div className="scanline"></div>}
                {cameraError && <div className="camera-fallback">📷 {cameraError}</div>}
              </div>
              {faceError && <div className="field-hint error">{faceError}</div>}
              <button className="btn btn-ghost" disabled={faceChecking || !!cameraError} onClick={() => captureAndCheck("face")}>
                {faceChecking ? "판별 중…" : "얼굴 촬영하기"}
              </button>
            </>
          )}
        </>
      )}

      <div style={{ flex: 1 }}></div>
      <button className="btn btn-primary" disabled={!canGoNext} onClick={goNext}>
        {step === "face" ? "가입 완료하기" : "다음"}
      </button>
    </div>
  );
}
