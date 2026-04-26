import React, { useState } from "react";
import { NavLink, useNavigate, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Smile, Hash, Network, Sparkles, ShieldAlert,
  Users, BarChart3, Megaphone, Crown, Activity, Swords, TrendingUp,
  FolderKanban, LogOut, FileDown, FileText, Bot
} from "lucide-react";
import { useStore } from "../store";
import { downloadReport } from "../api";
import Chatbot from "./Chatbot";

const NAV = [
  { group: "Workspace" },
  { to: "/cases", label: "Cases", icon: FolderKanban },
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { group: "Analysis" },
  { to: "/sentiment", label: "Sentiment", icon: Smile },
  { to: "/trends", label: "Trends", icon: Hash },
  { to: "/network", label: "Network", icon: Network },
  { to: "/recommendation", label: "Recommendations", icon: Sparkles },
  { to: "/fake-news", label: "Fake News", icon: ShieldAlert },
  { to: "/segmentation", label: "Segmentation", icon: Users },
  { to: "/visualization", label: "Visualization", icon: BarChart3 },
  { group: "Growth" },
  { to: "/ads", label: "Ad Optimization", icon: Megaphone },
  { to: "/influencer", label: "Influencers", icon: Crown },
  { to: "/realtime", label: "Real-Time", icon: Activity },
  { to: "/competitor", label: "Competitor", icon: Swords },
  { to: "/prediction", label: "Prediction", icon: TrendingUp },
];

export default function Layout() {
  const { user, logout, cases, caseId, setCaseId, currentCase } = useStore();
  const nav = useNavigate();
  const loc = useLocation();
  const [downloading, setDownloading] = useState("");

  const initials = (user?.name || user?.email || "U")
    .split(/[ @.]/).filter(Boolean).slice(0, 2).map(s => s[0].toUpperCase()).join("");

  const dl = async (fmt) => {
    if (!caseId) return;
    setDownloading(fmt);
    try { await downloadReport(caseId, fmt); }
    finally { setDownloading(""); }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">SL</div>
          <div>
            <h1>SocialLens</h1>
            <small>Analytics Suite</small>
          </div>
        </div>
        <nav className="nav">
          {NAV.map((n, i) =>
            n.group ? (
              <div key={"g" + i} className="group">{n.group}</div>
            ) : (
              <NavLink key={n.to} to={n.to}
                className={({ isActive }) => isActive ? "active" : ""}>
                <n.icon /> <span>{n.label}</span>
              </NavLink>
            )
          )}
        </nav>
        <div className="user-card">
          <div className="avatar">{initials}</div>
          <div className="meta">
            <b>{user?.name || "Analyst"}</b>
            <span>{user?.email}</span>
          </div>
          <button title="Logout" onClick={() => { logout(); nav("/login"); }}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <h2>Dashboard</h2>
          <span className="grow" />
          {cases.length > 0 && (
            <div className="case-pill">
              <span>Case</span>
              <select
                value={caseId || ""}
                onChange={(e) => setCaseId(Number(e.target.value))}
                style={{
                  background: "transparent", border: "none", color: "var(--text)",
                  padding: 0, width: "auto", fontWeight: 600
                }}
              >
                {cases.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          {currentCase && (
            <>
              <button className="btn ghost" disabled={downloading === "html"} onClick={() => dl("html")}>
                <FileText size={16} /> HTML
              </button>
              <button className="btn" disabled={downloading === "pdf"} onClick={() => dl("pdf")}>
                <FileDown size={16} /> {downloading === "pdf" ? "..." : "PDF Report"}
              </button>
            </>
          )}
        </header>
        <div className="content">
          <Outlet key={loc.pathname} />
        </div>
        {currentCase && <Chatbot />}
      </main>
    </div>
  );
}
