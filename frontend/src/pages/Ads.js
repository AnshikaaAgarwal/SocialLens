import React, { useState } from "react";
import { Megaphone, Sparkles } from "lucide-react";
import { Panel, KPI, PageTitle, Insight } from "../components/UI";
import { adsApi } from "../api";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";

export default function Ads() {
  const [form, setForm] = useState({
    impressions: 50000, clicks: 1500, conversions: 120, revenue: 4800, cost: 2100,
  });
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: Number(v) }));

  const compute = async () => {
    setBusy(true);
    try { const r = await adsApi(form); setRes(r.data); } finally { setBusy(false); }
  };

  React.useEffect(() => { compute(); /* eslint-disable-next-line */ }, []);

  const k = res?.kpis || {};

  return (
    <div>
      <PageTitle icon={Megaphone} title="Ad Campaign Optimization"
        subtitle="Estimate CTR, CVR, ROI and get actionable recommendations." />

      <div className="grid cols-2" style={{ marginBottom: 16 }}>
        <Panel title="Campaign inputs">
          <div className="grid cols-2">
            {Object.entries(form).map(([k2, v]) => (
              <div className="field" key={k2}>
                <label>{k2}</label>
                <input type="number" value={v} onChange={e => set(k2, e.target.value)} />
              </div>
            ))}
          </div>
          <button className="btn" onClick={compute} disabled={busy}>
            <Sparkles size={16} /> {busy ? "…" : "Recompute"}
          </button>
        </Panel>

        <Panel title="Funnel">
          {res && (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={res.funnel}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="stage" /><YAxis /><Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Panel>
      </div>

      <div className="grid cols-3" style={{ marginBottom: 16 }}>
        <KPI label="CTR" value={(k.CTR || 0).toFixed?.(4) ?? k.CTR} icon={Megaphone} tone="cyan" />
        <KPI label="CVR" value={(k.CVR || 0).toFixed?.(4) ?? k.CVR} icon={Megaphone} tone="green" />
        <KPI label="ROI" value={(k.ROI || 0).toFixed?.(2) ?? k.ROI} icon={Megaphone} tone={k.ROI < 0 ? "warn" : "pink"} />
      </div>
      <div className="grid cols-3">
        <KPI label="CPC" value={`$${k.CPC || 0}`} icon={Megaphone} />
        <KPI label="CPA" value={`$${k.CPA || 0}`} icon={Megaphone} />
        <KPI label="RPC" value={`$${k.RPC || 0}`} icon={Megaphone} />
      </div>

      {res?.recommendations?.length > 0 && (
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {res.recommendations.map((r, i) => <Insight key={i}>{r}</Insight>)}
        </div>
      )}
    </div>
  );
}
