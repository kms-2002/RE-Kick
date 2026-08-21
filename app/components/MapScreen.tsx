"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker as LeafletMarker } from "leaflet";
import "leaflet/dist/leaflet.css";
import BottomNav, { TabKey } from "./BottomNav";
import { IconFilter, IconLocate, IconMenu, IconRefresh, IconSearch } from "./Icons";

export type Scooter = {
  id: string;
  lat: number;
  lng: number;
  battery: number;
  distance: string;
};

// 경상국립대학교 가좌캠퍼스(진주) 중심 좌표
const GNU_CENTER: [number, number] = [35.1539, 128.0986];
const DEFAULT_ZOOM = 16;

const SCOOTERS: Scooter[] = [
  { id: "RK-014", lat: 35.1546, lng: 128.0993, battery: 88, distance: "40m" },
  { id: "RK-027", lat: 35.1552, lng: 128.0975, battery: 62, distance: "120m" },
  { id: "RK-033", lat: 35.1541, lng: 128.0989, battery: 95, distance: "15m" },
  { id: "RK-041", lat: 35.1533, lng: 128.1001, battery: 34, distance: "210m" },
  { id: "RK-052", lat: 35.1528, lng: 128.0978, battery: 77, distance: "180m" },
  { id: "RK-063", lat: 35.152, lng: 128.0992, battery: 12, distance: "260m" },
];

function pinImageSrc(fill: string) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="42" viewBox="0 0 34 42">' +
    '<path d="M17 1C8.4 1 1.3 8 1.3 16.6c0 11.6 15.7 23.4 15.7 23.4s15.7-11.8 15.7-23.4C32.7 8 25.6 1 17 1z" fill="' +
    fill +
    '" stroke="#ffffff" stroke-width="2.4"/>' +
    '<circle cx="17" cy="16.6" r="9.6" fill="#ffffff"/>' +
    '<text x="17" y="21" font-size="13" text-anchor="middle">🛴</text>' +
    "</svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

