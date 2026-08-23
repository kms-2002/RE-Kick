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
import { TabKey } from "./components/BottomNav";

type Screen = "splash" | "signup" | "map" | "safety" | "history" | "mypage" | "auth" | "helmet" | "unlock";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [reserved, setReserved] = useState<Scooter | null>(null);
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

  function finishSignup() {
    toast("회원가입이 완료됐어요! 바로 이용해보세요.");
    setScreen("map");
  }

  function finishRide() {
    setReserved(null);
    setScreen("map");
  }

  function goHome() {
    setReserved(null);
    setScreen("splash");
  }

  return (
    <PhoneFrame>
      {screen === "splash" && <Splash onStart={() => setScreen("map")} onSignup={() => setScreen("signup")} />}
      {screen === "signup" && (
        <SignupScreen onBack={() => setScreen("splash")} onDone={finishSignup} onHome={goHome} toast={toast} />
      )}
      {screen === "map" && <MapScreen onReserve={reserveScooter} onNavigate={goToTab} onHome={goHome} toast={toast} />}
      {screen === "safety" && <SafetyScreen onNavigate={goToTab} onHome={goHome} />}
      {screen === "history" && <HistoryScreen onNavigate={goToTab} onHome={goHome} />}
      {screen === "mypage" && <MyPageScreen onNavigate={goToTab} onHome={goHome} toast={toast} />}
      {screen === "auth" && reserved && (
        <AuthScreen scooterId={reserved.id} onBack={() => setScreen("map")} onDone={() => setScreen("helmet")} onHome={goHome} />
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
