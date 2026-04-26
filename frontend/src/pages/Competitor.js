import React, { useState } from "react";
import { Swords } from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { Panel, KPI, PageTitle, Insight } from "../components/UI";
import { competitorApi } from "../api";

export default function Competitor() {
  const [a, setA] = useState({ name: "Brand A", engagement: 1200, followers: 5400, sentiment: 65, growth: 12, reach: 80000 });
  const [b, setB] = useState({ name: "Brand B", engagement: 980, followers: 6100, sentiment: 55, growth: 8, reach: 72000 });
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = (which, k, v) =>
    (which === "a" ? setA : setB)((o) => ({ ...o, [k]: k === "name" ? v : Number(v) }));

  const compute = async () => {
    setBusy(true);
    try { const r = await competitorApi(a, b); setRes(r.data); } finally { setBusy(false); }
  };
  React.useEffect(() => { compute(); /* eslint-disable-next-line */ }, []);

  return (
    <div>
      <PageTitle icon={Swords} title="Competitor Analysis"
        subtitle="Side-by-side comparison across engagement, growth, reach and sentiment." />

      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        {[["a", a], ["b", b]].map(([key, obj]) => (
          <Panel key={key} title={obj.name}>
            <div className="grid cols-2">
              {Object.keys(obj).map(k => (
                <div className="field" key={k}>
                  <label>{k}</label>
                  <input type={k === "name" ? "text" : "number"}
                    value={obj[k]} onChange={e => update(key, k, e.target.value)} />
                </div>
              ))}
            </div>
          </Panel>
        ))}
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        <button className="btn" onClick={compute} disabled={busy}>
          <Swords size={16} /> {busy ? "…" : "Compare"}
        </button>
      </div>

      {res && (
        <>
          <div className="grid cols-3" style={{ marginBottom: 16 }}>
            <KPI label="Winner" value={res.winner} tone="pink" icon={Swords} />
            <KPI label="Engagement Δ" value={res.diffs.engagement_diff} icon={Swords} />
            <KPI label="Sentiment Δ" value={res.diffs.sentiment_diff} tone="cyan" icon={Swords} />
          </div>
          <Panel title="Side-by-side radar">
            <ResponsiveContainer width="100%" height={360}>
              <RadarChart data={res.series}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" />
                <PolarRadiusAxis />
                <Radar name={a.name} dataKey={a.name} stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                <Radar name={b.name} dataKey={b.name} stroke="#ec4899" fill="#ec4899" fillOpacity={0.3} />
                <Tooltip /><Legend />
              </RadarChart>
            </ResponsiveContainer>
          </Panel>
          <div style={{ marginTop: 12 }}>
            <Insight><b>{res.winner}</b> leads on aggregate metrics. Focus on closing the smallest deficits first.</Insight>
          </div>
        </>
      )}
    </div>
  );
}
