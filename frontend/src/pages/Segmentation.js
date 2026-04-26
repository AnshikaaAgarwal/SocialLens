import React, { useEffect, useState } from "react";
import { Users } from "lucide-react";
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, Legend,
} from "recharts";
import { Panel, KPI, Empty, Insight } from "../components/UI";
import RequireSnapshot from "../components/RequireSnapshot";
import { useStore } from "../store";
import { segmentApi } from "../api";

const COLORS = ["#6366f1", "#22d3ee", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];

export default function Segmentation() {
  return (
    <RequireSnapshot icon={Users} title="User Segmentation"
      subtitle="KMeans clustering on behavioral features (posts, likes, retweets).">
      <Inner />
    </RequireSnapshot>
  );
}

function Inner() {
  const { snapshot } = useStore();
  const [k, setK] = useState(3);
  const [data, setData] = useState(null);

  useEffect(() => {
    segmentApi({ posts: snapshot.posts || [], k }).then(r => setData(r.data));
  }, [snapshot, k]);

  if (!data) return <Empty title="Clustering…" />;
  const points = data.points || [];
  const clusters = data.clusters || [];
  const users = data.users || [];

  const series = clusters.map((c, i) => ({
    name: `Cluster ${i} (${c.size})`,
    color: COLORS[i % COLORS.length],
    data: points.filter(p => p.cluster === i).map(p => ({ x: p.x, y: p.y })),
  }));

  return (
    <div>
      <div className="row" style={{ gap: 12, marginBottom: 12 }}>
        <label className="muted">Clusters (k):</label>
        <input type="number" min="2" max="8" value={k} onChange={e => setK(Number(e.target.value))}
          style={{ width: 80 }} />
      </div>

      <div className="grid cols-3" style={{ marginBottom: 16 }}>
        <KPI label="Users" value={users.length} icon={Users} />
        <KPI label="Clusters" value={clusters.length} icon={Users} tone="cyan" />
        <KPI label="Largest cluster" value={Math.max(...clusters.map(c => c.size), 0)} icon={Users} tone="pink" />
      </div>

      <Panel title="Cluster scatter" hint="X = posts, Y = likes (engagement proxy)">
        <ResponsiveContainer width="100%" height={360}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" dataKey="x" name="posts" />
            <YAxis type="number" dataKey="y" name="likes" />
            <ZAxis range={[80, 80]} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} />
            <Legend />
            {series.map((s, i) => (
              <Scatter key={i} name={s.name} data={s.data} fill={s.color} />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </Panel>

      <div className="grid cols-2" style={{ marginTop: 16 }}>
        <Panel title="Cluster summary">
          <table className="table">
            <thead><tr><th>Cluster</th><th>Size</th><th>Centroid (posts, likes, rts)</th></tr></thead>
            <tbody>
              {clusters.map(c => (
                <tr key={c.cluster}>
                  <td><span className="tag" style={{ background: COLORS[c.cluster % COLORS.length], color: "white", border: "none" }}>{c.cluster}</span></td>
                  <td>{c.size}</td>
                  <td className="mono">{(c.centroid || []).join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel title="Top users per cluster">
          <table className="table">
            <thead><tr><th>User</th><th>Cluster</th><th>Posts</th><th>Likes</th></tr></thead>
            <tbody>
              {[...users].sort((a, b) => b.likes - a.likes).slice(0, 12).map(u => (
                <tr key={u.user}>
                  <td>@{u.user}</td>
                  <td><span className="tag" style={{ background: COLORS[u.cluster % COLORS.length], color: "white", border: "none" }}>{u.cluster}</span></td>
                  <td>{u.posts}</td><td>{u.likes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <div style={{ marginTop: 12 }}>
        <Insight>Identified <b>{clusters.length}</b> distinct user behaviors — target each with tailored creative.</Insight>
      </div>
    </div>
  );
}
