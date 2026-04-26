import networkx as nx


def network_analysis(edges):
    G = nx.Graph()
    G.add_edges_from(edges)
    if G.number_of_nodes() == 0:
        return {
            "nodes": [],
            "links": [],
            "centrality": {},
            "communities": [],
            "metrics": {"nodes": 0, "edges": 0, "density": 0, "avg_degree": 0},
        }

    deg = nx.degree_centrality(G)
    try:
        eig = nx.eigenvector_centrality_numpy(G)
    except Exception:
        eig = {n: 0.0 for n in G.nodes()}
    btw = nx.betweenness_centrality(G)
    comms = [sorted(list(c)) for c in nx.connected_components(G)]
    # community label per node
    label = {}
    for i, c in enumerate(comms):
        for n in c:
            label[n] = i

    nodes = [
        {
            "id": n,
            "degree": G.degree(n),
            "centrality": round(float(deg[n]), 4),
            "eigen": round(float(eig[n]), 4),
            "betweenness": round(float(btw[n]), 4),
            "community": label[n],
        }
        for n in G.nodes()
    ]
    links = [{"source": u, "target": v} for u, v in G.edges()]
    metrics = {
        "nodes": G.number_of_nodes(),
        "edges": G.number_of_edges(),
        "density": round(nx.density(G), 4),
        "avg_degree": round(sum(dict(G.degree()).values()) / G.number_of_nodes(), 2),
        "communities": len(comms),
    }
    return {
        "nodes": nodes,
        "links": links,
        "centrality": {k: round(float(v), 4) for k, v in deg.items()},
        "communities": comms,
        "metrics": metrics,
    }
