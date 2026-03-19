import { useState, useMemo } from "react";

const MAX = 3000;

const T = {
  bg:            "#161616",
  card:          "#1f1f1f",
  cardBorder:    "#2e2e2e",
  metric:        "#272727",
  metricBorder:  "#333333",
  divider:       "#2e2e2e",
  textPrimary:   "#f0f0f0",
  textSecondary: "#888888",
  textTertiary:  "#4a4a4a",
  inputBg:       "#272727",
  inputBorder:   "#383838",
  btnBg:         "#2a2a2a",
  btnBorder:     "#404040",
  tabActive:     "#2e2e2e",
  tabBorder:     "#383838",
  gain:          "#4ade80",
  gainBg:        "#0f2318",
  gainBorder:    "#1a3a26",
  loss:          "#f87171",
  lossBg:        "#2c1515",
  lossBorder:    "#3d1f1f",
  info:          "#60a5fa",
  accent:        "#a3a3a3",
};

const s = {
  wrap:       { padding: "1rem", fontSize: 14, color: T.textPrimary, background: T.bg, borderRadius: 14, minHeight: "100vh", boxSizing: "border-box" },
  card:       { background: T.card, border: "0.5px solid " + T.cardBorder, borderRadius: 12, padding: "1rem 1.25rem", marginBottom: "1rem" },
  secTitle:   { fontSize: 11, fontWeight: 500, color: T.textSecondary, textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 10px" },
  row:        { display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 10 },
  field:      { display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 110 },
  lbl:        { fontSize: 12, color: T.textSecondary },
  input:      { width: "100%", padding: "6px 8px", fontSize: 13, border: "0.5px solid " + T.inputBorder, borderRadius: 6, background: T.inputBg, color: T.textPrimary, outline: "none", boxSizing: "border-box" },
  divider:    { border: "none", borderTop: "0.5px solid " + T.divider, margin: "0.75rem 0" },
  metric:     { background: T.metric, border: "0.5px solid " + T.metricBorder, borderRadius: 8, padding: "0.65rem 0.85rem" },
  metricLbl:  { fontSize: 11, color: T.textSecondary, marginBottom: 3 },
  metricVal:  { fontSize: 16, fontWeight: 500 },
  grid:       { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 8, marginTop: 10 },
  note:       { fontSize: 11, color: T.textSecondary, marginTop: 8 },
  footer:     { fontSize: 11, color: T.textTertiary, marginTop: "0.5rem" },
  resultEmpty:{ color: T.textSecondary, fontSize: 13, lineHeight: 1.6 },
};

function fmt(n, dp = 2) {
  if (!isFinite(n) || isNaN(n)) return "—";
  return "£" + Math.abs(n).toFixed(dp).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function Metric({ label, value, color }) {
  const c = color === "gain" ? T.gain : color === "loss" ? T.loss : color === "info" ? T.info : T.textPrimary;
  return (
    <div style={s.metric}>
      <div style={s.metricLbl}>{label}</div>
      <div style={{ ...s.metricVal, color: c }}>{value}</div>
    </div>
  );
}

function Field({ label, children, style }) {
  return (
    <div style={{ ...s.field, ...style }}>
      <label style={s.lbl}>{label}</label>
      {children}
    </div>
  );
}

// ── TAB 1: Percentage Calculator ──────────────────────────────────────────────
function PercentageCalc() {
  const [amount, setAmount] = useState(1000);
  const [pct, setPct] = useState(3);

  const result     = (amount * pct) / 100;
  const total      = amount + result;
  const perMonth   = result / 12;
  const perWeek    = result / 52;
  const perDay     = result / 365;

  return (
    <div>
      <div style={s.card}>
        <p style={s.secTitle}>Percentage calculator</p>
        <div style={s.row}>
          <Field label="Amount (£)">
            <input type="number" style={s.input} value={amount} min="0" step="1" onChange={e => setAmount(parseFloat(e.target.value) || 0)} />
          </Field>
          <Field label="Percentage (%)">
            <input type="number" style={s.input} value={pct} min="0" step="0.1" onChange={e => setPct(parseFloat(e.target.value) || 0)} />
          </Field>
        </div>
        <div style={{ marginBottom: 10 }}>
          <input type="range" min="0" max="100" step="0.1" value={pct}
            onChange={e => setPct(parseFloat(e.target.value))}
            style={{ width: "100%", accentColor: T.accent }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: T.textTertiary, marginTop: 2 }}>
            <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
          </div>
        </div>
      </div>

      <div style={s.card}>
        <p style={s.secTitle}>Result</p>
        <div style={s.grid}>
          <Metric label={"" + pct + "% of " + fmt(amount, 0)} value={fmt(result)} color="info" />
          <Metric label="Total (amount + %)" value={fmt(total)} color="gain" />
        </div>
        <hr style={s.divider} />
        <p style={{ ...s.secTitle, marginTop: 4 }}>Breakdown</p>
        <div style={s.grid}>
          <Metric label="Per day" value={fmt(perDay)} />
          <Metric label="Per week" value={fmt(perWeek)} />
          <Metric label="Per month" value={fmt(perMonth)} />
          <Metric label="Per year" value={fmt(result)} />
        </div>
      </div>
    </div>
  );
}

// ── TAB 2: Compound Interest Calculator ───────────────────────────────────────
function CompoundCalc() {
  const [principal, setPrincipal] = useState(1000);
  const [rate, setRate] = useState(3);
  const [years, setYears] = useState(10);
  const [contribAmt, setContribAmt] = useState(0);
  const [contribFreq, setContribFreq] = useState("monthly");

  const freqPerYear = { weekly: 52, monthly: 12, annually: 1 };
  const n = freqPerYear[contribFreq];

  const data = useMemo(() => {
    const r = rate / 100;
    const rows = [];
    let balance = principal;
    for (let y = 1; y <= years; y++) {
      const startBal = balance;
      for (let p = 0; p < n; p++) {
        balance = balance * (1 + r / 365 * (365 / n)) + contribAmt;
      }
      const interest = balance - startBal - contribAmt * n;
      rows.push({ year: y, balance, interest, contributions: contribAmt * n });
    }
    return rows;
  }, [principal, rate, years, contribAmt, contribFreq]);

  const final    = data.length ? data[data.length - 1].balance : principal;
  const totalIn  = principal + contribAmt * n * years;
  const totalInt = final - totalIn;
  const annualReturn = data.length ? data[data.length - 1].interest : 0;
  const monthlyReturn = annualReturn / 12;
  const weeklyReturn  = annualReturn / 52;
  const dailyReturn   = annualReturn / 365;

  const barMax = Math.max(...data.map(d => d.balance));

  const segBtn = (val) => ({
    flex: 1, padding: "5px 0", fontSize: 12, fontWeight: 500, border: "none",
    borderRadius: 6, cursor: "pointer", transition: "background .15s, color .15s",
    background: contribFreq === val ? T.accent : "transparent",
    color: contribFreq === val ? "#111" : T.textSecondary,
  });

  return (
    <div>
      <div style={s.card}>
        <p style={s.secTitle}>Compound interest calculator</p>
        <div style={s.row}>
          <Field label="Initial investment (£)">
            <input type="number" style={s.input} value={principal} min="0" step="100" onChange={e => setPrincipal(parseFloat(e.target.value) || 0)} />
          </Field>
          <Field label="Interest rate (%)">
            <input type="number" style={s.input} value={rate} min="0" step="0.1" onChange={e => setRate(parseFloat(e.target.value) || 0)} />
          </Field>
          <Field label="Time (years)">
            <input type="number" style={s.input} value={years} min="1" max="50" step="1" onChange={e => setYears(Math.max(1, parseInt(e.target.value) || 1))} />
          </Field>
        </div>

        <div style={{ marginBottom: 10 }}>
          <label style={{ ...s.lbl, display: "block", marginBottom: 4 }}>Years: {years}</label>
          <input type="range" min="1" max="50" step="1" value={years}
            onChange={e => setYears(parseInt(e.target.value))}
            style={{ width: "100%", accentColor: T.accent }} />
        </div>

        <hr style={s.divider} />
        <p style={s.secTitle}>Regular contributions</p>
        <div style={s.row}>
          <Field label="Contribution amount (£)">
            <input type="number" style={s.input} value={contribAmt} min="0" step="10" onChange={e => setContribAmt(parseFloat(e.target.value) || 0)} />
          </Field>
          <div style={{ flex: 1, minWidth: 160 }}>
            <label style={s.lbl}>Frequency</label>
            <div style={{ display: "flex", gap: 4, marginTop: 4, background: T.inputBg, border: "0.5px solid " + T.inputBorder, borderRadius: 6, padding: 3 }}>
              {["weekly","monthly","annually"].map(f => (
                <button key={f} style={segBtn(f)} onClick={() => setContribFreq(f)}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={s.card}>
        <p style={s.secTitle}>Returns after {years} year{years !== 1 ? "s" : ""}</p>
        <div style={s.grid}>
          <Metric label="Final balance" value={fmt(final)} color="gain" />
          <Metric label="Total invested" value={fmt(totalIn)} />
          <Metric label="Total interest" value={fmt(totalInt)} color="info" />
          <Metric label="Return %" value={(((final - totalIn) / totalIn) * 100).toFixed(1) + "%"} color="info" />
        </div>
        <hr style={s.divider} />
        <p style={s.secTitle}>Year {years} returns</p>
        <div style={s.grid}>
          <Metric label="Daily" value={fmt(dailyReturn)} />
          <Metric label="Weekly" value={fmt(weeklyReturn)} />
          <Metric label="Monthly" value={fmt(monthlyReturn)} />
          <Metric label="Annual" value={fmt(annualReturn)} />
        </div>
      </div>

      <div style={s.card}>
        <p style={s.secTitle}>Growth over time</p>
        <div style={{ display: "flex", gap: 16, marginBottom: 12, fontSize: 12 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: T.info, display: "inline-block" }} />
            <span style={{ color: T.textSecondary }}>Interest</span>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: "#404040", display: "inline-block" }} />
            <span style={{ color: T.textSecondary }}>Contributions</span>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: "#303030", display: "inline-block" }} />
            <span style={{ color: T.textSecondary }}>Principal</span>
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 140, paddingBottom: 4 }}>
          {data.map((d, i) => {
            const totalH = (d.balance / barMax) * 130;
            const intH   = (d.interest / barMax) * 130;
            const contH  = ((d.contributions * d.year) / barMax) * 130;
            const prinH  = Math.max(0, totalH - intH - contH);
            return (
              <div key={i} title={"Year " + d.year + ": " + fmt(d.balance)}
                style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "stretch", height: totalH, borderRadius: "3px 3px 0 0", overflow: "hidden", cursor: "default" }}>
                <div style={{ height: intH, background: T.info, flexShrink: 0 }} />
                <div style={{ height: contH, background: "#404040", flexShrink: 0 }} />
                <div style={{ flex: 1, background: "#303030" }} />
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: T.textTertiary, marginTop: 4 }}>
          <span>Year 1</span>
          <span>Year {Math.round(years / 2)}</span>
          <span>Year {years}</span>
        </div>
      </div>
    </div>
  );
}

