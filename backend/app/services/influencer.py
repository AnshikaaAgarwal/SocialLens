import networkx as nx


def top_influencers(edges, top_n: int = 10):
    G = nx.Graph()
    G.add_edges_from(edges)
    if G.number_of_nodes() == 0:
        return []
    try:
        eig = nx.eigenvector_centrality_numpy(G)
    except Exception:
        eig = nx.degree_centrality(G)
    deg = nx.degree_centrality(G)
    out = [
        {
            "user": n,
            "eigen": round(float(eig.get(n, 0)), 4),
            "degree": round(float(deg.get(n, 0)), 4),
            "connections": G.degree(n),
        }
        for n in G.nodes()
    ]
    return sorted(out, key=lambda x: x["eigen"], reverse=True)[:top_n]

