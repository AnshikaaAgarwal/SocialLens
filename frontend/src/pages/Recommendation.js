import React, { useState } from "react";
import { Sparkles, Search } from "lucide-react";
import { Panel, PageTitle, Empty, Insight } from "../components/UI";
import RequireSnapshot from "../components/RequireSnapshot";
import { useStore } from "../store";
import { recommendApi } from "../api";

export default function Recommendation() {
  return (
    <RequireSnapshot icon={Sparkles} title="Content Recommendations"
      subtitle="TF-IDF content similarity & engagement-aware ranking.">
      <Inner />
    </RequireSnapshot>
  );
}

function Inner() {
  const { snapshot } = useStore();
  const [q, setQ] = useState("");
  const [recs, setRecs] = useState([]);
  const [busy, setBusy] = useState(false);

  const run = async (e) => {
    e?.preventDefault();
    setBusy(true);
    try {
      const r = await recommendApi({ posts: snapshot.posts || [], query: q });
      setRecs(r.data.recommendations || []);
    } finally { setBusy(false); }
  };

  return (
    <div>
      <Panel title="Find similar content"
        hint="Leave query blank to use the highest-engagement post as seed.">
        <form onSubmit={run} className="row" style={{ gap: 8 }}>
          <Search size={18} className="muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try: 'launch announcement' or '#ai'" />
          <button className="btn" disabled={busy}>{busy ? "…" : "Recommend"}</button>
        </form>
      </Panel>

      {!!recs.length && (
        <>
          <div style={{ marginTop: 12 }}>
            <Insight>Showing top {recs.length} content matches by cosine similarity.</Insight>
          </div>
          <Panel title="Top matches" className="" >
            <table className="table">
              <thead><tr><th>Score</th><th>Author</th><th>Likes</th><th>Text</th></tr></thead>
              <tbody>
                {recs.map((r, i) => (
                  <tr key={i}>
                    <td className="mono">{r.score}</td>
                    <td>@{r.author}</td>
                    <td>{r.likes}</td>
                    <td>{r.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </>
      )}
      {!recs.length && <div style={{ marginTop: 12 }}><Empty hint="Click Recommend to see results." /></div>}
    </div>
  );
}