// ── TAB 3: CGT Calculator ─────────────────────────────────────────────────────
const ICON_DEFAULT = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1,7 1,13 13,13 13,7" /><polyline points="4,4 7,1 10,4" /><line x1="7" y1="1" x2="7" y2="9" />
  </svg>
);
const ICON_SPIN = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ animation: "spin 0.7s linear infinite", transformOrigin: "center" }}>
    <circle cx="7" cy="7" r="5" strokeDasharray="8 6" />
  </svg>
);

function CGTCalc() {
  const [allowance, setAllowance] = useState(MAX);
  const [used, setUsed]           = useState(0);
  const [ticker, setTicker]       = useState("VWRP");
  const [numShares, setNumShares] = useState(100);
  const [buyPrice, setBuyPrice]   = useState(100);
  const [curPrice, setCurPrice]   = useState(130);
  const [frac, setFrac]           = useState(false);
  const [fetching, setFetching]   = useState(false);
  const [status, setStatus]       = useState(null);

  function syncSlider(v)    { const val = parseFloat(v)||0; setAllowance(val); setUsed(parseFloat((MAX-val).toFixed(2))); }
  function syncAllowance(v) { const val = Math.min(MAX, Math.max(0, parseFloat(v)||0)); setAllowance(val); setUsed(parseFloat((MAX-val).toFixed(2))); }
  function syncUsed(v)      { const u = Math.min(MAX, Math.max(0, parseFloat(v)||0)); setUsed(u); setAllowance(parseFloat((MAX-u).toFixed(2))); }

  async function fetchPrice() {
    if (!ticker.trim()) return;
    setFetching(true); setStatus(null);
    try {
      const res  = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 256,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          system: 'You are a stock price lookup tool. Search for the current share price. Return ONLY raw JSON: {"price":123.45,"currency":"GBX","name":"Full name","exchange":"LSE"}. GBX/GBp if pence, GBP if pounds. If not found: {"error":"not found"}',
          messages: [{ role: "user", content: "Current price for ticker: " + ticker.trim().toUpperCase() }],
        }),
      });
      const data   = await res.json();
      const text   = (data.content||[]).filter(b => b.type==="text").map(b => b.text).join("");
      const parsed = JSON.parse(text.replace(/```json|```/g,"").trim());
      if (parsed.error) {
        setStatus({ ok: false, msg: "Could not find price for \"" + ticker + "\". Try adding a suffix e.g. VWRP.L" });
      } else {
        let price = parseFloat(parsed.price);
        const inPence = parsed.currency==="GBX" || parsed.currency==="GBp";
        if (inPence) price = parseFloat((price/100).toFixed(4));
        setCurPrice(price);
        setStatus({ ok: true, msg: "Live price for " + (parsed.name||ticker) + ": £" + price.toFixed(4) + (parsed.exchange ? " ("+parsed.exchange+")" : "") + (inPence ? " — converted from pence" : "") });
      }
    } catch { setStatus({ ok: false, msg: "Price lookup failed. Enter current price manually." }); }
    setFetching(false);
  }

  const gps        = curPrice - buyPrice;
  const totalCost  = numShares * buyPrice;
  const curVal     = numShares * curPrice;
  const totalPnL   = gps * numShares;
  const isGain     = gps >= 0;

  let sellShares;
  if (gps > 0)      sellShares = frac ? Math.min(allowance/gps, numShares) : Math.min(Math.floor(allowance/gps), numShares);
  else if (gps < 0) sellShares = numShares;
  else              sellShares = 0;

  const displayShares = frac ? sellShares.toFixed(4) : sellShares.toLocaleString();
  const proceeds      = sellShares * curPrice;
  const gainRealised  = sellShares * gps;
  const capped        = sellShares >= numShares;

  const btnStyle = { display:"inline-flex", alignItems:"center", gap:7, padding:"6px 14px", fontSize:13, fontWeight:500, border:"0.5px solid "+T.btnBorder, borderRadius:6, background:T.btnBg, color:T.textPrimary, cursor:fetching?"wait":"pointer", opacity:fetching?0.6:1 };
  const statusStyle = status ? { fontSize:12, padding:"5px 10px", borderRadius:6, marginTop:8, background:status.ok?T.gainBg:T.lossBg, color:status.ok?T.gain:T.loss, border:"0.5px solid "+(status.ok?T.gainBorder:T.lossBorder) } : null;

  return (
    <div>
      <div style={s.card}>
        <p style={s.secTitle}>CGT allowance — 2024/25 tax year</p>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
          <span style={{ fontSize:12, color:T.textSecondary, whiteSpace:"nowrap" }}>£0</span>
          <input type="range" min="0" max={MAX} step="1" value={allowance} onChange={e => syncSlider(e.target.value)} style={{ flex:1, accentColor:T.accent }} />
          <span style={{ fontSize:12, color:T.textSecondary, whiteSpace:"nowrap" }}>£3,000</span>
        </div>
        <div style={s.row}>
          <Field label="Remaining allowance (£)">
            <input type="number" style={s.input} value={allowance} min="0" max={MAX} step="1" onChange={e => syncAllowance(e.target.value)} />
          </Field>
          <Field label="Already used (£)">
            <input type="number" style={s.input} value={used} min="0" max={MAX} step="1" onChange={e => syncUsed(e.target.value)} />
          </Field>
        </div>
      </div>

      <div style={s.card}>
        <p style={s.secTitle}>Share details</p>
        <div style={s.row}>
          <div style={{ ...s.field, maxWidth:90 }}>
            <label style={s.lbl}>Ticker</label>
            <input type="text" style={{ ...s.input, textTransform:"uppercase" }} value={ticker} onChange={e => { setTicker(e.target.value); setStatus(null); }} />
          </div>
          <Field label="Shares held">
            <input type="number" style={s.input} value={numShares} min="0" step="1" onChange={e => setNumShares(parseFloat(e.target.value)||0)} />
          </Field>
          <Field label="Buy price per share (£)">
            <input type="number" style={s.input} value={buyPrice} min="0" step="0.01" onChange={e => setBuyPrice(parseFloat(e.target.value)||0)} />
          </Field>
        </div>
        <div style={{ ...s.row, alignItems:"flex-end" }}>
          <Field label="Current price per share (£)">
            <input type="number" style={s.input} value={curPrice} min="0" step="0.0001" onChange={e => setCurPrice(parseFloat(e.target.value)||0)} />
          </Field>
          <div style={{ paddingBottom:1 }}>
            <button style={btnStyle} onClick={fetchPrice} disabled={fetching}>
              {fetching ? ICON_SPIN : ICON_DEFAULT}
              <span>{fetching ? "Fetching…" : "Fetch live price"}</span>
            </button>
          </div>
        </div>
        {status && <div style={statusStyle}>{status.msg}</div>}
        <hr style={s.divider} />
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"6px 0" }}>
          <div>
            <div style={{ fontSize:13, color:T.textPrimary }}>Fractional shares</div>
            <div style={{ fontSize:11, color:T.textSecondary }}>Allow selling a partial share to maximise allowance</div>
          </div>
          <label style={{ position:"relative", width:38, height:22, flexShrink:0 }}>
            <input type="checkbox" checked={frac} onChange={e => setFrac(e.target.checked)} style={{ opacity:0, width:0, height:0 }} />
            <span style={{ position:"absolute", inset:0, borderRadius:11, background:frac?"#666":T.inputBorder, cursor:"pointer", transition:"background .2s" }}>
              <span style={{ position:"absolute", height:16, width:16, left:3, top:3, borderRadius:"50%", background:"#fff", transition:"transform .2s", transform:frac?"translateX(16px)":"translateX(0)" }} />
            </span>
          </label>
        </div>
        <hr style={s.divider} />
        <div style={s.grid}>
          <Metric label="Average buy price"    value={fmt(buyPrice)} />
          <Metric label="Total cost"           value={fmt(totalCost)} />
          <Metric label="Current price"        value={fmt(curPrice)} />
          <Metric label="Current value"        value={fmt(curVal)} />
          <Metric label="Gain / loss per share" value={(isGain?"+":"")+fmt(gps)}  color={isGain?"gain":"loss"} />
          <Metric label="Total P&L"            value={(totalPnL>=0?"+":"")+fmt(totalPnL)} color={totalPnL>=0?"gain":"loss"} />
        </div>
      </div>

      <div style={s.card}>
        <p style={s.secTitle}>Result</p>
        {gps <= 0 ? (
          <p style={s.resultEmpty}>{ticker||"—"} is at a loss or break-even — no CGT triggered. You can sell all <strong>{numShares}</strong> shares with no CGT impact.</p>
        ) : sellShares === 0 ? (
          <p style={s.resultEmpty}>Remaining allowance of {fmt(allowance,0)} is too small to cover even one share's gain of {fmt(gps)}.</p>
        ) : (
          <>
            <div style={s.grid}>
              <Metric label={"Max shares to sell (" + (ticker||"—") + ")"} value={displayShares} color="info" />
              <Metric label="Proceeds from sale" value={fmt(proceeds)}     color="info" />
              <Metric label="Gain realised"      value={"+"+fmt(gainRealised)} color="gain" />
              <Metric label="Allowance used"     value={fmt(gainRealised)+" / "+fmt(allowance,0)} />
            </div>
            <p style={{ ...s.note, marginTop:10 }}>
              {capped
                ? "Capped at your total holding of "+numShares+" shares — "+fmt(allowance-gainRealised)+" allowance remaining."
                : "Selling "+displayShares+" shares"+(frac?" (fractional)":"")+` uses `+fmt(gainRealised)+` of your `+fmt(allowance,0)+` remaining CGT allowance.`}
            </p>
          </>
        )}
      </div>
      <p style={s.footer}>For planning purposes only. Prices may be delayed. Always verify with HMRC or a financial adviser.</p>
    </div>
  );
}

// ── App Shell ─────────────────────────────────────────────────────────────────
const TABS = ["% Calculator", "Compound Interest", "CGT Calculator"];

export default function App() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div style={s.wrap}>
      <style>{"@keyframes spin { to { transform: rotate(360deg); } }"}</style>

      <div style={{ display:"flex", gap:4, marginBottom:"1rem", background:T.card, border:"0.5px solid "+T.cardBorder, borderRadius:10, padding:4 }}>
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setActiveTab(i)} style={{
            flex:1, padding:"7px 4px", fontSize:12, fontWeight:500,
            border:"none", borderRadius:7, cursor:"pointer", transition:"background .15s, color .15s",
            background: activeTab===i ? T.tabActive : "transparent",
            color: activeTab===i ? T.textPrimary : T.textSecondary,
            outline: activeTab===i ? "0.5px solid "+T.tabBorder : "none",
          }}>
            {t}
          </button>
        ))}
      </div>

      {activeTab === 0 && <PercentageCalc />}
      {activeTab === 1 && <CompoundCalc />}
      {activeTab === 2 && <CGTCalc />}
    </div>
  );
}