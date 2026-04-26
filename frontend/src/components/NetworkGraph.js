import React, { useMemo } from "react";

const COLORS = ["#6366f1", "#22d3ee", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#ef4444", "#14b8a6"];

/**
 * Simple SVG network visualizer. No physics – uses circular layout
 * grouped by community for clarity.
 */
export default function NetworkGraph({ nodes = [], links = [], height = 420 }) {
  const layout = useMemo(() => {
    if (!nodes.length) return { positions: {}, w: 600, h: height };
    const w = 700;
    const h = height;
    const cx = w / 2, cy = h / 2;
    const groups = {};
    nodes.forEach(n => {
      const g = n.community ?? 0;
      (groups[g] = groups[g] || []).push(n);
    });
    const gKeys = Object.keys(groups);
    const ringR = Math.min(cx, cy) - 60;
    const positions = {};
    gKeys.forEach((g, gi) => {
      const groupAngle = (2 * Math.PI * gi) / gKeys.length;
      const gx = cx + ringR * 0.55 * Math.cos(groupAngle) * (gKeys.length > 1 ? 1 : 0);
      const gy = cy + ringR * 0.55 * Math.sin(groupAngle) * (gKeys.length > 1 ? 1 : 0);
      const arr = groups[g];
      arr.forEach((n, i) => {
        const a = (2 * Math.PI * i) / arr.length;
        const r = 50 + Math.min(80, arr.length * 6);
        positions[n.id] = { x: gx + r * Math.cos(a), y: gy + r * Math.sin(a), n };
      });
    });
    return { positions, w, h };
  }, [nodes, height]);

  if (!nodes.length) return <div className="empty">Run the analysis to see the social graph.</div>;

  const maxDeg = Math.max(...nodes.map(n => n.degree || 1), 1);

  return (
    <div className="scroll-x">
      <svg viewBox={`0 0 ${layout.w} ${layout.h}`} style={{ width: "100%", height: layout.h }}>
        {links.map((l, i) => {
          const a = layout.positions[l.source];
          const b = layout.positions[l.target];
          if (!a || !b) return null;
          return (
            <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke="rgba(99,102,241,.35)" strokeWidth="1" />
          );
        })}
        {nodes.map(n => {
          const p = layout.positions[n.id];
          if (!p) return null;
          const r = 6 + 14 * Math.sqrt((n.degree || 1) / maxDeg);
          const c = COLORS[(n.community || 0) % COLORS.length];
          return (
            <g key={n.id} transform={`translate(${p.x},${p.y})`}>
              <circle r={r} fill={c} stroke="white" strokeOpacity=".25" strokeWidth="1.5">
                <title>{n.id} • degree {n.degree} • eigen {n.eigen}</title>
              </circle>
              <text y={r + 12} textAnchor="middle" fontSize="11" fill="#cbd5e1">{n.id}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
