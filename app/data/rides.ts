export type Ride = {
  route: string;
  date: string;
  duration: string;
  distance: string;
  price: number;
};

export const RIDE_HISTORY: Ride[] = [
  { route: "공과대학 앞 → 도서관 앞", date: "08.13", duration: "12분", distance: "2.1km", price: 1200 },
  { route: "가좌캠퍼스 정문 → 사범대학", date: "08.11", duration: "8분", distance: "1.4km", price: 800 },
  { route: "학생회관 → 기숙사", date: "08.09", duration: "15분", distance: "2.8km", price: 1500 },
  { route: "도서관 앞 → 스포츠센터", date: "08.06", duration: "6분", distance: "1.0km", price: 600 },
];
