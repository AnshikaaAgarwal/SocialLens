import React, { useState } from "react";
import { TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";
import { Panel, KPI, PageTitle, Insight } from "../components/UI";
import { predictApi } from "../api";

export default function Prediction() {
  const [f, setF] = useState({ followers: 25000, post_age_h: 4, hashtags: 3, has_media: 1 });
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k, v) => setF(o => ({ ...o, [k]: Number(v) }));

  const run = async () => {
    setBusy(true);
    try {
      const r = await predictApi([f.followers, f.post_age_h, f.hashtags, f.has_media]);
      setRes(r.data);
    } finally { setBusy(false); }
  };
  React.useEffect(() => { run(); /* eslint-disable-next-line */ }, []);

  return (
    <div>
      <PageTitle icon={TrendingUp} title="Popularity Prediction"
        subtitle="Random Forest regressor estimating engagement for a given post profile." />

      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <Panel title="Post features">
          <div className="grid cols-2">
            <div className="field"><label>Followers</label>
              <input type="number" value={f.followers} onChange={e => set("followers", e.target.value)} /></div>
            <div className="field"><label>Post age (hours)</label>
              <input type="number" value={f.post_age_h} onChange={e => set("post_age_h", e.target.value)} /></div>
            <div className="field"><label># Hashtags</label>
              <input type="number" value={f.hashtags} onChange={e => set("hashtags", e.target.value)} /></div>
            <div className="field"><label>Has media</label>
              <select value={f.has_media} onChange={e => set("has_media", e.target.value)}>
                <option value={1}>Yes</option><option value={0}>No</option>
              </select>
            </div>
          </div>
          <button className="btn" onClick={run} disabled={busy}>
            <TrendingUp size={16} /> {busy ? "…" : "Predict"}
          </button>
        </Panel>

        <Panel title="Result">
          {res && (
            <>
              <div className="grid cols-2" style={{ marginBottom: 12 }}>
                <KPI label="Predicted engagement" value={res.engagement} tone="green" icon={TrendingUp} />
                <KPI label="Confidence" value={`${Math.round((res.confidence || 0) * 100)}%`} tone="cyan" icon={TrendingUp} />
              </div>
              <Insight>
                {res.engagement > 500
                  ? "Strong predicted reach — promote this post."
                  : "Moderate reach predicted — consider adding hashtags or media."}
              </Insight>
            </>
          )}
        </Panel>
      </div>

      {res?.feature_importance && (
        <Panel title="Feature importance">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={res.feature_importance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="feature" /><YAxis /><Tooltip />
              <Bar dataKey="importance" fill="#22d3ee" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      )}
    </div>
  );
}
