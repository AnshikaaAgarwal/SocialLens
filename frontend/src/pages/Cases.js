import React, { useState } from "react";
import { useStore } from "../store";
import { createCase, deleteCase } from "../api";
import { Panel, PageTitle, Empty } from "../components/UI";
import { FolderKanban, Plus, Trash2, Play, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Cases() {
  const { cases, refreshCases, setCaseId, caseId } = useStore();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "", brand: "", platform: "X", keyword: "",
    api_source: "", start_date: "", end_date: "", description: "",
  });
  const [busy, setBusy] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.keyword) return;
    setBusy(true);
    try {
      const r = await createCase(form);
      await refreshCases();
      setCaseId(r.data.id);
      setForm({ name: "", brand: "", platform: "X", keyword: "", api_source: "", start_date: "", end_date: "", description: "" });
    } finally { setBusy(false); }
  };

  const del = async (id) => {
    if (!confirm("Delete this case?")) return;
    await deleteCase(id);
    await refreshCases();
  };

  return (
    <div>
      <PageTitle icon={FolderKanban} title="Cases"
        subtitle="Each case is a self-contained analysis: brand, platform, keyword, time range." />

      <div className="grid cols-2">
        <Panel title="Create new case" hint="Following the case-study format from the brief.">
          <form onSubmit={submit}>
            <div className="grid cols-2">
              <div className="field"><label>Case name</label>
                <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Tesla Brand Pulse" required /></div>
              <div className="field"><label>Brand / Topic</label>
                <input value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder="Tesla" /></div>
              <div className="field"><label>Platform</label>
                <select value={form.platform} onChange={(e) => set("platform", e.target.value)}>
                  <option>X</option><option>Facebook</option>
                </select>
              </div>
              <div className="field"><label>Keyword / Hashtag</label>
                <input value={form.keyword} onChange={(e) => set("keyword", e.target.value)} placeholder="tesla" required /></div>
              <div className="field"><label>API source</label>
                <input value={form.api_source} onChange={(e) => set("api_source", e.target.value)} placeholder="apify://twitter-scraper" /></div>
              <div className="field"><label>Start date</label>
                <input type="date" value={form.start_date} onChange={(e) => set("start_date", e.target.value)} /></div>
              <div className="field"><label>End date</label>
                <input type="date" value={form.end_date} onChange={(e) => set("end_date", e.target.value)} /></div>
            </div>
            <div className="field"><label>Goal / Notes</label>
              <textarea value={form.description} onChange={(e) => set("description", e.target.value)}
                placeholder="Sentiment + Trend + Influencer analysis for Q4 launch" /></div>
            <button className="btn" disabled={busy}><Plus size={16} /> {busy ? "Creating…" : "Create Case"}</button>
          </form>
        </Panel>

        <Panel title={`Your cases (${cases.length})`}>
          {!cases.length ? (
            <Empty title="No cases yet" hint="Create your first case to start analyzing." />
          ) : (
            <table className="table">
              <thead><tr>
                <th>Name</th><th>Platform</th><th>Keyword</th><th>Created</th><th></th>
              </tr></thead>
              <tbody>
                {cases.map(c => (
                  <tr key={c.id}>
                    <td><b>{c.name}</b><div className="muted" style={{ fontSize: 11 }}>{c.brand}</div></td>
                    <td>{c.platform}</td>
                    <td><span className="tag">{c.keyword}</span></td>
                    <td className="muted">{new Date(c.created_at * 1000).toLocaleDateString()}</td>
                    <td>
                      <div className="row" style={{ gap: 6 }}>
                        <button className="btn ghost" title="Open"
                          onClick={() => { setCaseId(c.id); nav("/dashboard"); }}>
                          <Eye size={14} />
                        </button>
                        <button className="btn ghost" title="Delete" onClick={() => del(c.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
    </div>
  );
}
