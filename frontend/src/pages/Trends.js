import React, { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  LineChart, Line,
} from "recharts";
import { Hash, TrendingUp } from "lucide-react";
import { Panel, KPI, Empty, Insight } from "../components/UI";
import RequireSnapshot from "../components/RequireSnapshot";
import { useStore } from "../store";
import { trendsApi } from "../api";

export default function Trends() {
  return (
    <RequireSnapshot icon={Hash} title="Trending Topics"
      subtitle="Hashtag frequency, keyword cloud and conversation volume.">
      <Inner />
    </RequireSnapshot>
  );
}

function Inner() {
  const { snapshot } = useStore();
  const [data, setData] = useState(null);
  useEffect(() => { trendsApi(snapshot.posts || []).then(r => setData(r.data)); }, [snapshot]);
  if (!data) return <Empty title="Computing…" />;

  const tags = (data.trends || []).map(([n, v]) => ({ name: n.replace(/^#/, ""), value: v }));
  const cloud = data.cloud || [];
  const vol = data.volume || [];
  const max = Math.max(...cloud.map(c => c[1]), 1);

  return (
    <div>
      <div className="grid cols-3" style={{ marginBottom: 16 }}>
        <KPI label="Hashtags" value={tags.length} icon={Hash} />
        <KPI label="Top tag" value={tags[0]?.name ? `#${tags[0].name}` : "—"} icon={TrendingUp} tone="cyan" />
        <KPI label="Conversation peaks" value={vol.length} icon={TrendingUp} tone="pink" />
      </div>

      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <Panel title="Top hashtags">
          {tags.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tags} layout="vertical" margin={{ left: 12 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={90} />
                <Tooltip />
                <Bar dataKey="value" fill="#22d3ee" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <Empty />}
        </Panel>

        <Panel title="Hourly volume">
          {vol.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={vol}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" /><YAxis /><Tooltip />
                <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <Empty />}
        </Panel>
      </div>

      <Panel title="Keyword cloud" hint="Most frequent meaningful words">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: 10 }}>
          {cloud.map(([w, c]) => {
            const size = 12 + (c / max) * 26;
            const opacity = 0.5 + (c / max) * 0.5;
            return (
              <span key={w} style={{
                fontSize: size, opacity,
                color: "var(--text)",
                padding: "4px 10px",
                background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 999,
              }}>{w}</span>
            );
          })}
        </div>
      </Panel>

      <div style={{ marginTop: 12 }}>
        <Insight>Conversation is dominated by <b>{tags[0]?.name ? `#${tags[0].name}` : "—"}</b> ({tags[0]?.value || 0} mentions). Use this hashtag in promoted content.</Insight>
      </div>
    </div>
  );
}
