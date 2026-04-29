import { useMemo } from "react";
import { Hospital } from "@/data/mockData";
import { ExternalLink, MapPin } from "lucide-react";

interface Props {
  hospitals: Hospital[];
  selected?: Hospital | null;
  userLocation?: { lat: number; lng: number } | null;
  height?: number;
}

/**
 * Embedded map using OpenStreetMap (no API key required, free, real data).
 * - Shows a bounding box around all provided hospitals.
 * - Drops a marker on the selected hospital.
 * - "Open larger map" link launches osm.org for full pan/zoom.
 */
export default function HospitalsMap({ hospitals, selected, userLocation, height = 360 }: Props) {
  const { bbox, marker, centerLabel } = useMemo(() => {
    const points = hospitals.map((h) => ({ lat: h.lat, lng: h.lng }));
    if (userLocation) points.push(userLocation);

    if (points.length === 0) {
      return {
        bbox: "90.30,23.65,90.50,23.85", // Dhaka default
        marker: null as { lat: number; lng: number } | null,
        centerLabel: "Dhaka, Bangladesh",
      };
    }

    const lats = points.map((p) => p.lat);
    const lngs = points.map((p) => p.lng);
    let minLat = Math.min(...lats);
    let maxLat = Math.max(...lats);
    let minLng = Math.min(...lngs);
    let maxLng = Math.max(...lngs);

    // Pad bbox so markers aren't on the edge
    const padLat = Math.max(0.01, (maxLat - minLat) * 0.25);
    const padLng = Math.max(0.01, (maxLng - minLng) * 0.25);
    minLat -= padLat;
    maxLat += padLat;
    minLng -= padLng;
    maxLng += padLng;

    const m = selected ? { lat: selected.lat, lng: selected.lng } : points[0];

    return {
      bbox: `${minLng.toFixed(4)},${minLat.toFixed(4)},${maxLng.toFixed(4)},${maxLat.toFixed(4)}`,
      marker: m,
      centerLabel: selected?.name ?? `${hospitals.length} location${hospitals.length === 1 ? "" : "s"}`,
    };
  }, [hospitals, selected, userLocation]);

  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${
    marker ? `&marker=${marker.lat},${marker.lng}` : ""
  }`;

  const externalUrl = marker
    ? `https://www.openstreetmap.org/?mlat=${marker.lat}&mlon=${marker.lng}#map=15/${marker.lat}/${marker.lng}`
    : `https://www.openstreetmap.org/#map=12/23.78/90.40`;

  const googleMapsUrl = selected
    ? `https://www.google.com/maps/search/?api=1&query=${selected.lat},${selected.lng}`
    : `https://www.google.com/maps/search/?api=1&query=hospitals+near+Dhaka`;

  return (
    <div className="glass-card overflow-hidden animate-fade-in-up">
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-7 w-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
            <MapPin className="h-3.5 w-3.5 text-cyan-300" />
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Live map</p>
            <p className="text-sm font-semibold text-slate-200 truncate">{centerLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.04] text-slate-300 hover:bg-cyan-500/10 hover:text-cyan-300 ring-1 ring-white/10 transition-colors"
          >
            OSM <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.04] text-slate-300 hover:bg-blue-500/10 hover:text-blue-300 ring-1 ring-white/10 transition-colors"
          >
            Google Maps <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
      <iframe
        title="Hospitals map"
        src={src}
        style={{ width: "100%", height, border: 0, display: "block" }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
