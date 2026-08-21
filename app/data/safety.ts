export type YearlyAccident = { year: string; cases: number };

// 자료: 한국도로교통공단(TAAS) 개인형 이동장치(PM) 교통사고 통계
export const ACCIDENT_TREND: YearlyAccident[] = [
  { year: "2020", cases: 897 },
  { year: "2021", cases: 1735 },
  { year: "2022", cases: 2386 },
  { year: "2023", cases: 2389 },
  { year: "2024", cases: 2232 },
];

export type Cause = { label: string; percent: number };

export const ACCIDENT_CAUSES: Cause[] = [
  { label: "헬멧 미착용", percent: 85 },
  { label: "무면허 운전", percent: 52 },
];

export type HighlightStat = { label: string; value: string; note: string };

export const HIGHLIGHT_STATS: HighlightStat[] = [
  { label: "2024년 사고 건수", value: "2,232건", note: "도로교통공단(TAAS)" },
  { label: "오토바이 대비 뇌손상 위험", value: "3.45배", note: "첼시 앤 웨스트민스터 병원 연구, 2026.08" },
  { label: "20세 이하 사고 증가", value: "43.8배", note: "2018→2022, 도로교통공단" },
  { label: "무면허 사고 비율", value: "52%", note: "2024년, 도로교통공단" },
];

export type SafetyNews = { title: string; source: string; date: string; url: string };

// 전동킥보드(개인형 이동장치) 관련 뉴스만 선별
export const SAFETY_NEWS: SafetyNews[] = [
  {
    title: "전동 킥보드 사고, 오토바이보다 뇌손상 위험 3.5배 높다",
    source: "인사이트",
    date: "2026.08",
    url: "https://www.insight.co.kr/news/567086",
  },
  {
    title: "[공포의 킥라니] ① 전동킥보드 사고 5년 새 2.5배…절반은 무면허",
    source: "뉴스핌",
    date: "2025.12.31",
    url: "https://www.newspim.com/news/view/20251231000383",
  },
  {
    title: "전동킥보드 사고, 10명 중 8명 헬멧 미착용이 원인",
    source: "무등일보",
    date: "2025",
    url: "https://www.mdilbo.com/detail/NDULL4/671431",
  },
  {
    title: "전동킥보드 5년새 사고 10배↑…청소년은 44배까지",
    source: "농민신문",
    date: "2025.10.30",
    url: "https://www.nongmin.com/article/20251030500527",
  },
];
