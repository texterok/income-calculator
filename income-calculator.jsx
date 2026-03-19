import { useState, useMemo, useRef } from "react";

const fmt = (n) => {
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(2) + " M";
  if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(1) + " K";
  return n.toFixed(0);
};
const pct = (n) => (n * 100).toFixed(1) + "%";

/* ── Editable value badge ── */
const EditableValue = ({ value, onChange, min, max, step, unit, color }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const ref = useRef(null);
  const display = unit === "%" ? (value % 1 === 0 ? value + "%" : parseFloat(value.toFixed(2)) + "%") : fmt(value);
  const startEdit = () => { setDraft(unit === "%" ? String(parseFloat(value.toFixed(2))) : String(Math.round(value))); setEditing(true); setTimeout(() => ref.current?.select(), 20); };
  const commit = () => { setEditing(false); let v = parseFloat(draft.replace(/[^0-9.,\-]/g, "").replace(",", ".")); if (isNaN(v)) return; v = Math.max(min, Math.min(max, v)); if (step < 1) v = Math.round(v / step) * step; onChange(parseFloat(v.toFixed(4))); };
  if (editing) return <input ref={ref} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} style={{ width: unit === "%" ? 64 : 90, fontSize: 14, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: color || "#2d2d3a", background: "#f4f4f8", border: `1.5px solid ${color || "#6366f1"}`, borderRadius: 6, padding: "2px 8px", textAlign: "right", outline: "none" }} />;
  return <span onClick={startEdit} title="Нажмите, чтобы ввести" style={{ fontSize: 14, fontWeight: 700, color: color || "#2d2d3a", fontFamily: "'Space Mono', monospace", cursor: "pointer", borderBottom: `1px dashed ${color || "#6366f1"}44`, padding: "1px 2px", borderRadius: 3 }}>{display}</span>;
};

/* ── Slider ── */
const SliderField = ({ label, value, onChange, min, max, step, unit, color }) => (
  <div style={{ marginBottom: 18 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
      <span style={{ fontSize: 13, color: "#5a5a6e", fontFamily: "'DM Sans', sans-serif" }}>{label}</span>
      <EditableValue value={value} onChange={onChange} min={min} max={max} step={step} unit={unit} color={color} />
    </div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ width: "100%", height: 6, borderRadius: 3, appearance: "none", background: `linear-gradient(to right, ${color || "#6366f1"} 0%, ${color || "#6366f1"} ${((value - min) / (max - min)) * 100}%, #e2e2ea ${((value - min) / (max - min)) * 100}%, #e2e2ea 100%)`, cursor: "pointer", outline: "none" }} />
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#aaa", marginTop: 3 }}>
      <span>{unit === "%" ? min + "%" : fmt(min)}</span><span>{unit === "%" ? max + "%" : fmt(max)}</span>
    </div>
  </div>
);

