'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat'; // Will attach to L
import type { ImpactRequest } from '@/lib/types';

// ── Urgency colour palette ──────────────────────────────────────────────────
const URGENCY_COLOR: Record<number, string> = {
  5: '#ef4444', // Red Critical
  4: '#f97316', // Orange
  3: '#eab308', // Yellow
  2: '#3b82f6', // Blue
  1: '#22c55e', // Green Low
};

const CATEGORY_EMOJI: Record<string, string> = {
  food: '🍞',
  medical: '🏥',
  shelter: '🏠',
  rescue: '🛟',
  other: '📍',
};

// ── Custom animated div icon ────────────────────────────────────────────────
function buildIcon(req: ImpactRequest, isSelected: boolean): L.DivIcon {
  const color = URGENCY_COLOR[req.urgency_level] ?? '#22c55e';
  const emoji = CATEGORY_EMOJI[req.category] ?? '📍';
  const size = isSelected ? 48 : 36;
  const isHighUrgency = req.urgency_level >= 4;

  return L.divIcon({
    className: '',
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `
      <div style="
        position: relative;
        width: ${size}px;
        height: ${size}px;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: dropBounce 0.6s cubic-bezier(.17,.67,.83,.67);
      ">
        <!-- Outer Expanding Ring -->
        ${isHighUrgency || isSelected ? `
        <div style="
          position: absolute;
          inset: -${size * 0.4}px;
          border-radius: 50%;
          border: 2px solid ${color};
          background: ${color}20;
          animation: radarPing 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>
        <div style="
          position: absolute;
          inset: -${size * 0.8}px;
          border-radius: 50%;
          background: ${color}10;
          animation: radarPing 2.5s cubic-bezier(0, 0, 0.2, 1) 0.5s infinite;
        "></div>` : ''}
        
        <!-- Inner Core Dot -->
        <div style="
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: ${color};
          box-shadow: 0 0 20px ${color}, inset 0 0 10px rgba(255,255,255,0.5);
          border: 2px solid #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
        ">
          <span style="font-size: ${size * 0.45}px; filter: drop-shadow(0 2px 2px rgba(0,0,0,0.5)); line-height: 1;">
            ${emoji}
          </span>
        </div>
      </div>
    `,
  });
}

// ── ZoomHandler: inside MapContainer context ─────────────────────────────────
function ZoomHandler({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 13, { duration: 2, easeLinearity: 0.1 });
    }
  }, [center, map]);
  return null;
}

// ── HeatmapLayer ──────────────────────────────────────────────────────────────
function HeatmapLayer({ requests }: { requests: ImpactRequest[] }) {
  const map = useMap();
  const layerRef = useRef<any>(null);

  useEffect(() => {
    if (typeof (L as any).heatLayer !== 'function') return;

    const points = requests.map(r => [r.latitude, r.longitude, r.urgency_level * 0.2]); // Lat, Lng, Intensity

    if (layerRef.current) {
      map.removeLayer(layerRef.current);
    }

    layerRef.current = (L as any).heatLayer(points, {
      radius: 25,
      blur: 15,
      maxZoom: 15,
      gradient: { 0.4: '#3b82f6', 0.6: '#22c55e', 0.8: '#eab308', 1.0: '#ef4444' }
    }).addTo(map);

    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
      }
    };
  }, [requests, map]);

  return null;
}

// ── Markers layer ─────────────────────────────────────────────────────────────
function MarkersLayer({
  requests,
  selectedId,
  onSelect,
}: {
  requests: ImpactRequest[];
  selectedId: string | null;
  onSelect: (req: ImpactRequest) => void;
}) {
  const map = useMap();
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    const currentIds = new Set(requests.map((r) => r.id));

    // Remove stale markers
    markersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    });

    // Add / update markers
    requests.forEach((req) => {
      const isSelected = req.id === selectedId;
      const icon = buildIcon(req, isSelected);
      const pos: L.LatLngExpression = [req.latitude, req.longitude];

      if (markersRef.current.has(req.id)) {
        const m = markersRef.current.get(req.id)!;
        m.setIcon(icon);
        m.setLatLng(pos);
      } else {
        const marker = L.marker(pos, { icon })
          .addTo(map)
          .on('click', () => onSelect(req));
        markersRef.current.set(req.id, marker);
      }
    });
  }, [requests, selectedId, map, onSelect]);

  useEffect(() => {
    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current.clear();
    };
  }, [map]);

  return null;
}

// ── Public component ─────────────────────────────────────────────────────────
interface LiveMapProps {
  requests: ImpactRequest[];
  flyToCenter: [number, number] | null;
  selectedId: string | null;
  onMarkerClick: (req: ImpactRequest) => void;
  viewMode: 'pins' | 'heatmap';
}

export default function LiveMap({ requests, flyToCenter, selectedId, onMarkerClick, viewMode }: LiveMapProps) {
  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10">
      <style>{`
        @keyframes radarPing {
          0% { transform: scale(0.5); opacity: 1; }
          100% { transform: scale(3); opacity: 0; }
        }
        @keyframes dropBounce {
          0%   { transform: translateY(-100px) scale(0.8); opacity: 0; }
          50%  { transform: translateY(10px) scale(1.1); opacity: 1; }
          75%  { transform: translateY(-5px) scale(0.95); }
          100% { transform: translateY(0) scale(1); }
        }
        .leaflet-container { background: #080808 !important; font-family: inherit; }
        .leaflet-popup-content-wrapper {
          background: rgba(10, 10, 10, 0.95) !important;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(59, 130, 246, 0.3) !important;
          border-radius: 16px !important;
          color: #fff !important;
          box-shadow: 0 10px 40px rgba(0,0,0,0.8) !important;
        }
        .leaflet-popup-tip { background: rgba(10, 10, 10, 0.95) !important; border-top: 1px solid rgba(59, 130, 246, 0.3); border-left: 1px solid rgba(59, 130, 246, 0.3); }
        .leaflet-popup-close-button { color: #888 !important; top: 8px !important; right: 8px !important; }
      `}</style>

      {/* Vignette Overlay */}
      <div className="absolute inset-0 pointer-events-none z-[400] shadow-[inset_0_0_100px_rgba(0,0,0,0.9)] mix-blend-multiply" />
      {/* Blue Tint Overlay */}
      <div className="absolute inset-0 pointer-events-none z-[400] bg-blue-500/5 mix-blend-screen" />

      <MapContainer
        center={[12.9716, 77.5946]}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        <ZoomHandler center={flyToCenter} />
        
        {viewMode === 'pins' && <MarkersLayer requests={requests} selectedId={selectedId} onSelect={onMarkerClick} />}
        {viewMode === 'heatmap' && <HeatmapLayer requests={requests} />}
      </MapContainer>
    </div>
  );
}

