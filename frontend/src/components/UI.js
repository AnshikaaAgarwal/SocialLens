import React from "react";
import { Lightbulb } from "lucide-react";

export const Panel = ({ title, hint, right, children, className = "" }) => (
  <div className={`panel ${className}`}>
    {(title || right) && (
      <div className="row between" style={{ marginBottom: 10 }}>
        <div>
          {title && <h3>{title}</h3>}
          {hint && <div className="hint">{hint}</div>}
        </div>
        {right}
      </div>
    )}
    {children}
  </div>
);

export const KPI = ({ label, value, icon: Icon, tone = "", delta }) => (
  <div className={`kpi ${tone}`}>
    <div className="label">{label}</div>
    <div className="value">{value}</div>
    {delta != null && (
      <div className={`delta ${delta < 0 ? "down" : ""}`}>
        {delta > 0 ? "▲" : delta < 0 ? "▼" : "•"} {Math.abs(delta)}
      </div>
    )}
    {Icon && <div className="icon"><Icon size={18} /></div>}
  </div>
);

export const Insight = ({ children }) => (
  <div className="insight"><Lightbulb size={18} /><div>{children}</div></div>
);

export const Empty = ({ title = "No data yet", hint, action }) => (
  <div className="empty">
    <div style={{ fontWeight: 600, color: "var(--text)", marginBottom: 6 }}>{title}</div>
    {hint && <div style={{ fontSize: 13 }}>{hint}</div>}
    {action && <div style={{ marginTop: 12 }}>{action}</div>}
  </div>
);

export const Pill = ({ children, kind = "neu" }) => <span className={`pill ${kind}`}>{children}</span>;

export const Spinner = () => <span className="spinner" />;

export const PageTitle = ({ icon: Icon, title, subtitle, right }) => (
  <div className="row between page-title">
    <div className="row" style={{ gap: 12 }}>
      {Icon && (
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "white",
          display: "grid", placeItems: "center"
        }}><Icon size={20} /></div>
      )}
      <div>
        <h1>{title}</h1>
        {subtitle && <div className="subtitle">{subtitle}</div>}
      </div>
    </div>
    {right}
  </div>
);
