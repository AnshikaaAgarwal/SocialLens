"""Generate HTML / PDF case reports."""
import io
import html
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors


def _section(title, body):
    return f"<h2>{html.escape(title)}</h2>\n{body}\n"


def build_html(case: dict, snapshot: dict) -> str:
    posts = snapshot.get("posts") or []
    sentiment = snapshot.get("sentiment") or {}
    trends = snapshot.get("trends") or []
    influencers = snapshot.get("influencers") or []
    anomalies = (snapshot.get("anomalies") or {}).get("anomalies") or []
    fake = (snapshot.get("fake") or {}).get("summary") or {}
    netm = (snapshot.get("network") or {}).get("metrics") or {}

    sentiment_rows = "".join(
        f"<tr><td>{html.escape(k)}</td><td>{v}%</td></tr>" for k, v in sentiment.items()
    )
    trends_rows = "".join(f"<tr><td>{html.escape(t[0])}</td><td>{t[1]}</td></tr>" for t in trends[:10])
    inf_rows = "".join(
        f"<tr><td>{html.escape(i['user'])}</td><td>{i['eigen']}</td><td>{i['connections']}</td></tr>"
        for i in influencers[:10]
    )

    css = """
    <style>
      body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#1f2937;max-width:920px;margin:32px auto;padding:0 24px;}
      h1{color:#4f46e5;border-bottom:3px solid #4f46e5;padding-bottom:8px}
      h2{color:#111827;margin-top:28px}
      table{border-collapse:collapse;width:100%;margin:8px 0}
      th,td{border:1px solid #e5e7eb;padding:8px 10px;text-align:left;font-size:14px}
      th{background:#f3f4f6}
      .meta{background:#eef2ff;padding:12px;border-radius:8px}
      .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:12px 0}
      .kpi{background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:12px}
      .kpi b{display:block;color:#6b7280;font-size:12px;text-transform:uppercase}
      .kpi span{font-size:20px;font-weight:700;color:#111827}
    </style>"""

    summary_kpis = f"""
    <div class='grid'>
      <div class='kpi'><b>Posts</b><span>{len(posts)}</span></div>
      <div class='kpi'><b>Network nodes</b><span>{netm.get('nodes', 0)}</span></div>
      <div class='kpi'><b>Anomalies</b><span>{len(anomalies)}</span></div>
      <div class='kpi'><b>Fake %</b><span>{fake.get('fake_pct', 0)}%</span></div>
    </div>
    """

    meta = f"""
    <div class='meta'>
      <b>{html.escape(case.get('name', ''))}</b><br/>
      Brand: {html.escape(case.get('brand', '') or '-')}<br/>
      Platform: {html.escape(case.get('platform', '') or '-')} &middot;
      Keyword: {html.escape(case.get('keyword', '') or '-')}<br/>
      Time range: {html.escape(case.get('start_date', '') or '-')} → {html.escape(case.get('end_date', '') or '-')}<br/>
      Generated: {datetime.utcnow().isoformat()}Z
    </div>
    """

    sections = [
        _section("1. Introduction", "<p>This report summarizes the social-media analytics performed for the case below.</p>"),
        _section("2. Case Description", meta),
        _section("3. KPI Summary", summary_kpis),
        _section("4. Sentiment Distribution", f"<table><tr><th>Label</th><th>Share</th></tr>{sentiment_rows or '<tr><td colspan=2>n/a</td></tr>'}</table>"),
        _section("5. Top Hashtags", f"<table><tr><th>Tag</th><th>Count</th></tr>{trends_rows or '<tr><td colspan=2>n/a</td></tr>'}</table>"),
        _section("6. Top Influencers", f"<table><tr><th>User</th><th>Eigen</th><th>Conn.</th></tr>{inf_rows or '<tr><td colspan=3>n/a</td></tr>'}</table>"),
        _section(
            "7. Anomalies",
            "<ul>" + ("".join(f"<li>{html.escape(a['hour'])}: engagement={a['engagement']} (z={a['z']})</li>" for a in anomalies[:10]) or "<li>None detected</li>") + "</ul>",
        ),
        _section(
            "8. Fake News Scan",
            f"<p>Total: {fake.get('total', 0)} &middot; Fake: {fake.get('fake', 0)} ({fake.get('fake_pct', 0)}%)</p>",
        ),
        _section("9. Methodology", "<p>NLP via TextBlob; clustering via KMeans; centrality via NetworkX; predictions via RandomForest.</p>"),
        _section("10. Conclusion", "<p>Insights derived from the modules above can inform brand strategy, content recommendations and ad optimization.</p>"),
    ]

    return f"<!doctype html><html><head><meta charset='utf-8'><title>{html.escape(case.get('name','Report'))}</title>{css}</head><body><h1>SocialLens — Analytics Report</h1>{''.join(sections)}</body></html>"


def build_pdf(case: dict, snapshot: dict) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2 * cm, bottomMargin=2 * cm)
    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("h1", parent=styles["Title"], textColor=colors.HexColor("#4f46e5"))
    story = [Paragraph("SocialLens — Analytics Report", h1), Spacer(1, 12)]

    meta = f"""
    <b>{case.get('name','')}</b><br/>
    Brand: {case.get('brand','-')}<br/>
    Platform: {case.get('platform','-')} | Keyword: {case.get('keyword','-')}<br/>
    Range: {case.get('start_date','-')} → {case.get('end_date','-')}<br/>
    Generated: {datetime.utcnow().isoformat()}Z
    """
    story.append(Paragraph(meta, styles["BodyText"]))
    story.append(Spacer(1, 12))

    posts = snapshot.get("posts") or []
    sentiment = snapshot.get("sentiment") or {}
    trends = snapshot.get("trends") or []
    influencers = snapshot.get("influencers") or []

    kpi_data = [["Metric", "Value"], ["Posts", len(posts)]]
    netm = (snapshot.get("network") or {}).get("metrics") or {}
    if netm:
        kpi_data += [["Network nodes", netm.get("nodes", 0)], ["Edges", netm.get("edges", 0)]]
    fake = (snapshot.get("fake") or {}).get("summary") or {}
    if fake:
        kpi_data += [["Fake posts", fake.get("fake", 0)], ["Fake %", f"{fake.get('fake_pct', 0)}%"]]

    t = Table(kpi_data, hAlign="LEFT")
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4f46e5")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.whitesmoke, colors.white]),
            ]
        )
    )
    story.append(Paragraph("KPI Summary", styles["Heading2"]))
    story.append(t)
    story.append(Spacer(1, 12))

    if sentiment:
        story.append(Paragraph("Sentiment Distribution", styles["Heading2"]))
        rows = [["Label", "Share %"]] + [[k, v] for k, v in sentiment.items()]
        story.append(_styled_table(rows))
        story.append(Spacer(1, 12))

    if trends:
        story.append(Paragraph("Top Hashtags", styles["Heading2"]))
        rows = [["Tag", "Count"]] + [[t[0], t[1]] for t in trends[:10]]
        story.append(_styled_table(rows))
        story.append(Spacer(1, 12))

    if influencers:
        story.append(Paragraph("Top Influencers", styles["Heading2"]))
        rows = [["User", "Eigen", "Connections"]] + [
            [i["user"], i["eigen"], i["connections"]] for i in influencers[:10]
        ]
        story.append(_styled_table(rows))

    doc.build(story)
    return buf.getvalue()


def _styled_table(rows):
    t = Table(rows, hAlign="LEFT")
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#111827")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.whitesmoke, colors.white]),
            ]
        )
    )
    return t
