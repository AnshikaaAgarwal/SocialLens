import React, { useState } from "react";
import { useStore } from "../store";
import { useNavigate } from "react-router-dom";
import { PlayCircle, Plus } from "lucide-react";
import { Empty, PageTitle } from "./UI";

/** Renders children only when a case + snapshot exists. Otherwise shows guidance. */
export default function RequireSnapshot({ icon, title, subtitle, children }) {
  const { snapshot, currentCase, analyzeCurrent, cases } = useStore();
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  if (!cases.length) {
    return (
      <div>
        <PageTitle icon={icon} title={title} subtitle={subtitle} />
        <Empty title="No case selected"
          hint="Create a case first to start analysis."
          action={<button className="btn" onClick={() => nav("/cases")}><Plus size={16} /> Create case</button>} />
      </div>
    );
  }
  if (!snapshot) {
    const run = async () => { setBusy(true); try { await analyzeCurrent(); } finally { setBusy(false); } };
    return (
      <div>
        <PageTitle icon={icon} title={title} subtitle={`${currentCase?.platform} · ${currentCase?.keyword}`} />
        <Empty title="No analysis snapshot yet"
          hint="Run the full analysis to populate this dashboard."
          action={<button className="btn" disabled={busy} onClick={run}>
            <PlayCircle size={16} /> {busy ? "Analyzing…" : "Run Analysis"}
          </button>} />
      </div>
    );
  }
  return children;
}
