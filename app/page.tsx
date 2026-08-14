"use client";

import { useRef, useState } from "react";
import PhoneFrame from "./components/PhoneFrame";
import Splash from "./components/Splash";
import MapScreen, { Scooter } from "./components/MapScreen";
import AuthScreen from "./components/AuthScreen";
import HelmetScreen from "./components/HelmetScreen";
import UnlockScreen from "./components/UnlockScreen";
import HistoryScreen from "./components/HistoryScreen";
import MyPageScreen from "./components/MyPageScreen";
import Toast from "./components/Toast";
import { TabKey } from "./components/BottomNav";

type Screen = "splash" | "map" | "history" | "mypage" | "auth" | "helmet" | "unlock";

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

  function finishRide() {
    setReserved(null);
    setScreen("map");
  }

  return (
    <PhoneFrame>
      {screen === "splash" && <Splash onStart={() => setScreen("map")} toast={toast} />}
      {screen === "map" && <MapScreen onReserve={reserveScooter} onNavigate={goToTab} toast={toast} />}
      {screen === "history" && <HistoryScreen onNavigate={goToTab} />}
      {screen === "mypage" && <MyPageScreen onNavigate={goToTab} toast={toast} />}
      {screen === "auth" && reserved && (
        <AuthScreen scooterId={reserved.id} onBack={() => setScreen("map")} onDone={() => setScreen("helmet")} />
      )}
      {screen === "helmet" && reserved && (
        <HelmetScreen scooterId={reserved.id} onBack={() => setScreen("auth")} onDone={() => setScreen("unlock")} />
      )}
      {screen === "unlock" && reserved && (
        <UnlockScreen scooter={reserved} onBack={() => setScreen("helmet")} onFinish={finishRide} />
      )}
      <Toast message={toastMsg} />
    </PhoneFrame>
  );
}
