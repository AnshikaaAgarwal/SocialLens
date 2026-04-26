import React, { useState } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, CartesianGrid,
} from "recharts";
import { Panel, KPI, PageTitle, Empty, Pill, Insight } from "../components/UI";
import { useStore } from "../store";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, FileText, Users, Hash, Crown, ShieldAlert, Activity,
  PlayCircle, Plus,
} from "lucide-react";

const SENT_COLORS = { Positive: "#10b981", Negative: "#ef4444", Neutral: "#6b7280" };

export default function Overview() {
  const { snapshot, currentCase, analyzeCurrent, cases } = useStore();
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  if (!cases.length) {
    return (
      <div>
        <PageTitle icon={LayoutDashboard} title="Overview" subtitle="Get started by creating your first case." />
        <Empty title="No cases yet"
          hint="A case organizes a brand, keyword, platform & time range for analysis."
          action={<button className="btn" onClick={() => nav("/cases")}><Plus size={16} /> Create case</button>} />
      </div>
    );
  }

  const onAnalyze = async () => {
    setBusy(true);
    try { await analyzeCurrent(); } finally { setBusy(false); }
  };

  if (!snapshot) {
    return (
      <div>
        <PageTitle icon={LayoutDashboard} title={currentCase?.name || "Overview"}
          subtitle={`${currentCase?.platform} · ${currentCase?.keyword}`} />
        <Empty title="No analysis yet"
          hint="Run the full analysis to populate every module dashboard."
          action={<button className="btn" disabled={busy} onClick={onAnalyze}>
            <PlayCircle size={16} /> {busy ? "Analyzing…" : "Run Analysis"}
          </button>} />
      </div>
    );
  }

  const posts = snapshot.posts || [];
  const sentiment = snapshot.sentiment || {};
  const trends = snapshot.trends || [];
  const inf = snapshot.influencers || [];
  const fake = snapshot.fake?.summary || {};
  const net = snapshot.network?.metrics || {};
  const ano = snapshot.anomalies || {};
  const timeline = snapshot.timeline || [];

  const sentData = Object.entries(sentiment).map(([name, value]) => ({ name, value }));
  const trendData = trends.map(([name, value]) => ({ name: name.replace(/^#/, ""), value }));
  const totalLikes = posts.reduce((s, p) => s + (p.likes || 0), 0);
  const totalEng = posts.reduce((s, p) => s + (p.likes || 0) + (p.retweets || 0) + (p.replies || 0), 0);

  return (
    <div>
      <PageTitle icon={LayoutDashboard} title={currentCase?.name}
        subtitle={`${currentCase?.platform} · ${currentCase?.keyword} · ${posts.length} posts analyzed`}
        right={<button className="btn ghost" disabled={busy} onClick={onAnalyze}>
          <PlayCircle size={16} /> {busy ? "Analyzing…" : "Re-run analysis"}
        </button>} />

      <div className="grid cols-4" style={{ marginBottom: 16 }}>
        <KPI label="Posts" value={posts.length} icon={FileText} />
        <KPI label="Engagement" value={totalEng.toLocaleString()} icon={Activity} tone="green" />
        <KPI label="Top hashtag" value={trends[0]?.[0] || "—"} icon={Hash} tone="cyan" />
        <KPI label="Top influencer" value={inf[0]?.user || "—"} icon={Crown} tone="pink" />
      </div>

      <div className="grid cols-3" style={{ marginBottom: 16 }}>
        <Panel title="Sentiment distribution">
          {sentData.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={sentData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {sentData.map((d, i) => <Cell key={i} fill={SENT_COLORS[d.name] || "#6366f1"} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <Empty />}
          <div className="row" style={{ gap: 8, marginTop: 8 }}>
            {sentData.map(d => <Pill key={d.name} kind={d.name === "Positive" ? "pos" : d.name === "Negative" ? "neg" : "neu"}>{d.name}: {d.value}%</Pill>)}
          </div>
        </Panel>

        <Panel title="Top hashtags">
          {trendData.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={trendData.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#22d3ee" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <Empty />}
        </Panel>

        <Panel title="Sentiment over time">
          {timeline.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={timeline}>
                <defs>
                  <linearGradient id="ag" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="avg" stroke="#6366f1" fill="url(#ag)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <Empty hint="No timestamps in posts." />}
        </Panel>
      </div>

      <div className="grid cols-4" style={{ marginBottom: 16 }}>
        <KPI label="Network nodes" value={net.nodes || 0} icon={Users} />
        <KPI label="Communities" value={net.communities || 0} icon={Users} tone="cyan" />
        <KPI label="Anomalies" value={(ano.anomalies || []).length} icon={Activity} tone="warn" />
        <KPI label="Fake %" value={`${fake.fake_pct || 0}%`} icon={ShieldAlert} tone="pink" />
      </div>

      <div className="grid cols-2">
        <Panel title="Top influencers">
          <table className="table">
            <thead><tr><th>User</th><th>Eigen</th><th>Connections</th></tr></thead>
            <tbody>
              {(inf || []).slice(0, 6).map(i => (
                <tr key={i.user}><td>@{i.user}</td><td>{i.eigen}</td><td>{i.connections}</td></tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel title="Insights">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Insight>
              {sentiment.Positive >= 50
                ? `Positive sentiment dominates (${sentiment.Positive}%) — good time to amplify.`
                : sentiment.Negative >= 30
                ? `Negative sentiment is high (${sentiment.Negative}%) — investigate complaints.`
                : `Sentiment is mixed; monitor closely.`}
            </Insight>
            <Insight>Top conversation: <b>{trends[0]?.[0] || "—"}</b> mentioned {trends[0]?.[1] || 0} times.</Insight>
            <Insight>Detected <b>{(ano.anomalies || []).length}</b> engagement anomalies — see Real-Time tab.</Insight>
            <Insight>{fake.fake || 0} of {fake.total || 0} posts flagged as potentially fake.</Insight>
          </div>
        </Panel>
      </div>
    </div>
  );
}
