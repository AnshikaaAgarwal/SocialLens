import React from "react";
import { BarChart3 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, Legend, PieChart, Pie, Cell,
} from "recharts";
import { Panel, KPI, Empty } from "../components/UI";
import RequireSnapshot from "../components/RequireSnapshot";
import { useStore } from "../store";

const SENT_COLORS = { Positive: "#10b981", Negative: "#ef4444", Neutral: "#6b7280" };

export default function Visualization() {
  return (
    <RequireSnapshot icon={BarChart3} title="Visualization"
      subtitle="Engagement, reach and sentiment trends across the case.">
      <Inner />
    </RequireSnapshot>
  );
}

function Inner() {
  const { snapshot } = useStore();
  const posts = snapshot.posts || [];

  // Engagement by author (top 10)
  const byUser = {};
  posts.forEach(p => {
    const u = p.author || "?";
    byUser[u] = byUser[u] || { user: u, likes: 0, retweets: 0, replies: 0, posts: 0 };
    byUser[u].likes += p.likes || 0;
    byUser[u].retweets += p.retweets || 0;
    byUser[u].replies += p.replies || 0;
    byUser[u].posts += 1;
  });
  const topUsers = Object.values(byUser)
    .sort((a, b) => (b.likes + b.retweets) - (a.likes + a.retweets))
    .slice(0, 10);

  // Daily volume + engagement
  const byDay = {};
  posts.forEach(p => {
    const d = (p.created_at || "").slice(0, 10) || "?";
    byDay[d] = byDay[d] || { date: d, posts: 0, likes: 0 };
    byDay[d].posts += 1; byDay[d].likes += p.likes || 0;
  });
  const daily = Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date));

  const sentData = Object.entries(snapshot.sentiment || {}).map(([n, v]) => ({ name: n, value: v }));

  const totals = posts.reduce((a, p) => ({
    likes: a.likes + (p.likes || 0),
    rts: a.rts + (p.retweets || 0),
    rep: a.rep + (p.replies || 0),
  }), { likes: 0, rts: 0, rep: 0 });

  return (
    <div>
      <div className="grid cols-4" style={{ marginBottom: 16 }}>
        <KPI label="Posts" value={posts.length} icon={BarChart3} />
        <KPI label="Likes" value={totals.likes.toLocaleString()} icon={BarChart3} tone="green" />
        <KPI label="Retweets" value={totals.rts.toLocaleString()} icon={BarChart3} tone="cyan" />
        <KPI label="Replies" value={totals.rep.toLocaleString()} icon={BarChart3} tone="pink" />
      </div>

      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <Panel title="Daily post volume">
          {daily.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={daily}>
                <defs>
                  <linearGradient id="va" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" /><YAxis /><Tooltip />
                <Area type="monotone" dataKey="posts" stroke="#22d3ee" fill="url(#va)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <Empty />}
        </Panel>
        <Panel title="Daily engagement (likes)">
          {daily.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" /><YAxis /><Tooltip />
                <Line type="monotone" dataKey="likes" stroke="#ec4899" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <Empty />}
        </Panel>
      </div>

      <div className="grid cols-2">
        <Panel title="Top users by engagement">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={topUsers}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="user" interval={0} angle={-25} textAnchor="end" height={60} />
              <YAxis /><Tooltip /><Legend />
              <Bar dataKey="likes" stackId="a" fill="#6366f1" />
              <Bar dataKey="retweets" stackId="a" fill="#22d3ee" />
              <Bar dataKey="replies" stackId="a" fill="#ec4899" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Sentiment share">
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie data={sentData} dataKey="value" nameKey="name" outerRadius={110}>
                {sentData.map((d, i) => <Cell key={i} fill={SENT_COLORS[d.name] || "#6366f1"} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  );
}
