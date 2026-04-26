import React, { useEffect, useRef, useState } from "react";
import { Activity, AlertTriangle, Play, Pause } from "lucide-react";
import { Panel, KPI, PageTitle, Empty, Pill, Insight } from "../components/UI";
import { realtimeApi, anomalyApi } from "../api";
import { useStore } from "../store";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, ReferenceDot,
} from "recharts";

export default function Realtime() {
  const { currentCase, snapshot } = useStore();
  const [keyword, setKeyword] = useState(currentCase?.keyword || "tesla");
  const [feed, setFeed] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [running, setRunning] = useState(false);
  const [anomalies, setAnomalies] = useState(null);
  const timer = useRef(null);

  useEffect(() => { setKeyword(currentCase?.keyword || "tesla"); }, [currentCase]);

  useEffect(() => {
    if (snapshot?.posts) {
      anomalyApi(snapshot.posts).then(r => setAnomalies(r.data));
    }
  }, [snapshot]);

  const tick = async () => {
    try {
      const r = await realtimeApi(keyword);
      const items = r.data?.latest || [];
      setFeed(prev => [...items, ...prev].slice(0, 50));
      if (r.data?.alerts?.length) setAlerts(prev => [...r.data.alerts, ...prev].slice(0, 20));
    } catch {}
  };

  const start = () => { if (running) return; setRunning(true); tick(); timer.current = setInterval(tick, 4000); };
  const stop = () => { setRunning(false); if (timer.current) clearInterval(timer.current); timer.current = null; };
  useEffect(() => () => stop(), []); // eslint-disable-line

  return (
    <div>
      <PageTitle icon={Activity} title="Real-Time Monitoring"
        subtitle="Live keyword tracking, alerts on negative spikes, and engagement anomaly detection." />

      <Panel title="Live tracker">
        <div className="row" style={{ gap: 8 }}>
          <input value={keyword} onChange={e => setKeyword(e.target.value)} style={{ maxWidth: 280 }} />
          {!running ? (
            <button className="btn" onClick={start}><Play size={16} /> Start</button>
          ) : (
            <button className="btn danger" onClick={stop}><Pause size={16} /> Stop</button>
          )}
          <span className="muted">{running ? "Polling every 4s" : "Idle"}</span>
        </div>
      </Panel>

      <div className="grid cols-3" style={{ margin: "16px 0" }}>
        <KPI label="Stream items" value={feed.length} icon={Activity} />
        <KPI label="Alerts" value={alerts.length} icon={AlertTriangle} tone="warn" />
        <KPI label="Engagement anomalies" value={(anomalies?.anomalies || []).length} icon={Activity} tone="pink" />
      </div>

      <div className="grid cols-2">
        <Panel title="Live feed">
          {feed.length === 0 ? <Empty hint="Click Start to begin polling." /> : (
            <div style={{ maxHeight: 380, overflow: "auto" }}>
              {feed.map((f, i) => (
                <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                  <div className="row" style={{ marginBottom: 4 }}>
                    <Pill kind={f.polarity > 0.05 ? "pos" : f.polarity < -0.05 ? "neg" : "neu"}>
                      {f.polarity > 0.05 ? "Positive" : f.polarity < -0.05 ? "Negative" : "Neutral"}
                    </Pill>
                    <span className="muted" style={{ fontSize: 12 }}>@{f.author} · {String(f.created_at).slice(11, 19)}</span>
                  </div>
                  <div>{f.text}</div>
                </div>
              ))}
            </div>
          )}
        </Panel>
        <Panel title="Alerts (negative sentiment)">
          {alerts.length === 0 ? <Empty hint="No alerts yet." /> : (
            <div style={{ maxHeight: 380, overflow: "auto" }}>
              {alerts.map((a, i) => (
                <div key={i} className="insight" style={{ marginBottom: 8 }}>
                  <AlertTriangle size={18} />
                  <div><b>Negative spike</b> · polarity {a.polarity?.toFixed?.(2) ?? a.polarity}<div className="muted" style={{ fontSize: 12 }}>{a.text}</div></div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div style={{ marginTop: 16 }}>
        <Panel title="Engagement anomalies (z-score)" hint="Hourly engagement compared to mean.">
          {anomalies?.timeline?.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={anomalies.timeline}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" hide /><YAxis /><Tooltip />
                <Line type="monotone" dataKey="engagement" stroke="#22d3ee" strokeWidth={2} dot={false} />
                {(anomalies.anomalies || []).map((a, i) => (
                  <ReferenceDot key={i} x={a.hour} y={a.engagement} r={6} fill={a.type === "spike" ? "#10b981" : "#ef4444"} stroke="white" />
                ))}
              </LineChart>
            </ResponsiveContainer>
          ) : <Empty hint="Need timestamped posts." />}
          {anomalies?.anomalies?.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <Insight>Detected <b>{anomalies.anomalies.length}</b> anomalous hour(s) (|z| ≥ 1.8). Investigate spikes for viral content; drops for outages.</Insight>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
