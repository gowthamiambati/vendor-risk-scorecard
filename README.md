# Vendor Risk Scorecard

An interactive third-party risk assessment dashboard, built as a portfolio project for financial-services risk and controls roles (e.g. Controls, Technology & Cyber / Corporate Risk).

![tier: risk dashboard](https://img.shields.io/badge/type-risk--dashboard-D9A441)

## What it does

Third-party/vendor risk is a core control function at any bank: every vendor with access to systems, data, or operations carries risk that needs to be scored, tracked, and escalated. This tool models that workflow.

- **Risk Wall** — a heat-map matrix of every vendor across every risk category, for an at-a-glance view of the portfolio (styled after the kind of "risk board" you'd see in an ops center)
- **Six weighted risk categories**: Financial Stability, Cybersecurity Posture, Regulatory & Compliance, Data Privacy & Handling, Operational/SLA Performance, Geographic Concentration
- **Adjustable weighting** — category weights can be tuned, since not all risk dimensions matter equally (cyber and regulatory are weighted heaviest by default)
- **Automatic tiering** — a weighted score (1–5 scale) maps each vendor into Low / Medium / High / Critical risk tiers
- **Per-vendor detail view** — sliders for each category score, a radar chart of the risk profile, and a free-text analyst notes field for documenting rationale and open findings
- **Add/remove vendors** to model your own portfolio

## Why these design choices

- The scoring model (1 = lowest risk, 5 = highest risk, weighted average → tier) mirrors how third-party risk frameworks translate qualitative assessments into an actionable, comparable metric.
- Weights are adjustable rather than fixed, because defending *why* a category matters more (e.g., cybersecurity for a vendor with system access vs. a vendor with none) is exactly the kind of judgment a risk analyst is expected to make.
- The heat-grid ("Risk Wall") is the centerpiece — it's designed to answer the question a risk committee actually asks: *where is our exposure concentrated?*

## Tech stack

- React 18 + Vite
- [Recharts](https://recharts.org/) for the radar chart
- [Lucide](https://lucide.dev/) for icons
- No backend — all state is in-memory (client-side only), so it runs anywhere with no setup

## Running locally

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

To build a static production bundle:

```bash
npm run build
npm run preview
```

## Possible extensions

- Persist vendor data (localStorage, or a small backend/DB)
- Export a vendor's scorecard as a PDF for committee review
- Add a due-diligence questionnaire that feeds scores automatically
- Track score history over time to show risk trend, not just a snapshot

---

Built as a portfolio project to demonstrate risk-assessment modeling, control-oriented thinking, and front-end engineering.
