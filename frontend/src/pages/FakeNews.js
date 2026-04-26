import React, { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Panel, KPI, Empty, Pill, Insight } from "../components/UI";
import RequireSnapshot from "../components/RequireSnapshot";
import { useStore } from "../store";
import { fakeNewsApi } from "../api";

export default function FakeNews() {
  return (
    <RequireSnapshot icon={ShieldAlert} title="Fake News Detection"
      subtitle="Tf-Idf + Logistic Regression classifier estimating misinformation risk.">
      <Inner />
    </RequireSnapshot>
  );
}

function Inner() {
  const { snapshot } = useStore();
  const [data, setData] = useState(snapshot.fake || null);
  const [text, setText] = useState("");
  const [check, setCheck] = useState(null);

  useEffect(() => {
    if (data) return;
    fakeNewsApi({ posts: snapshot.posts || [] }).then(r => setData(r.data));
  }, [snapshot, data]);

  const classify = async () => {
    if (!text.trim()) return;
    const r = await fakeNewsApi({ text });
    setCheck(r.data);
  };

  if (!data) return <Empty title="Scanning…" />;
  const s = data.summary || {};
  const items = (data.items || []).filter(i => i.label === "Fake").slice(0, 30);
  const pieData = [
    { name: "Real", value: s.real || 0 },
    { name: "Fake", value: s.fake || 0 },
  ];

  return (
    <div>
      <div className="grid cols-3" style={{ marginBottom: 16 }}>
        <KPI label="Total scanned" value={s.total || 0} icon={ShieldAlert} />
        <KPI label="Flagged fake" value={s.fake || 0} icon={ShieldAlert} tone="warn" />
        <KPI label="Fake share" value={`${s.fake_pct || 0}%`} icon={ShieldAlert} tone="pink" />
      </div>

      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <Panel title="Real vs Fake distribution">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95}>
                <Cell fill="#10b981" /><Cell fill="#ef4444" />
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Quick text check">
          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder="Paste a post or claim to classify..." />
          <button className="btn" onClick={classify} style={{ marginTop: 8 }}>Classify</button>
          {check && (
            <div style={{ marginTop: 12 }}>
              <Pill kind={check.label === "Fake" ? "fake" : "real"}>{check.label}</Pill>
              <span className="muted" style={{ marginLeft: 8 }}>P(fake) = {check.fake_probability}</span>
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Posts flagged as fake">
        {items.length ? (
          <table className="table">
            <thead><tr><th>P(fake)</th><th>Author</th><th>Text</th></tr></thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  <td className="mono">{it.fake_probability}</td>
                  <td>@{it.author || "—"}</td>
                  <td>{it.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty title="No posts flagged" />}
      </Panel>

      <div style={{ marginTop: 12 }}>
        <Insight>{s.fake_pct || 0}% of analyzed posts look suspicious. Manually review before amplifying.</Insight>
      </div>
    </div>
  );
}
