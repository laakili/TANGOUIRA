"use client";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { thumb } from "@/lib/photos";

export interface MapPoint { rank: number; id: string; slug: string; name: string; region: string; image: string; lat: number; lng: number; rating: number; selected?: boolean }

// Pastille numérotée (même numéro que la liste) : compacte, sans chevauchement de libellés.
const icon = (selected: boolean, rank: number) => L.divIcon({
  className: "",
  html: `<div style="width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;
    background:${selected ? "#C9A227" : "#9B2419"};color:${selected ? "#1C0505" : "#fff"};font:800 12px/1 system-ui;
    border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.35)">${rank}</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14],
  tooltipAnchor: [0, -16],
});

function Fit({ points }: { points: MapPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    const b = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(b.pad(0.25), { maxZoom: 8, animate: true });
  }, [points, map]);
  return null;
}

export default function DestinationsMap({ points }: { points: MapPoint[] }) {
  return (
    <MapContainer center={[31.8, -7.1]} zoom={5} scrollWheelZoom={false} className="w-full h-full rounded-2xl z-0" style={{ minHeight: 420 }}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Fit points={points} />
      {points.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={icon(!!p.selected, p.rank)} title={p.name} zIndexOffset={p.selected ? 1000 : -p.rank}>
          <Tooltip direction="top">{p.name}</Tooltip>
          <Popup>
            <a href={`/explorer/destinations/${p.slug}`} style={{ display: "block", width: 200, textDecoration: "none", color: "#1C0505" }}>
              <img src={thumb(p.image)} alt={p.name} style={{ width: "100%", height: 100, objectFit: "cover", borderRadius: 8 }} />
              <strong style={{ display: "block", marginTop: 6, fontSize: 14 }}>{p.name}</strong>
              <span style={{ fontSize: 12, color: "#7A6A5A" }}>{p.region} · ★ {p.rating}</span>
              <span style={{ display: "block", fontSize: 12, color: "#9B2419", fontWeight: 700, marginTop: 4 }}>Découvrir →</span>
            </a>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