/* ── Card ── */
const Card = ({ title, icon, children, accent }) => (
  <div style={{ background: "#ffffff", borderRadius: 16, padding: "24px 28px", boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 6px 24px rgba(0,0,0,0.06)", border: "1px solid #f0f0f5", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: accent || "#6366f1" }} />
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
      <span style={{ fontSize: 22 }}>{icon}</span>
      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#2d2d3a", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.05em" }}>{title}</h3>
    </div>
    {children}
  </div>
);

const InfoRow = ({ label, value, color, bold, sub }) => (
  <div style={{ display: "flex", justifyContent: "space-between", fontSize: bold ? 14 : 13, color: color || "#5a5a6e", fontWeight: bold ? 700 : 400, marginBottom: 4, paddingLeft: sub ? 12 : 0 }}>
    <span>{sub ? "↳ " : ""}{label}</span>
    <span style={{ fontWeight: 700, fontFamily: "'Space Mono', monospace", color: color || "#2d2d3a" }}>{typeof value === "number" ? fmt(value) : value}</span>
  </div>
);

/* ── Lever bar ── */
const LeverBar = ({ label, baseVal, newVal, color }) => {
  const delta = newVal - baseVal;
  const deltaPct = baseVal > 0 ? (delta / baseVal) * 100 : 0;
  const maxBar = Math.max(newVal, baseVal, 1);
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
        <span style={{ fontSize: 13, color: "#5a5a6e", fontFamily: "'DM Sans', sans-serif" }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: delta >= 0 ? "#16a34a" : "#dc2626", fontFamily: "'Space Mono', monospace" }}>
          {delta > 0 ? "+" : ""}{fmt(delta)} ({deltaPct > 0 ? "+" : ""}{deltaPct.toFixed(1)}%)
        </span>
      </div>
      <div style={{ position: "relative", height: 22, borderRadius: 6, background: "#f4f4f8", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${(Math.min(baseVal, newVal) / maxBar) * 100}%`, background: color + "66", borderRadius: 6, transition: "width 0.4s ease" }} />
        <div style={{ position: "absolute", left: `${(Math.min(baseVal, newVal) / maxBar) * 100}%`, top: 0, height: "100%", width: `${(Math.abs(delta) / maxBar) * 100}%`, background: delta >= 0 ? "#16a34a" : "#dc2626", borderRadius: "0 6px 6px 0", transition: "all 0.4s ease", opacity: 0.7 }} />
      </div>
    </div>
  );
};

/* ──────────────────── MAIN ──────────────────── */
export default function IncomeCalculator() {
  const [revenue, setRevenue] = useState(300000000);
  const [margin, setMargin] = useState(20);
  const [ownerShare, setOwnerShare] = useState(26.5);
  const [dividendRate, setDividendRate] = useState(45);
  const [divTax, setDivTax] = useState(15);
  const [salary, setSalary] = useState(550000);
  const [bonusRate, setBonusRate] = useState(1.5);

  const [leverRevenueUp, setLeverRevenueUp] = useState(50);
  const [leverMarginUp, setLeverMarginUp] = useState(5);
  const [leverDividendUp, setLeverDividendUp] = useState(5);
  const [leverBonusUp, setLeverBonusUp] = useState(1);
  const [leverSalaryUp, setLeverSalaryUp] = useState(20);

  const [goalDividend, setGoalDividend] = useState(12000000);
  const [periodView, setPeriodView] = useState("year");

  const calc = useMemo(() => {
    const netProfit = revenue * (margin / 100);
    const totalDividends = netProfit * (dividendRate / 100);
    const myDividendsGross = totalDividends * (ownerShare / 100);
    const myDividendsNet = myDividendsGross * (1 - divTax / 100);
    const annualSalary = salary * 12;
    const bonus = netProfit * (bonusRate / 100);
    const totalIncome = myDividendsNet + annualSalary + bonus;
    return { netProfit, totalDividends, myDividendsGross, myDividendsNet, annualSalary, bonus, totalIncome };
  }, [revenue, margin, ownerShare, dividendRate, divTax, salary, bonusRate]);

  const levers = useMemo(() => {
    const base = calc.totalIncome;
    const sc = (rev, mrg, divR, sal, bonR) => {
      const np = rev * (mrg / 100);
      const divNet = np * (divR / 100) * (ownerShare / 100) * (1 - divTax / 100);
      return divNet + sal * 12 + np * (bonR / 100);
    };
    return {
      base,
      revUp: sc(revenue * (1 + leverRevenueUp / 100), margin, dividendRate, salary, bonusRate),
      margUp: sc(revenue, margin + leverMarginUp, dividendRate, salary, bonusRate),
      divUp: sc(revenue, margin, dividendRate + leverDividendUp, salary, bonusRate),
      bonUp: sc(revenue, margin, dividendRate, salary, bonusRate + leverBonusUp),
      salUp: sc(revenue, margin, dividendRate, salary * (1 + leverSalaryUp / 100), bonusRate),
      allUp: sc(revenue * (1 + leverRevenueUp / 100), margin + leverMarginUp, dividendRate + leverDividendUp, salary * (1 + leverSalaryUp / 100), bonusRate + leverBonusUp),
    };
  }, [calc, revenue, margin, ownerShare, dividendRate, divTax, salary, bonusRate, leverRevenueUp, leverMarginUp, leverDividendUp, leverBonusUp, leverSalaryUp]);

  const goal = useMemo(() => {
    const effectiveMult = (dividendRate / 100) * (ownerShare / 100) * (1 - divTax / 100);
    if (effectiveMult <= 0) return { needed: { np: 0, rev: 0 }, growth: { npPct: 0, revPct: 0 } };
    const neededNP = goalDividend / effectiveMult;
    const neededRev = margin > 0 ? neededNP / (margin / 100) : 0;
    const npGrowth = calc.netProfit > 0 ? ((neededNP - calc.netProfit) / calc.netProfit) * 100 : 0;
    const revGrowth = revenue > 0 ? ((neededRev - revenue) / revenue) * 100 : 0;
    return { needed: { np: neededNP, rev: neededRev }, growth: { npPct: npGrowth, revPct: revGrowth } };
  }, [goalDividend, dividendRate, ownerShare, divTax, margin, calc.netProfit, revenue]);

  const periodDiv = periodView === "year" ? 1 : periodView === "quarter" ? 4 : 12;
  const periodLabel = periodView === "year" ? "в год" : periodView === "quarter" ? "в квартал" : "в месяц";

  const incomeBreakdown = [
    { label: "Дивиденды (чист.)", value: calc.myDividendsNet, color: "#6366f1" },
    { label: "Зарплата", value: calc.annualSalary, color: "#f59e0b" },
    { label: "Бонус", value: calc.bonus, color: "#16a34a" },
  ];
  const totalForBar = calc.totalIncome || 1;

  const goalInputRef = useRef(null);
  const [goalEditing, setGoalEditing] = useState(false);
  const [goalDraft, setGoalDraft] = useState("");

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg, #f8f7ff 0%, #f0f4ff 40%, #faf8f5 100%)", padding: "32px 16px", fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 920, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: "0 4px 14px rgba(99,102,241,0.3)" }}>💰</div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "#1e1e2e" }}>Калькулятор дохода владельца</h1>
          </div>
          <p style={{ margin: 0, fontSize: 14, color: "#7a7a8e" }}>Рассчитайте совокупный доход, найдите рычаги роста и спланируйте цель</p>
        </div>

        {/* ── Summary Banner ── */}
        <div style={{ background: "linear-gradient(135deg, #2d2b55, #3b3875)", borderRadius: 18, padding: "26px 32px", marginBottom: 28, color: "#fff", display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center", justifyContent: "space-between", boxShadow: "0 8px 32px rgba(45,43,85,0.25)" }}>
          <div>
            <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>Совокупный годовой доход</div>
            <div style={{ fontSize: 36, fontWeight: 700, fontFamily: "'Space Mono', monospace" }}>{fmt(calc.totalIncome)}</div>
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: "flex", height: 28, borderRadius: 8, overflow: "hidden", background: "rgba(255,255,255,0.1)" }}>
              {incomeBreakdown.map((item) => (
                <div key={item.label} style={{ width: `${(item.value / totalForBar) * 100}%`, background: item.color, transition: "width 0.5s ease", minWidth: item.value > 0 ? 2 : 0 }} />
              ))}
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 8, flexWrap: "wrap" }}>
              {incomeBreakdown.map((item) => (
                <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: item.color }} />
                  <span style={{ fontSize: 11, opacity: 0.8 }}>{item.label}: {fmt(item.value)} ({pct(item.value / totalForBar)})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Two-column: Dividends + Salary/Bonus ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, marginBottom: 28 }}>

          {/* Block 1: Dividends */}
          <Card title="Дивиденды" icon="💰" accent="#6366f1">
            <SliderField label="Выручка (годовая)" value={revenue} onChange={setRevenue} min={1000000} max={500000000} step={1000000} color="#6366f1" />
            <SliderField label="Рентабельность (ЧП %)" value={margin} onChange={setMargin} min={1} max={60} step={1} unit="%" color="#6366f1" />
            <div style={{ background: "#eef0ff", borderRadius: 8, padding: "8px 14px", marginBottom: 14, marginTop: -10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "#6366f1" }}>Расчётная ЧП</span>
              <span style={{ fontSize: 14, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: "#4f46e5" }}>{fmt(revenue * (margin / 100))}</span>
            </div>
            <SliderField label="Моя доля в компании" value={ownerShare} onChange={setOwnerShare} min={0.25} max={100} step={0.25} unit="%" color="#6366f1" />
            <SliderField label="Фонд дивидендов (% от ЧП)" value={dividendRate} onChange={setDividendRate} min={0} max={100} step={1} unit="%" color="#6366f1" />
            <SliderField label="Налог на дивиденды" value={divTax} onChange={setDivTax} min={0} max={30} step={1} unit="%" color="#94a3b8" />
            <div style={{ background: "#f8f7ff", borderRadius: 10, padding: "12px 16px", marginTop: 8 }}>
              <InfoRow label="Чистая прибыль" value={calc.netProfit} />
              <InfoRow label="Фонд дивидендов" value={calc.totalDividends} />
              <InfoRow label="Мои дивиденды (gross)" value={calc.myDividendsGross} />
              <InfoRow label={`Налог ${divTax}%`} value={calc.myDividendsGross - calc.myDividendsNet} color="#94a3b8" sub />
              <div style={{ height: 1, background: "#e5e5ea", margin: "6px 0" }} />
              <InfoRow label="Дивиденды чистыми (год)" value={calc.myDividendsNet} color="#6366f1" bold />
              <InfoRow label="Дивиденды чистыми (квартал)" value={calc.myDividendsNet / 4} color="#6366f1" sub />
              <InfoRow label="Дивиденды чистыми (месяц)" value={calc.myDividendsNet / 12} color="#6366f1" sub />
            </div>
          </Card>

          {/* Block 2: Salary + Bonus */}
          <Card title="Зарплата и Бонус" icon="💼" accent="#f59e0b">
            <div style={{ fontSize: 12, color: "#7a7a8e", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 700, marginBottom: 12 }}>Зарплата</div>
            <SliderField label="Месячная зарплата (gross)" value={salary} onChange={setSalary} min={50000} max={2000000} step={10000} color="#f59e0b" />
            <div style={{ background: "#fffbf0", borderRadius: 10, padding: "12px 16px", marginBottom: 20 }}>
              <InfoRow label="Годовая зарплата" value={calc.annualSalary} color="#f59e0b" bold />
            </div>

            <div style={{ height: 1, background: "#f0f0f5", marginBottom: 20 }} />

            <div style={{ fontSize: 12, color: "#7a7a8e", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 700, marginBottom: 12 }}>Бонус от ЧП</div>
            <SliderField label="% бонуса от чистой прибыли" value={bonusRate} onChange={setBonusRate} min={0} max={10} step={0.1} unit="%" color="#16a34a" />
            <div style={{ background: "#f0fdf4", borderRadius: 10, padding: "12px 16px" }}>
              <InfoRow label="Чистая прибыль" value={calc.netProfit} />
              <InfoRow label="Бонус" value={calc.bonus} color="#16a34a" bold />
            </div>
          </Card>
        </div>

        {/* ── Factor Table + Total ── */}
        <Card title="Сводка дохода" icon="📊" accent="#2d2b55">
          {/* Period toggle */}
          <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
            {[{ k: "year", l: "Год" }, { k: "quarter", l: "Квартал" }, { k: "month", l: "Месяц" }].map((p) => (
              <button key={p.k} onClick={() => setPeriodView(p.k)} style={{
                padding: "6px 18px", borderRadius: 8, border: "none", cursor: "pointer",
                fontSize: 13, fontWeight: 600,
                background: periodView === p.k ? "#2d2b55" : "#f4f4f8",
                color: periodView === p.k ? "#fff" : "#5a5a6e",
                transition: "all 0.2s",
              }}>{p.l}</button>
            ))}
          </div>

          {/* Table */}
          <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid #e5e5ea" }}>
            {[
              { label: "Дивиденды (чистые)", value: calc.myDividendsNet, color: "#6366f1", icon: "💰" },
              { label: "Зарплата", value: calc.annualSalary, color: "#f59e0b", icon: "💼" },
              { label: "Бонус от ЧП", value: calc.bonus, color: "#16a34a", icon: "🎯" },
            ].map((row, i) => (
              <div key={row.label} style={{
                display: "grid", gridTemplateColumns: "1fr 140px 80px",
                padding: "12px 18px", alignItems: "center",
                background: i % 2 === 0 ? "#fafafe" : "#fff",
                borderBottom: "1px solid #f0f0f5",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span>{row.icon}</span>
                  <span style={{ fontSize: 14, color: "#2d2d3a", fontWeight: 500 }}>{row.label}</span>
                </div>
                <span style={{ fontSize: 15, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: row.color, textAlign: "right" }}>
                  {fmt(row.value / periodDiv)}
                </span>
                <span style={{ fontSize: 12, color: "#aaa", textAlign: "right" }}>{pct(row.value / totalForBar)}</span>
              </div>
            ))}
            <div style={{
              display: "grid", gridTemplateColumns: "1fr 140px 80px",
              padding: "14px 18px", alignItems: "center",
              background: "linear-gradient(135deg, #2d2b55, #3b3875)", color: "#fff",
            }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>ИТОГО {periodLabel}</span>
              <span style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Space Mono', monospace", textAlign: "right" }}>{fmt(calc.totalIncome / periodDiv)}</span>
              <span style={{ fontSize: 12, textAlign: "right", opacity: 0.7 }}>100%</span>
            </div>
          </div>
        </Card>

        {/* ── Goal Calculator ── */}
        <div style={{ marginTop: 20 }}>
          <Card title="Целевой расчёт" icon="🎯" accent="#7c3aed">
            <p style={{ fontSize: 13, color: "#7a7a8e", margin: "0 0 16px", lineHeight: 1.5 }}>
              Введите желаемую сумму чистых дивидендов (после налога {divTax}%) — калькулятор покажет нужную выручку и ЧП.
            </p>
            <div style={{ background: "linear-gradient(135deg, #f5f3ff, #ede9fe)", borderRadius: 12, padding: "20px 24px", marginBottom: 20, border: "1px solid #ddd6fe" }}>
              <div style={{ fontSize: 13, color: "#6d28d9", fontWeight: 700, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.04em" }}>Хочу получить дивидендами (чистыми)</div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {goalEditing ? (
                  <input ref={goalInputRef} value={goalDraft} onChange={(e) => setGoalDraft(e.target.value)}
                    onBlur={() => { setGoalEditing(false); let v = parseFloat(goalDraft.replace(/[^0-9.,]/g, "").replace(",", ".")); if (!isNaN(v) && v > 0) setGoalDividend(Math.round(v)); }}
                    onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                    style={{ fontSize: 28, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: "#7c3aed", background: "#fff", border: "2px solid #7c3aed", borderRadius: 10, padding: "6px 16px", width: 220, outline: "none" }}
                  />
                ) : (
                  <div onClick={() => { setGoalDraft(String(goalDividend)); setGoalEditing(true); setTimeout(() => goalInputRef.current?.select(), 20); }}
                    style={{ fontSize: 28, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: "#7c3aed", cursor: "pointer", padding: "6px 16px", background: "#fff", borderRadius: 10, border: "2px dashed #c4b5fd", minWidth: 180 }}
                    onMouseEnter={(e) => (e.target.style.borderColor = "#7c3aed")} onMouseLeave={(e) => (e.target.style.borderColor = "#c4b5fd")}
                  >{fmt(goalDividend)}</div>
                )}
                <span style={{ fontSize: 14, color: "#7a7a8e" }}>руб. / год</span>
              </div>
              <div style={{ fontSize: 11, color: "#8b5cf6", marginTop: 6 }}>Нажмите на сумму, чтобы изменить</div>
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              {[{ label: "Доля", value: parseFloat(ownerShare.toFixed(2)) + "%" }, { label: "Фонд дивид.", value: dividendRate + "%" }, { label: "Маржа", value: margin + "%" }, { label: "Налог", value: divTax + "%" }].map((t) => (
                <div key={t.label} style={{ background: "#f4f4f8", borderRadius: 8, padding: "6px 14px", fontSize: 12, color: "#5a5a6e" }}>
                  {t.label}: <strong style={{ color: "#2d2d3a", fontFamily: "'Space Mono', monospace" }}>{t.value}</strong>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "#f8f7ff", borderRadius: 12, padding: "18px 20px" }}>
                <div style={{ fontSize: 12, color: "#6366f1", fontWeight: 700, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.04em" }}>Нужная конфигурация</div>
                <InfoRow label="Чистая прибыль" value={goal.needed.np} color="#4f46e5" bold />
                <InfoRow label="Выручка" value={goal.needed.rev} color="#4f46e5" bold />
              </div>
              <div style={{ background: "#fef7f8", borderRadius: 12, padding: "18px 20px" }}>
                <div style={{ fontSize: 12, color: "#e11d48", fontWeight: 700, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.04em" }}>Необходимый рост</div>
                {[{ l: "Рост ЧП", v: goal.growth.npPct }, { l: "Рост выручки", v: goal.growth.revPct }].map((r) => (
                  <div key={r.l} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: "#5a5a6e" }}>{r.l}</span>
                    <span style={{ fontWeight: 700, fontFamily: "'Space Mono', monospace", fontSize: 14, color: r.v > 0 ? "#dc2626" : "#16a34a" }}>
                      {r.v > 0 ? "+" : ""}{r.v.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {(() => {
              const currentDiv = calc.myDividendsNet;
              const gapPct = goalDividend > 0 ? Math.min((currentDiv / goalDividend) * 100, 100) : 0;
              const reached = currentDiv >= goalDividend;
              return (
                <div style={{ marginTop: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#5a5a6e", marginBottom: 6 }}>
                    <span>Текущие: <strong>{fmt(currentDiv)}</strong></span>
                    <span>Цель: <strong>{fmt(goalDividend)}</strong></span>
                  </div>
                  <div style={{ position: "relative", height: 28, borderRadius: 8, background: "#f4f4f8", overflow: "hidden" }}>
                    <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${gapPct}%`, borderRadius: 8, transition: "width 0.5s ease", background: reached ? "linear-gradient(90deg, #16a34a, #22c55e)" : "linear-gradient(90deg, #7c3aed, #a78bfa)" }} />
                    <div style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: gapPct > 50 ? "#fff" : "#2d2d3a", fontFamily: "'Space Mono', monospace" }}>
                      {reached ? "Цель достигнута!" : `${gapPct.toFixed(0)}% от цели`}
                    </div>
                  </div>
                </div>
              );
            })()}
          </Card>
        </div>

        {/* ── Lever Analysis ── */}
        <div style={{ marginTop: 20 }}>
          <Card title="Анализ рычагов роста" icon="🔬" accent="#e11d48">
            {/* Explanation */}
            <div style={{ background: "#fff7ed", borderRadius: 10, padding: "16px 20px", marginBottom: 20, border: "1px solid #fed7aa" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#9a3412", marginBottom: 8 }}>Как это работает?</div>
              <p style={{ fontSize: 13, color: "#5a5a6e", margin: 0, lineHeight: 1.6 }}>
                Каждый ползунок ниже — это сценарий «что если». Вы задаёте, насколько может вырасти каждый фактор по отдельности.
                Калькулятор пересчитывает ваш совокупный доход для каждого сценария и показывает разницу с текущим доходом.
              </p>
              <p style={{ fontSize: 13, color: "#5a5a6e", margin: "8px 0 0", lineHeight: 1.6 }}>
                <strong>Как читать график:</strong> светлая полоса — ваш текущий доход. Зелёная часть — прирост, если этот фактор вырастет.
                Красная — потеря, если фактор спадёт. Чем длиннее зелёная полоса — тем сильнее этот рычаг.
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 24 }}>
              <SliderField label="Рост выручки" value={leverRevenueUp} onChange={setLeverRevenueUp} min={-30} max={100} step={5} unit="%" color="#e11d48" />
              <SliderField label="Рост маржи (п.п.)" value={leverMarginUp} onChange={setLeverMarginUp} min={-10} max={20} step={1} unit="%" color="#e11d48" />
              <SliderField label="Рост фонда дивид. (п.п.)" value={leverDividendUp} onChange={setLeverDividendUp} min={-20} max={30} step={5} unit="%" color="#e11d48" />
              <SliderField label="Рост бонуса (п.п.)" value={leverBonusUp} onChange={setLeverBonusUp} min={-2} max={5} step={0.5} unit="%" color="#e11d48" />
              <SliderField label="Рост зарплаты" value={leverSalaryUp} onChange={setLeverSalaryUp} min={-20} max={50} step={5} unit="%" color="#e11d48" />
            </div>

            <div style={{ background: "#fef7f8", borderRadius: 12, padding: "20px 24px" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#5a5a6e", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" }}>Базовый доход</div>
              <div style={{ fontSize: 24, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: "#2d2d3a", marginBottom: 18 }}>{fmt(levers.base)}</div>

              <LeverBar label={`Выручка ${leverRevenueUp > 0 ? "+" : ""}${leverRevenueUp}%`} baseVal={levers.base} newVal={levers.revUp} color="#6366f1" />
              <LeverBar label={`Маржинальность ${leverMarginUp > 0 ? "+" : ""}${leverMarginUp} п.п.`} baseVal={levers.base} newVal={levers.margUp} color="#f59e0b" />
              <LeverBar label={`Фонд дивидендов ${leverDividendUp > 0 ? "+" : ""}${leverDividendUp} п.п.`} baseVal={levers.base} newVal={levers.divUp} color="#16a34a" />
              <LeverBar label={`Бонус ${leverBonusUp > 0 ? "+" : ""}${leverBonusUp} п.п.`} baseVal={levers.base} newVal={levers.bonUp} color="#8b5cf6" />
              <LeverBar label={`Зарплата ${leverSalaryUp > 0 ? "+" : ""}${leverSalaryUp}%`} baseVal={levers.base} newVal={levers.salUp} color="#f59e0b" />
              <div style={{ height: 1, background: "#e5e5ea", margin: "12px 0" }} />
              <LeverBar label="Все факторы вместе" baseVal={levers.base} newVal={levers.allUp} color="#e11d48" />
            </div>

            {/* Full ranking with explanations */}
            {(() => {
              const deltas = [
                { name: "Выручка", val: levers.revUp - levers.base, param: `${leverRevenueUp > 0 ? "+" : ""}${leverRevenueUp}%`, why: (d) => `При росте выручки на ${leverRevenueUp}% растёт и ЧП (с ${fmt(calc.netProfit)} до ${fmt(revenue * (1 + leverRevenueUp / 100) * margin / 100)}), а значит увеличиваются и дивиденды, и бонус — два потока дохода одновременно.` },
                { name: "Маржинальность", val: levers.margUp - levers.base, param: `${leverMarginUp > 0 ? "+" : ""}${leverMarginUp} п.п.`, why: () => `Рост маржи на ${leverMarginUp} п.п. (с ${margin}% до ${margin + leverMarginUp}%) увеличивает ЧП при той же выручке. Это чистый эффект на прибыль без необходимости наращивать продажи.` },
                { name: "Фонд дивидендов", val: levers.divUp - levers.base, param: `${leverDividendUp > 0 ? "+" : ""}${leverDividendUp} п.п.`, why: () => `Увеличение доли ЧП, которая идёт на дивиденды (с ${dividendRate}% до ${dividendRate + leverDividendUp}%), напрямую увеличивает ваши выплаты, но не влияет на бонус.` },
                { name: "Бонус", val: levers.bonUp - levers.base, param: `${leverBonusUp > 0 ? "+" : ""}${leverBonusUp} п.п.`, why: () => `Рост ставки бонуса на ${leverBonusUp} п.п. (с ${bonusRate}% до ${bonusRate + leverBonusUp}%) даёт прибавку ${fmt(calc.netProfit * leverBonusUp / 100)} от текущей ЧП.` },
                { name: "Зарплата", val: levers.salUp - levers.base, param: `${leverSalaryUp > 0 ? "+" : ""}${leverSalaryUp}%`, why: () => `Рост зарплаты на ${leverSalaryUp}% (с ${fmt(salary)} до ${fmt(salary * (1 + leverSalaryUp / 100))}/мес) — это фиксированная прибавка, не зависящая от прибыли компании.` },
              ];
              const sorted = [...deltas].sort((a, b) => b.val - a.val);

              return (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#2d2d3a", marginBottom: 14 }}>Рейтинг рычагов (от сильнейшего к слабейшему)</div>
                  {sorted.map((item, i) => {
                    const medals = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"];
                    const isPositive = item.val > 0;
                    return (
                      <div key={item.name} style={{
                        background: i === 0 && isPositive ? "linear-gradient(135deg, #f0fdf4, #ecfdf5)" : "#fafafe",
                        border: i === 0 && isPositive ? "1px solid #bbf7d0" : "1px solid #f0f0f5",
                        borderRadius: 10, padding: "14px 18px", marginBottom: 8,
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ fontSize: 18 }}>{medals[i]}</span>
                            <span style={{ fontSize: 14, fontWeight: 700, color: "#2d2d3a" }}>{item.name}</span>
                            <span style={{ fontSize: 11, color: "#94a3b8", background: "#f4f4f8", borderRadius: 4, padding: "2px 8px" }}>{item.param}</span>
                          </div>
                          <span style={{ fontSize: 14, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: isPositive ? "#16a34a" : item.val < 0 ? "#dc2626" : "#94a3b8" }}>
                            {item.val > 0 ? "+" : ""}{fmt(item.val)}
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>{item.why()}</p>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </Card>
        </div>

        <div style={{ textAlign: "center", marginTop: 24, fontSize: 11, color: "#bbb" }}>
          Зарплата и бонус указаны gross · Дивиденды — после налога {divTax}%
        </div>
      </div>
    </div>
  );
}
