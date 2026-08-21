export type Ride = {
  id: string;
  route: string;
  date: string;
  month: string;
  monthLabel: string;
  duration: string;
  minutes: number;
  distance: string;
  km: number;
  price: number;
  avgSpeed: number;
  helmet: boolean;
  license: boolean;
};

export const RIDE_HISTORY: Ride[] = [
  {
    id: "RK-014",
    route: "공과대학 앞 → 도서관 앞",
    date: "08.13",
    month: "2026.08",
    monthLabel: "8월",
    duration: "12분",
    minutes: 12,
    distance: "2.1km",
    km: 2.1,
    price: 1200,
    avgSpeed: 10.5,
    helmet: true,
    license: true,
  },
  {
    id: "RK-027",
    route: "가좌캠퍼스 정문 → 사범대학",
    date: "08.11",
    month: "2026.08",
    monthLabel: "8월",
    duration: "8분",
    minutes: 8,
    distance: "1.4km",
    km: 1.4,
    price: 800,
    avgSpeed: 10.5,
    helmet: true,
    license: true,
  },
  {
    id: "RK-033",
    route: "학생회관 → 기숙사",
    date: "08.09",
    month: "2026.08",
    monthLabel: "8월",
    duration: "15분",
    minutes: 15,
    distance: "2.8km",
    km: 2.8,
    price: 1500,
    avgSpeed: 11.2,
    helmet: true,
    license: true,
  },
  {
    id: "RK-052",
    route: "도서관 앞 → 스포츠센터",
    date: "08.06",
    month: "2026.08",
    monthLabel: "8월",
    duration: "6분",
    minutes: 6,
    distance: "1.0km",
    km: 1.0,
    price: 600,
    avgSpeed: 10,
    helmet: false,
    license: true,
  },
  {
    id: "RK-041",
    route: "가좌캠퍼스 정문 → 공과대학",
    date: "07.29",
    month: "2026.07",
    monthLabel: "7월",
    duration: "10분",
    minutes: 10,
    distance: "1.8km",
    km: 1.8,
    price: 900,
    avgSpeed: 10.8,
    helmet: true,
    license: true,
  },
  {
    id: "RK-014",
    route: "사범대학 → 도서관 앞",
    date: "07.22",
    month: "2026.07",
    monthLabel: "7월",
    duration: "9분",
    minutes: 9,
    distance: "1.6km",
    km: 1.6,
    price: 800,
    avgSpeed: 10.7,
    helmet: true,
    license: true,
  },
  {
    id: "RK-063",
    route: "기숙사 → 학생회관",
    date: "07.15",
    month: "2026.07",
    monthLabel: "7월",
    duration: "14분",
    minutes: 14,
    distance: "2.5km",
    km: 2.5,
    price: 1300,
    avgSpeed: 10.7,
    helmet: true,
    license: true,
  },
];
