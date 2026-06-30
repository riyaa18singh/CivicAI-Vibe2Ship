import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { api, SEVERITY_COLORS } from "@/lib/api";
import { motion } from "framer-motion";

const makeIcon = (color, highPriority) => new L.DivIcon({
  className: "marker-drop",
  html: `<div class="marker-pulse ${highPriority ? 'marker-high' : ''}" style="background:${color}"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export default function CommunityMap() {
  const [issues, setIssues] = useState([]);
  useEffect(() => { api.get("/issues?limit=500").then((r) => setIssues(r.data)); }, []);

  const center = issues.length ? [issues[0].lat, issues[0].lng] : [40.7128, -74.006];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Live</div>
          <h1 className="font-display text-4xl font-black tracking-tighter" data-testid="map-title">Community Map</h1>
        </div>
        <div className="flex gap-2 text-xs">
          {Object.entries(SEVERITY_COLORS).map(([k, v]) => (
            <div key={k} className="glass-card px-3 py-1.5 rounded-full flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: v }} />
              <span className="capitalize">{k}</span>
            </div>
          ))}
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl overflow-hidden" data-testid="community-map">
        <div className="h-[70vh]">
          <MapContainer center={center} zoom={12} style={{ height: "100%", width: "100%" }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OSM" />
            {issues.map((i) => (
              <Marker key={i.issue_id} position={[i.lat, i.lng]} icon={makeIcon(SEVERITY_COLORS[i.severity], i.severity === 'high')}>
                <Popup>
                  <div className="min-w-[200px]">
                    {i.image_base64 && <img src={i.image_base64} alt="" className="w-full h-24 object-cover rounded-md mb-2" />}
                    <div className="font-bold text-sm">{i.title}</div>
                    <div className="text-xs text-gray-500">{i.address}</div>
                    <div className="mt-2 flex gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded-full text-white" style={{ background: SEVERITY_COLORS[i.severity] }}>{i.severity}</span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-200">{i.status}</span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </motion.div>
    </div>
  );
}
