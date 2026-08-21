import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RE:Kick — 전동킥보드 실시간 안전 인증 서비스",
  description: "지도에서 킥보드를 찾아 예약하고, 면허 재인증과 헬멧 착용 확인까지 마친 뒤 안전하게 탑승하는 서비스입니다.",
};

export const viewport: Viewport = {
  themeColor: "#172b3a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
