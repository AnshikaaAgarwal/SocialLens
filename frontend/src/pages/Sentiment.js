import React, { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";
import { Smile, Search } from "lucide-react";
import { Panel, KPI, PageTitle, Empty, Pill, Insight } from "../components/UI";
import RequireSnapshot from "../components/RequireSnapshot";
import { useStore } from "../store";
import { sentimentApi } from "../api";

const COL = { Positive: "#10b981", Negative: "#ef4444", Neutral: "#6b7280" };

export default function Sentiment() {
  return (
    <RequireSnapshot icon={Smile} title="Sentiment Analysis"
      subtitle="NLP polarity scoring on every post — Positive / Negative / Neutral.">
      <SentimentInner />
    </RequireSnapshot>
  );
}

function SentimentInner() {
  const { snapshot } = useStore();
  const posts = snapshot.posts || [];
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("All");
  const [q, setQ] = useState("");

  useEffect(() => {
    sentimentApi(posts).then((r) => setData(r.data));
  }, [posts]);

  if (!data) return <Empty title="Computing…" />;
  const dist = data.distribution || {};
  const annotated = data.annotated || [];
  const tl = data.timeline || [];
  const filtered = annotated.filter(p =>
    (filter === "All" || p.sentiment === filter) &&
    (!q || (p.text || "").toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div>
      <div className="grid cols-4" style={{ marginBottom: 16 }}>
        <KPI label="Positive" value={`${dist.Positive || 0}%`} tone="green" icon={Smile} />
        <KPI label="Negative" value={`${dist.Negative || 0}%`} tone="warn" icon={Smile} />
        <KPI label="Neutral" value={`${dist.Neutral || 0}%`} tone="cyan" icon={Smile} />
        <KPI label="Total posts" value={annotated.length} icon={Smile} tone="pink" />
      </div>

      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <Panel title="Distribution">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={Object.entries(dist).map(([n, v]) => ({ name: n, value: v }))}
                dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>
                {Object.keys(dist).map((k) => <Cell key={k} fill={COL[k] || "#6366f1"} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Polarity timeline">
          {tl.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={tl}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" /><YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="pos" stackId="1" fill="#10b981" stroke="#10b981" />
                <Area type="monotone" dataKey="neu" stackId="1" fill="#6b7280" stroke="#6b7280" />
                <Area type="monotone" dataKey="neg" stackId="1" fill="#ef4444" stroke="#ef4444" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <Empty hint="Timestamps required" />}
        </Panel>
      </div>

      <Insight>
        {(dist.Negative || 0) > (dist.Positive || 0)
          ? `Negative sentiment is leading. Investigate top complaints.`
          : `Positive momentum dominates — amplify top-performing posts.`}
      </Insight>

      <Panel title="Posts" hint={`${filtered.length} of ${annotated.length}`} className="" >
        <div className="row" style={{ gap: 8, marginBottom: 10 }}>
          {["All", "Positive", "Negative", "Neutral"].map(s =>
            <button key={s} className={`btn ${filter === s ? "" : "ghost"}`} onClick={() => setFilter(s)}>{s}</button>
          )}
          <span className="grow" />
          <div className="row" style={{ width: 280 }}>
            <Search size={16} className="muted" />
            <input placeholder="Search posts…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
        </div>
        <div style={{ maxHeight: 360, overflow: "auto" }}>
          <table className="table">
            <thead><tr><th>Author</th><th>Sentiment</th><th>Polarity</th><th>Text</th></tr></thead>
            <tbody>
              {filtered.slice(0, 100).map((p, i) => (
                <tr key={i}>
                  <td>@{p.author || "—"}</td>
                  <td><Pill kind={p.sentiment === "Positive" ? "pos" : p.sentiment === "Negative" ? "neg" : "neu"}>{p.sentiment}</Pill></td>
                  <td className="mono">{p.polarity}</td>
                  <td>{p.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
