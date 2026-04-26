import React, { useEffect, useState } from "react";
import { Crown } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";
import { Panel, KPI, Empty, Insight } from "../components/UI";
import RequireSnapshot from "../components/RequireSnapshot";
import { useStore } from "../store";
import { influencersApi } from "../api";

export default function Influencer() {
  return (
    <RequireSnapshot icon={Crown} title="Influencer Detection"
      subtitle="Eigenvector centrality on the interaction graph.">
      <Inner />
    </RequireSnapshot>
  );
}

function Inner() {
  const { snapshot } = useStore();
  const [data, setData] = useState(snapshot.influencers ? { top: snapshot.influencers } : null);
  useEffect(() => {
    if (data) return;
    influencersApi({ posts: snapshot.posts || [] }).then(r => setData(r.data));
  }, [snapshot, data]);
  if (!data) return <Empty title="Computing…" />;
  const top = data.top || [];

  return (
    <div>
      <div className="grid cols-3" style={{ marginBottom: 16 }}>
        <KPI label="Influencers" value={top.length} icon={Crown} />
        <KPI label="Top user" value={top[0]?.user ? `@${top[0].user}` : "—"} icon={Crown} tone="pink" />
        <KPI label="Top score" value={top[0]?.eigen ?? 0} icon={Crown} tone="cyan" />
      </div>

      <Panel title="Eigenvector centrality">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={top}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="user" interval={0} angle={-25} textAnchor="end" height={70} />
            <YAxis /><Tooltip />
            <Bar dataKey="eigen" fill="#ec4899" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <div style={{ marginTop: 16 }}>
        <Panel title="Ranked influencers">
          <table className="table">
            <thead><tr><th>#</th><th>User</th><th>Eigen</th><th>Degree</th><th>Connections</th></tr></thead>
            <tbody>
              {top.map((t, i) => (
                <tr key={t.user}><td>{i + 1}</td><td>@{t.user}</td><td className="mono">{t.eigen}</td><td>{t.degree}</td><td>{t.connections}</td></tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <div style={{ marginTop: 12 }}>
        <Insight>Partner with @{top[0]?.user || "—"} for highest amplification potential.</Insight>
      </div>
    </div>
  );
}
