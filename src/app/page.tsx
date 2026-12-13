"use client";

import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import InvestorShell from "./components/InvestorShell";

export default function OverviewPage() {
  const [range, setRange] = useState("1Y");
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const refresh = () => {
      const session = JSON.parse(localStorage.getItem("bise-session-v1") || "null") as { email: string } | null;
      if (!session) return;
      const balances = JSON.parse(localStorage.getItem("bise-balances-v1") || "{}") as Record<string, number>;
      setBalance(balances[session.email] || 0);
    };
    refresh();
    const interval = window.setInterval(refresh, 1000);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return (
    <InvestorShell title="Overview">
      <section className="summary-grid">
        <div className="balance-card">
          <div className="card-heading"><span>Total balance</span><ShieldCheck size={18} /></div>
          <div className="balance">${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="gain"><ArrowUpRight size={15} /> $0.00 <span>0.0% all time</span></div>
          <div className="chart-wrap">
            <div className="range-picker" role="group" aria-label="Chart range">
              {["1M", "3M", "6M", "1Y"].map((item) => <button key={item} type="button" className={range === item ? "selected" : ""} onClick={() => setRange(item)}>{item}</button>)}
            </div>
            <svg className="chart" viewBox="0 0 760 190" role="img" aria-label="Portfolio performance chart">
              <defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d7c6f" stopOpacity="0.24"/><stop offset="1" stopColor="#1d7c6f" stopOpacity="0"/></linearGradient></defs>
              <line x1="0" y1="42" x2="760" y2="42"/><line x1="0" y1="96" x2="760" y2="96"/><line x1="0" y1="150" x2="760" y2="150"/>
              <path className="chart-area" d="M0 154 C55 140 72 148 112 126 C150 104 178 122 218 106 C258 90 280 112 326 82 C370 53 406 76 446 68 C488 60 516 38 560 52 C602 66 638 30 678 42 C716 53 734 22 760 16 L760 190 L0 190 Z" />
              <path className="chart-line" d="M0 154 C55 140 72 148 112 126 C150 104 178 122 218 106 C258 90 280 112 326 82 C370 53 406 76 446 68 C488 60 516 38 560 52 C602 66 638 30 678 42 C716 53 734 22 760 16" />
            </svg>
            <div className="chart-labels"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div>
          </div>
        </div>

        <div className="allocation-card">
          <div className="card-heading"><span>Allocation</span></div>
          <div className="donut-wrap"><div className="donut"><div><strong>${balance >= 1000 ? `${(balance / 1000).toFixed(1)}k` : balance.toFixed(0)}</strong><small>Total</small></div></div></div>
          <div className="legend"><div><i className="dot navy"/><span>US Equity</span><b>54%</b></div><div><i className="dot teal"/><span>Global ETF</span><b>27%</b></div><div><i className="dot gold"/><span>Bonds</span><b>19%</b></div></div>
        </div>
      </section>

      <section className="overview-actions">
        <Link className="overview-action" href="/portfolio"><span>Portfolio</span><b>View active investments</b><ArrowUpRight size={18}/></Link>
        <Link className="overview-action" href="/invest"><span>Invest</span><b>Choose a deposit plan</b><ArrowUpRight size={18}/></Link>
        <Link className="overview-action" href="/transactions"><span>Transactions</span><b>Review deposit activity</b><ArrowUpRight size={18}/></Link>
      </section>
    </InvestorShell>
  );
}