export default function MapScreen({
  onReserve,
  onNavigate,
  onHome,
  toast,
}: {
  onReserve: (scooter: Scooter) => void;
  onNavigate: (tab: TabKey) => void;
  onHome: () => void;
  toast: (msg: string) => void;
}) {
  const mapDivRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<Record<string, LeafletMarker>>({});
  const userMarkerRef = useRef<LeafletMarker | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const selected = SCOOTERS.find((s) => s.id === selectedId) ?? null;

  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return;
    let cancelled = false;

    import("leaflet").then((L) => {
      if (cancelled || !mapDivRef.current || mapRef.current) return;

      const map = L.map(mapDivRef.current, {
        center: GNU_CENTER,
        zoom: DEFAULT_ZOOM,
        zoomControl: false,
        attributionControl: true,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      mapRef.current = map;

      map.on("click", () => setSelectedId(null));

      SCOOTERS.forEach((s) => {
        const icon = L.icon({
          iconUrl: pinImageSrc(s.battery < 15 ? "#94A3AD" : "#069FDB"),
          iconSize: [34, 42],
          iconAnchor: [17, 42],
        });
        const marker = L.marker([s.lat, s.lng], { icon }).addTo(map);
        marker.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          setSelectedId(s.id);
        });
        markersRef.current[s.id] = marker;
      });

      setMapReady(true);
    });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markersRef.current = {};
      userMarkerRef.current = null;
      setMapReady(false);
    };
  }, []);

  // 실제 GPS 위치 추적
  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, maximumAge: 15000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  // 내 위치 마커 표시/갱신
  useEffect(() => {
    if (!mapReady || !userPos) return;
    const map = mapRef.current;
    if (!map) return;
    import("leaflet").then((L) => {
      if (!mapRef.current) return;
      const latLng: [number, number] = [userPos.lat, userPos.lng];
      if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng(latLng);
        return;
      }
      const icon = L.divIcon({
        className: "user-dot-wrap",
        html: '<span class="user-dot"><span class="user-dot-core"></span></span>',
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      userMarkerRef.current = L.marker(latLng, { icon, interactive: false, zIndexOffset: 500 }).addTo(map);
    });
  }, [mapReady, userPos]);

  useEffect(() => {
    import("leaflet").then((L) => {
      SCOOTERS.forEach((s) => {
        const marker = markersRef.current[s.id];
        if (!marker) return;
        const isSelected = s.id === selectedId;
        const isLow = s.battery < 15;
        const fill = isSelected ? "#04729E" : isLow ? "#94A3AD" : "#069FDB";
        const size: [number, number] = isSelected ? [40, 49] : [34, 42];
        marker.setIcon(
          L.icon({
            iconUrl: pinImageSrc(fill),
            iconSize: size,
            iconAnchor: [size[0] / 2, size[1]],
          })
        );
        marker.setZIndexOffset(isSelected ? 1000 : 0);
      });
    });
  }, [selectedId]);

  function zoom(delta: number) {
    const map = mapRef.current;
    if (!map) return;
    map.setZoom(map.getZoom() + delta);
  }

  function recenter() {
    const map = mapRef.current;
    if (!map) return;
    if (userPos) {
      map.setView([userPos.lat, userPos.lng], DEFAULT_ZOOM);
      toast("내 위치로 이동했어요");
    } else {
      map.setView(GNU_CENTER, DEFAULT_ZOOM);
      toast("위치 권한이 없어 캠퍼스 중심으로 이동했어요");
    }
  }

  return (
    <div className="map-screen">
      <div className="map-canvas">
        <div ref={mapDivRef} style={{ position: "absolute", inset: 0 }} />

        <div className="map-topbar">
          <span className="map-pill">🛴 전동킥보드</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="map-icon-btn" onClick={onHome} aria-label="처음으로" title="처음으로">
              <span aria-hidden="true">↻</span>
            </button>
            <button className="map-icon-btn" onClick={() => toast("메뉴는 준비 중이에요")}>
              <IconMenu />
            </button>
          </div>
        </div>

        <div className="map-zoom">
          <button onClick={() => zoom(1)}>+</button>
          <button onClick={() => zoom(-1)}>−</button>
        </div>

        <div className="map-fabs">
          <button className="map-icon-btn" onClick={() => toast("장소를 검색해보세요")}>
            <IconSearch />
          </button>
          <button className="map-icon-btn" onClick={() => toast("새로고침했어요")}>
            <IconRefresh />
          </button>
          <button className="map-icon-btn" onClick={recenter}>
            <IconLocate />
          </button>
          <button className="map-icon-btn" onClick={() => toast("필터는 준비 중이에요")}>
            <IconFilter />
          </button>
        </div>
      </div>

      <div className="map-sheet">
        {selected ? (
          <div className="scooter-sheet">
            <div className="head">
              <span className="id">{selected.id}</span>
              <button className="close-btn" onClick={() => setSelectedId(null)}>
                ✕
              </button>
            </div>
            <div className="meta-row">
              <span>
                배터리 <b>{selected.battery}%</b>
              </span>
              <span>
                거리 <b>{selected.distance}</b>
              </span>
            </div>
            {selected.battery < 15 ? (
              <div className="low-warning">🔋 배터리가 부족해 대여할 수 없어요. 다른 킥보드를 선택해주세요.</div>
            ) : (
              <button className="btn btn-primary" onClick={() => onReserve(selected)}>
                이 킥보드 예약하기
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="sheet-title">내 주변 킥보드 · {SCOOTERS.length}대</div>
            <div className="list-rows">
              {SCOOTERS.map((s) => (
                <button key={s.id} className="list-row" onClick={() => setSelectedId(s.id)}>
                  <span className="list-icon">🛴</span>
                  <span className="list-body">
                    <span className="t1">{s.id}</span>
                    <span className="t2">{s.distance} · 도보 1분</span>
                  </span>
                  <span className={"list-batt" + (s.battery < 15 ? " low" : "")}>{s.battery}%</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <BottomNav active="map" onNavigate={onNavigate} />
    </div>
  );
}
