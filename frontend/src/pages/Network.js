import React, { useEffect, useState } from "react";
import { Network as NetIcon, Users } from "lucide-react";
import { Panel, KPI, Empty, Insight } from "../components/UI";
import RequireSnapshot from "../components/RequireSnapshot";
import { useStore } from "../store";
import { networkApi } from "../api";
import NetworkGraph from "../components/NetworkGraph";

export default function Network() {
  return (
    <RequireSnapshot icon={NetIcon} title="Network Analysis"
      subtitle="Communities, connectors, and centrality on the mention graph.">
      <Inner />
    </RequireSnapshot>
  );
}

function Inner() {
  const { snapshot } = useStore();
  const [data, setData] = useState(snapshot.network || null);
  useEffect(() => {
    if (data) return;
    networkApi({ posts: snapshot.posts || [] }).then(r => setData(r.data));
  }, [snapshot, data]);
  if (!data) return <Empty title="Computing…" />;
  const m = data.metrics || {};
  return (
    <div>
      <div className="grid cols-4" style={{ marginBottom: 16 }}>
        <KPI label="Nodes" value={m.nodes || 0} icon={Users} />
        <KPI label="Edges" value={m.edges || 0} icon={NetIcon} tone="cyan" />
        <KPI label="Communities" value={m.communities || 0} icon={Users} tone="pink" />
        <KPI label="Density" value={m.density || 0} icon={NetIcon} tone="warn" />
      </div>

      <Panel title="Mention / interaction graph">
        <NetworkGraph nodes={data.nodes || []} links={data.links || []} />
      </Panel>

      <div className="grid cols-2" style={{ marginTop: 16 }}>
        <Panel title="Top by degree">
          <table className="table">
            <thead><tr><th>User</th><th>Degree</th><th>Eigen</th></tr></thead>
            <tbody>
              {[...(data.nodes || [])].sort((a, b) => b.degree - a.degree).slice(0, 8).map(n => (
                <tr key={n.id}><td>@{n.id}</td><td>{n.degree}</td><td>{n.eigen}</td></tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel title="Top by betweenness (connectors)">
          <table className="table">
            <thead><tr><th>User</th><th>Betweenness</th><th>Community</th></tr></thead>
            <tbody>
              {[...(data.nodes || [])].sort((a, b) => b.betweenness - a.betweenness).slice(0, 8).map(n => (
                <tr key={n.id}><td>@{n.id}</td><td>{n.betweenness}</td><td>#{n.community}</td></tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <div style={{ marginTop: 12 }}>
        <Insight>The network has <b>{m.communities || 0}</b> sub-communities with avg degree {m.avg_degree || 0}. Connectors (high betweenness) are good amplification targets.</Insight>
      </div>
    </div>
  );
}
