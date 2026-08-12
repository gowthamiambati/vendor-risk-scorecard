import React, { useState, useMemo } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Tooltip
} from "recharts";
import { Shield, AlertTriangle, Plus, X, ChevronRight, TrendingUp, Trash2 } from "lucide-react";

// ---------- Design tokens ----------
const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Serif:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`;

const COLORS = {
  ink: "#0B1220",
  panel: "#111A2B",
  panelAlt: "#0E1626",
  line: "#22304A",
  lineSoft: "#1A2438",
  text: "#E8ECF3",
  muted: "#7E8CA3",
  mutedDim: "#57647A",
  low: "#3FA772",
  medium: "#D9A441",
  high: "#D9713C",
  critical: "#C4432E",
};

// ---------- Domain model ----------
const CATEGORIES = [
  { key: "financial", label: "Financial Stability", short: "FIN", desc: "Fiscal health & continuity risk" },
  { key: "cyber", label: "Cybersecurity Posture", short: "CYB", desc: "Controls, certifications, incident history" },
  { key: "regulatory", label: "Regulatory & Compliance", short: "REG", desc: "SOC 2, GDPR, sector-specific adherence" },
  { key: "privacy", label: "Data Privacy & Handling", short: "PRV", desc: "Sensitive data storage & processing practices" },
  { key: "operational", label: "Operational / SLA", short: "OPS", desc: "Uptime, delivery reliability, incident response" },
  { key: "geographic", label: "Geographic Concentration", short: "GEO", desc: "Geopolitical exposure, single points of failure" },
];

const DEFAULT_WEIGHTS = { financial: 20, cyber: 25, regulatory: 20, privacy: 15, operational: 15, geographic: 5 };

const seedVendors = [
  { id: 1, name: "Meridian Cloud Systems", sector: "Cloud Infrastructure",
    scores: { financial: 2, cyber: 3, regulatory: 2, privacy: 3, operational: 2, geographic: 1 },
    notes: "Tier-1 IaaS provider. SOC 2 Type II current. Minor concern: single-region DR for EU workloads." },
  { id: 2, name: "Halcyon Data Labs", sector: "Analytics / ML Vendor",
    scores: { financial: 3, cyber: 4, regulatory: 3, privacy: 4, operational: 3, geographic: 2 },
    notes: "Handles PII for model training. Pen-test findings from Q2 still open. Escalate to InfoSec." },
  { id: 3, name: "Ferrovia Payments", sector: "Payment Processing",
    scores: { financial: 1, cyber: 2, regulatory: 1, privacy: 2, operational: 1, geographic: 2 },
    notes: "PCI-DSS Level 1. Strong track record, 99.98% uptime last 12 months." },
  { id: 4, name: "Northgate BPO", sector: "Outsourced Operations",
    scores: { financial: 4, cyber: 3, regulatory: 3, privacy: 3, operational: 4, geographic: 4 },
    notes: "Single delivery center, high geopolitical exposure. Financials show declining margins two years running." },
];

function weightedScore(vendor, weights) {
  const totalW = CATEGORIES.reduce((s, c) => s + weights[c.key], 0) || 1;
  const sum = CATEGORIES.reduce((s, c) => s + vendor.scores[c.key] * weights[c.key], 0);
  return sum / totalW;
}

function tierOf(score) {
  if (score <= 1.8) return { label: "Low", color: COLORS.low };
  if (score <= 2.8) return { label: "Medium", color: COLORS.medium };
  if (score <= 3.8) return { label: "High", color: COLORS.high };
  return { label: "Critical", color: COLORS.critical };
}

function cellColor(score) {
  if (score <= 1.8) return COLORS.low;
  if (score <= 2.8) return COLORS.medium;
  if (score <= 3.8) return COLORS.high;
  return COLORS.critical;
}

let nextId = 5;

export default function VendorRiskScorecard() {
  const [vendors, setVendors] = useState(seedVendors);
  const [selectedId, setSelectedId] = useState(seedVendors[0].id);
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const [showWeights, setShowWeights] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSector, setNewSector] = useState("");

  const selected = vendors.find(v => v.id === selectedId) || vendors[0];
  const weightTotal = CATEGORIES.reduce((s, c) => s + weights[c.key], 0);

  const scored = useMemo(() => {
    return vendors
      .map(v => ({ ...v, score: weightedScore(v, weights) }))
      .sort((a, b) => b.score - a.score);
  }, [vendors, weights]);

  const radarData = CATEGORIES.map(c => ({
    category: c.short,
    fullLabel: c.label,
    value: selected.scores[c.key],
  }));

  function updateScore(catKey, value) {
    setVendors(vs => vs.map(v => v.id === selected.id
      ? { ...v, scores: { ...v.scores, [catKey]: Number(value) } }
      : v));
  }

  function updateNotes(text) {
    setVendors(vs => vs.map(v => v.id === selected.id ? { ...v, notes: text } : v));
  }

  function updateWeight(catKey, value) {
    setWeights(w => ({ ...w, [catKey]: Number(value) }));
  }

  function addVendor() {
    if (!newName.trim()) return;
    const v = {
      id: nextId++,
      name: newName.trim(),
      sector: newSector.trim() || "Uncategorized",
      scores: { financial: 3, cyber: 3, regulatory: 3, privacy: 3, operational: 3, geographic: 3 },
      notes: "",
    };
    setVendors(vs => [...vs, v]);
    setSelectedId(v.id);
    setNewName(""); setNewSector(""); setShowAdd(false);
  }

  function removeVendor(id) {
    setVendors(vs => {
      const next = vs.filter(v => v.id !== id);
      if (selectedId === id && next.length) setSelectedId(next[0].id);
      return next;
    });
  }

  const critCount = scored.filter(v => tierOf(v.score).label === "Critical").length;
  const highCount = scored.filter(v => tierOf(v.score).label === "High").length;

  return (
    <div style={{
      fontFamily: "'IBM Plex Sans', sans-serif",
      background: COLORS.ink,
      color: COLORS.text,
      minHeight: "100%",
      padding: "28px 24px",
      boxSizing: "border-box",
    }}>
      <style>{FONT_IMPORT}
        {`
        input[type=range] { -webkit-appearance: none; height: 4px; border-radius: 2px; outline: none; }
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%;
          background: #E8ECF3; border: 2px solid #0B1220; cursor: pointer; margin-top: -5px;
        }
        input[type=range]::-moz-range-thumb {
          width: 14px; height: 14px; border-radius: 50%; background: #E8ECF3; border: 2px solid #0B1220; cursor: pointer;
        }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: #22304A; border-radius: 4px; }
        `}
      </style>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <Shield size={20} color={COLORS.medium} strokeWidth={1.75} />
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.14em", color: COLORS.muted, textTransform: "uppercase" }}>
              Third-Party Risk Management
            </span>
          </div>
          <h1 style={{ fontFamily: "'IBM Plex Serif', serif", fontWeight: 600, fontSize: 26, margin: 0, letterSpacing: "-0.01em" }}>
            Vendor Risk Scorecard
          </h1>
        </div>
        <div style={{ display: "flex", gap: 20, fontFamily: "'IBM Plex Mono', monospace" }}>
          <StatPill label="Vendors" value={vendors.length} color={COLORS.text} />
          <StatPill label="High" value={highCount} color={COLORS.high} />
          <StatPill label="Critical" value={critCount} color={COLORS.critical} />
        </div>
      </div>

      {/* Heat grid — signature element */}
      <div style={{
        background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 10,
        padding: "18px 20px", marginBottom: 20, overflowX: "auto",
      }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.1em", color: COLORS.muted, textTransform: "uppercase", marginBottom: 12 }}>
          Risk Wall — all vendors × categories
        </div>
        <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 560 }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", fontSize: 12, color: COLORS.muted, fontWeight: 500, paddingBottom: 8, minWidth: 160 }}>Vendor</th>
              {CATEGORIES.map(c => (
                <th key={c.key} title={c.desc} style={{ fontSize: 11, color: COLORS.muted, fontWeight: 500, paddingBottom: 8, fontFamily: "'IBM Plex Mono', monospace", cursor: "default" }}>
                  {c.short}
                </th>
              ))}
              <th style={{ fontSize: 11, color: COLORS.muted, fontWeight: 500, paddingBottom: 8, fontFamily: "'IBM Plex Mono', monospace" }}>TIER</th>
            </tr>
          </thead>
          <tbody>
            {scored.map(v => {
              const tier = tierOf(v.score);
              return (
                <tr
                  key={v.id}
                  onClick={() => setSelectedId(v.id)}
                  style={{
                    cursor: "pointer",
                    background: v.id === selectedId ? COLORS.panelAlt : "transparent",
                  }}
                >
                  <td style={{ padding: "7px 8px 7px 0", fontSize: 13.5, borderTop: `1px solid ${COLORS.lineSoft}`, whiteSpace: "nowrap" }}>
                    {v.name}
                  </td>
                  {CATEGORIES.map(c => (
                    <td key={c.key} style={{ padding: "7px 4px", borderTop: `1px solid ${COLORS.lineSoft}`, textAlign: "center" }}>
                      <div style={{
                        width: 26, height: 20, borderRadius: 4, margin: "0 auto",
                        background: cellColor(v.scores[c.key]),
                        opacity: 0.85,
                      }} />
                    </td>
                  ))}
                  <td style={{ padding: "7px 0", borderTop: `1px solid ${COLORS.lineSoft}`, textAlign: "center" }}>
                    <span style={{
                      fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, fontWeight: 600,
                      color: tier.color, whiteSpace: "nowrap",
                    }}>
                      {tier.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Main split: vendor list + detail */}
      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 20, alignItems: "start" }}>
        {/* Vendor list */}
        <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 10, padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.1em", color: COLORS.muted, textTransform: "uppercase" }}>
              Vendors
            </span>
            <button onClick={() => setShowAdd(s => !s)} style={iconBtnStyle}>
              <Plus size={14} color={COLORS.text} />
            </button>
          </div>

          {showAdd && (
            <div style={{ marginBottom: 10, padding: 10, background: COLORS.panelAlt, borderRadius: 8, border: `1px solid ${COLORS.line}` }}>
              <input placeholder="Vendor name" value={newName} onChange={e => setNewName(e.target.value)}
                style={inputStyle} />
              <input placeholder="Sector" value={newSector} onChange={e => setNewSector(e.target.value)}
                style={{ ...inputStyle, marginTop: 6 }} />
              <button onClick={addVendor} style={{ ...smallBtnStyle, marginTop: 8, width: "100%" }}>Add vendor</button>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {scored.map(v => {
              const tier = tierOf(v.score);
              const isSel = v.id === selectedId;
              return (
                <div key={v.id} onClick={() => setSelectedId(v.id)}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "9px 10px", borderRadius: 7, cursor: "pointer",
                    background: isSel ? COLORS.panelAlt : "transparent",
                    border: isSel ? `1px solid ${COLORS.line}` : "1px solid transparent",
                  }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: isSel ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {v.name}
                    </div>
                    <div style={{ fontSize: 10.5, color: COLORS.mutedDim, marginTop: 1 }}>{v.sector}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: tier.color }} />
                    {isSel && <ChevronRight size={14} color={COLORS.muted} />}
                  </div>
                </div>
              );
            })}
          </div>

          <button onClick={() => setShowWeights(s => !s)} style={{ ...smallBtnStyle, width: "100%", marginTop: 12 }}>
            {showWeights ? "Hide" : "Adjust"} category weights
          </button>

          {showWeights && (
            <div style={{ marginTop: 10, padding: 10, background: COLORS.panelAlt, borderRadius: 8, border: `1px solid ${COLORS.line}` }}>
              {CATEGORIES.map(c => (
                <div key={c.key} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
                    <span style={{ color: COLORS.muted }}>{c.short}</span>
                    <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{weights[c.key]}%</span>
                  </div>
                  <input type="range" min={0} max={50} value={weights[c.key]}
                    onChange={e => updateWeight(c.key, e.target.value)}
                    style={{ width: "100%", background: COLORS.line }} />
                </div>
              ))}
              <div style={{
                fontSize: 11, fontFamily: "'IBM Plex Mono', monospace",
                color: weightTotal === 100 ? COLORS.low : COLORS.high, marginTop: 4,
              }}>
                Total: {weightTotal}% {weightTotal !== 100 && "(normalized automatically)"}
              </div>
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 10, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 3 }}>{selected.sector}</div>
                <h2 style={{ fontFamily: "'IBM Plex Serif', serif", fontWeight: 600, fontSize: 21, margin: 0 }}>
                  {selected.name}
                </h2>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <TierBadge score={weightedScore(selected, weights)} />
                <button onClick={() => removeVendor(selected.id)} style={iconBtnStyle} title="Remove vendor">
                  <Trash2 size={14} color={COLORS.mutedDim} />
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 260px", gap: 24 }}>
              {/* Sliders */}
              <div>
                {CATEGORIES.map(c => (
                  <div key={c.key} style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                      <span style={{ fontSize: 13.5 }}>{c.label}</span>
                      <span style={{
                        fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, fontWeight: 600,
                        color: cellColor(selected.scores[c.key]),
                      }}>
                        {selected.scores[c.key]}/5
                      </span>
                    </div>
                    <input type="range" min={1} max={5} step={1} value={selected.scores[c.key]}
                      onChange={e => updateScore(c.key, e.target.value)}
                      style={{ width: "100%" }} />
                    <div style={{ fontSize: 11, color: COLORS.mutedDim, marginTop: 2 }}>{c.desc}</div>
                  </div>
                ))}

                <div style={{ marginTop: 20 }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: COLORS.muted, marginBottom: 6, fontFamily: "'IBM Plex Mono', monospace" }}>
                    Analyst notes
                  </div>
                  <textarea
                    value={selected.notes}
                    onChange={e => updateNotes(e.target.value)}
                    placeholder="Record rationale, open findings, escalation status..."
                    style={{
                      width: "100%", minHeight: 72, background: COLORS.panelAlt, color: COLORS.text,
                      border: `1px solid ${COLORS.line}`, borderRadius: 7, padding: "8px 10px",
                      fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, resize: "vertical", boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              {/* Radar */}
              <div>
                <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: COLORS.muted, marginBottom: 6, fontFamily: "'IBM Plex Mono', monospace" }}>
                  Risk profile
                </div>
                <div style={{ height: 220 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData} outerRadius="72%">
                      <PolarGrid stroke={COLORS.line} />
                      <PolarAngleAxis dataKey="category" tick={{ fill: COLORS.muted, fontSize: 11, fontFamily: "IBM Plex Mono" }} />
                      <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
                      <Radar dataKey="value" stroke={COLORS.high} fill={COLORS.high} fillOpacity={0.28} strokeWidth={2} />
                      <Tooltip
                        formatter={(v) => [`${v}/5`, ""]}
                        labelFormatter={(l, payload) => payload?.[0]?.payload?.fullLabel || l}
                        contentStyle={{ background: COLORS.panelAlt, border: `1px solid ${COLORS.line}`, borderRadius: 6, fontSize: 12 }}
                        labelStyle={{ color: COLORS.text }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div style={{
                  marginTop: 10, padding: "12px 14px", background: COLORS.panelAlt,
                  borderRadius: 8, border: `1px solid ${COLORS.line}`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <TrendingUp size={13} color={COLORS.muted} />
                    <span style={{ fontSize: 11, color: COLORS.muted, fontFamily: "'IBM Plex Mono', monospace" }}>WEIGHTED SCORE</span>
                  </div>
                  <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 22, fontWeight: 600 }}>
                    {weightedScore(selected, weights).toFixed(2)}
                  </span>
                  <span style={{ fontSize: 13, color: COLORS.mutedDim }}> / 5.00</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 18, fontSize: 11, color: COLORS.mutedDim, fontFamily: "'IBM Plex Mono', monospace", display: "flex", alignItems: "center", gap: 6 }}>
        <AlertTriangle size={12} />
        Scores: 1 = lowest risk, 5 = highest risk. Tiers derive from category weights above.
      </div>
    </div>
  );
}

function StatPill({ label, value, color }) {
  return (
    <div style={{ textAlign: "right" }}>
      <div style={{ fontSize: 20, fontWeight: 600, color }}>{value}</div>
      <div style={{ fontSize: 10, color: "#7E8CA3", letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

function TierBadge({ score }) {
  const tier = tierOf(score);
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 7,
      padding: "6px 12px", borderRadius: 20,
      border: `1px solid ${tier.color}55`, background: `${tier.color}18`,
    }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: tier.color }} />
      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 600, color: tier.color }}>
        {tier.label} risk
      </span>
    </div>
  );
}

const iconBtnStyle = {
  background: "#0E1626", border: "1px solid #22304A", borderRadius: 6,
  width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer",
};

const smallBtnStyle = {
  background: "#0E1626", border: "1px solid #22304A", borderRadius: 6,
  color: "#E8ECF3", fontSize: 12, padding: "7px 10px", cursor: "pointer",
  fontFamily: "'IBM Plex Sans', sans-serif",
};

const inputStyle = {
  width: "100%", background: "#0B1220", border: "1px solid #22304A", borderRadius: 6,
  color: "#E8ECF3", fontSize: 12.5, padding: "7px 9px", boxSizing: "border-box",
  fontFamily: "'IBM Plex Sans', sans-serif", outline: "none",
};
