"use client";

import { useRef, useState } from "react";
import PhoneFrame from "./components/PhoneFrame";
import Splash from "./components/Splash";
import SignupScreen from "./components/SignupScreen";
import MapScreen, { Scooter } from "./components/MapScreen";
import AuthScreen from "./components/AuthScreen";
import HelmetScreen from "./components/HelmetScreen";
import UnlockScreen from "./components/UnlockScreen";
import HistoryScreen from "./components/HistoryScreen";
import MyPageScreen from "./components/MyPageScreen";
import SafetyScreen from "./components/SafetyScreen";
import Toast from "./components/Toast";
import LoginScreen, { LoggedInUser } from "./components/LoginScreen";
import { TabKey } from "./components/BottomNav";

type Screen = "splash" | "login" | "signup" | "map" | "safety" | "history" | "mypage" | "auth" | "helmet" | "unlock";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [reserved, setReserved] = useState<Scooter | null>(null);
  const [registeredFace, setRegisteredFace] = useState<string | null>(null);
  const [registeredLicenseNumber, setRegisteredLicenseNumber] = useState<string | null>(null);
  const [registeredId, setRegisteredId] = useState<string | null>(null);
  const [registeredName, setRegisteredName] = useState<string | null>(null);
  const [prefillEmail, setPrefillEmail] = useState<string | undefined>(undefined);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function toast(msg: string) {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 1800);
  }

  function reserveScooter(scooter: Scooter) {
    setReserved(scooter);
    setScreen("auth");
  }

  function goToTab(tab: TabKey) {
    setScreen(tab === "map" ? "map" : tab);
  }

  function goToSignup(email?: string) {
    setPrefillEmail(email);
    setScreen("signup");
  }

  function finishSignup(id: string, name: string, licenseNumber: string, facePhoto: string | null) {
    const normalizedLicenseNumber = licenseNumber.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    window.sessionStorage.setItem("rekick-license-number", normalizedLicenseNumber);
    setRegisteredLicenseNumber(normalizedLicenseNumber);
    setRegisteredFace(facePhoto);
    setRegisteredId(id);
    setRegisteredName(name);
    toast("회원가입이 완료됐어요! 바로 이용해보세요.");
    setScreen("map");
  }

  function finishRide() {
    setReserved(null);
    setScreen("map");
  }

  function finishLogin(user: LoggedInUser) {
    setRegisteredLicenseNumber(user.licenseNumber);
    setRegisteredFace(user.facePhoto);
    setRegisteredId(user.id);
    setRegisteredName(user.name);
    toast(`${user.name}님, 다시 오셨네요.`);
    setScreen("map");
  }

  async function updateName(name: string) {
    if (!registeredId) { toast("로그인 후 이용해주세요."); return; }
    try {
      const response = await fetch("/api/auth/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: registeredId, name }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "이름을 저장하지 못했어요.");
      setRegisteredName(data.name);
      toast("이름을 변경했어요.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "이름을 저장하지 못했어요.");
    }
  }

  function goHome() {
    setReserved(null);
    setScreen("splash");
  }

  return (
    <PhoneFrame>
      {screen === "splash" && <Splash onLogin={() => setScreen("login")} onSignup={() => goToSignup()} />}
      {screen === "login" && <LoginScreen onBack={() => setScreen("splash")} onSignup={goToSignup} onLogin={finishLogin} onHome={goHome} toast={toast} />}
      {screen === "signup" && (
        <SignupScreen onBack={() => setScreen("splash")} onDone={finishSignup} onHome={goHome} toast={toast} initialEmail={prefillEmail} />
      )}
      {screen === "map" && <MapScreen onReserve={reserveScooter} onNavigate={goToTab} onHome={goHome} toast={toast} />}
      {screen === "safety" && <SafetyScreen onNavigate={goToTab} onHome={goHome} />}
      {screen === "history" && <HistoryScreen onNavigate={goToTab} onHome={goHome} />}
      {screen === "mypage" && <MyPageScreen onNavigate={goToTab} onHome={goHome} toast={toast} riderName={registeredName} onUpdateName={updateName} />}
      {screen === "auth" && reserved && (
        <AuthScreen scooterId={reserved.id} referenceFace={registeredFace} registeredLicenseNumber={registeredLicenseNumber} riderName={registeredName} onBack={() => setScreen("map")} onDone={() => setScreen("helmet")} onHome={goHome} />
      )}
      {screen === "helmet" && reserved && (
        <HelmetScreen scooterId={reserved.id} onBack={() => setScreen("auth")} onDone={() => setScreen("unlock")} onHome={goHome} />
      )}
      {screen === "unlock" && reserved && (
        <UnlockScreen scooter={reserved} onBack={() => setScreen("helmet")} onFinish={finishRide} onHome={goHome} />
      )}
      <Toast message={toastMsg} />
    </PhoneFrame>
  );
}
