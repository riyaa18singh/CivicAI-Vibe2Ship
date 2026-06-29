import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
  withCredentials: true,
});

export const CATEGORIES = [
  { value: "pothole", label: "Pothole", icon: "AlertTriangle" },
  { value: "garbage", label: "Garbage", icon: "Trash2" },
  { value: "water_leakage", label: "Water Leakage", icon: "Droplets" },
  { value: "broken_streetlight", label: "Broken Streetlight", icon: "Lightbulb" },
  { value: "road_damage", label: "Road Damage", icon: "Construction" },
  { value: "fallen_tree", label: "Fallen Tree", icon: "TreeDeciduous" },
  { value: "drainage_issue", label: "Drainage Issue", icon: "Waves" },
];

export const STATUSES = ["pending", "assigned", "in_progress", "resolved"];

export const SEVERITY_COLORS = {
  low: "#22C55E",
  medium: "#F59E0B",
  high: "#EF4444",
};

export const STATUS_COLORS = {
  pending: "#94A3B8",
  assigned: "#2563EB",
  in_progress: "#F59E0B",
  resolved: "#22C55E",
};
