import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api, CATEGORIES, SEVERITY_COLORS } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Upload, Camera, MapPin, Sparkles, CheckCircle2, Scan, Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

function CountUp({ value, suffix = "" }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf, start;
    const dur = 1200;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{n}{suffix}</>;
}

const defaultIcon = new L.DivIcon({
  className: "",
  html: `<div class="marker-pulse" style="background:#2563EB"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function MapPicker({ position, setPosition }) {
  useMapEvents({
    click(e) { setPosition([e.latlng.lat, e.latlng.lng]); },
  });
  return position ? <Marker position={position} icon={defaultIcon} /> : null;
}

export default function ReportIssue() {
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [classifying, setClassifying] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState("medium");
  const [address, setAddress] = useState("");
  const [position, setPosition] = useState([40.7128, -74.006]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileRef = useRef(null);
  const camRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Image too large (max 5MB)"); return; }
    setImage(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = async () => {
      setImageBase64(reader.result);
      // Trigger AI classify
      setClassifying(true);
      try {
        const r = await api.post("/ai/classify");
        setAiResult(r.data);
        setCategory(r.data.category);
        setSeverity(r.data.severity);
      } catch (e) { /* AI classify is best-effort */ } finally { setClassifying(false); }
    };
    reader.readAsDataURL(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  };

  const useCurrent = () => {
    if (!navigator.geolocation) { toast.error("Geolocation not supported"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition([pos.coords.latitude, pos.coords.longitude]);
        toast.success("Location set");
      },
      () => toast.error("Could not get location")
    );
  };

  const submit = async () => {
    if (!title || !description || !category || !address) { toast.error("Please fill all fields"); return; }
    setSubmitting(true);
    try {
      await api.post("/issues", {
        title, description, category, severity,
        image_base64: imageBase64,
        address,
        lat: position[0], lng: position[1],
        ai_summary: aiResult?.ai_summary,
      });
      setSuccess(true);
      setTimeout(() => navigate("/app/issues"), 1600);
    } catch (e) {
      toast.error("Failed to submit. Try again.");
    } finally { setSubmitting(false); }
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
          <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 0.6 }}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-12 h-12 text-white" />
          </motion.div>
          <h2 className="font-display text-3xl font-bold mt-6">Report submitted!</h2>
          <p className="text-muted-foreground mt-2">+25 XP earned · Redirecting…</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">New report</div>
        <h1 className="font-display text-4xl font-black tracking-tighter">Report an Issue</h1>
        <p className="text-muted-foreground mt-1">Snap, describe, locate. AI does the rest.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-5">
          {/* Image upload */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="glass-card rounded-2xl p-6 border-2 border-dashed border-border"
          >
            {image ? (
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative overflow-hidden rounded-xl">
                <img src={image} alt="preview" className="w-full h-60 object-cover rounded-xl" />
                {/* AI scanning beam overlay */}
                <AnimatePresence>
                  {classifying && (
                    <>
                      <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-blue-500/10 rounded-xl"
                      />
                      <motion.div
                        initial={{ y: 0 }} animate={{ y: 220 }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_20px_rgba(59,130,246,0.8)]"
                      />
                      <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute bottom-3 left-3 right-3 glass-card rounded-lg p-2 flex items-center gap-2"
                      >
                        <Scan className="w-4 h-4 text-blue-500 animate-pulse" />
                        <span className="text-xs font-mono">Scanning image with AI…</span>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
                <button onClick={() => { setImage(null); setImageBase64(null); setAiResult(null); }}
                  data-testid="remove-image-btn"
                  className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">Remove</button>
              </motion.div>
            ) : (
              <div className="text-center py-8">
                <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="font-semibold">Drag & drop your photo</p>
                <p className="text-xs text-muted-foreground">or choose from your device</p>
                <div className="flex gap-2 justify-center mt-4">
                  <Button onClick={() => fileRef.current?.click()} variant="outline" data-testid="upload-file-btn" className="rounded-full">
                    <Upload className="w-4 h-4 mr-1" /> Upload
                  </Button>
                  <Button onClick={() => camRef.current?.click()} variant="outline" data-testid="camera-btn" className="rounded-full">
                    <Camera className="w-4 h-4 mr-1" /> Camera
                  </Button>
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
                <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
              </div>
            )}

            <AnimatePresence>
              {aiResult && !classifying && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="mt-4 p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-emerald-500/10 border border-blue-500/20 space-y-3"
                  data-testid="ai-analysis-result"
                >
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-blue-600 font-semibold">
                    <Sparkles className="w-3.5 h-3.5" /> AI Analysis Complete
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Category</div>
                      <div className="font-semibold capitalize">{aiResult.category.replace("_", " ")}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Severity</div>
                      <div className="font-semibold uppercase">{aiResult.severity}</div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">AI Confidence</div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }} animate={{ width: `${aiResult.confidence * 100}%` }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500"
                          />
                        </div>
                        <span className="font-mono font-bold text-sm" data-testid="ai-confidence-pct">
                          <CountUp value={Math.round(aiResult.confidence * 100)} suffix="%" />
                        </span>
                      </div>
                    </div>
                    {aiResult.suggested_department && (
                      <div className="col-span-2 flex items-center gap-2 pt-1">
                        <Building2 className="w-4 h-4 text-emerald-600" />
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Suggested Department</div>
                          <div className="font-semibold text-sm">{aiResult.suggested_department}</div>
                        </div>
                      </div>
                    )}
                    {aiResult.ai_summary && (
                      <div className="col-span-2 text-xs italic text-muted-foreground pt-1 border-t border-border/40">
                        {aiResult.ai_summary}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Title & Description */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Big pothole on Main St"
                data-testid="title-input" className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="desc">Description</Label>
              <Textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={4}
                placeholder="Describe the issue, location detail, and any safety concern…"
                data-testid="description-input" className="mt-1.5" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="category-select" className="mt-1.5"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Severity</Label>
                <Select value={severity} onValueChange={setSeverity}>
                  <SelectTrigger data-testid="severity-select" className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm">Location</Label>
              <Button size="sm" variant="outline" onClick={useCurrent} data-testid="use-current-location-btn" className="rounded-full">
                <MapPin className="w-3.5 h-3.5 mr-1" /> Use current
              </Button>
            </div>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City"
              data-testid="address-input" className="mb-3" />
            <div className="rounded-xl overflow-hidden h-[320px]">
              <MapContainer center={position} zoom={13} style={{ height: "100%", width: "100%" }} key={position.join(",")}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OSM" />
                <MapPicker position={position} setPosition={setPosition} />
              </MapContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Tap the map to pin the exact spot.</p>
          </div>

          <Button onClick={submit} disabled={submitting} size="lg" data-testid="submit-issue-btn"
            className="w-full rounded-full text-base h-14 bg-gradient-to-r from-blue-600 to-emerald-500 hover:opacity-95">
            {submitting ? <span className="flex items-center gap-2"><span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" /> Submitting…</span> : "Submit Report"}
          </Button>
        </div>
      </div>
    </div>
  );
}
