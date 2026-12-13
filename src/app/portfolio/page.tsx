"use client";

import { useEffect, useState } from "react";
import InvestorShell from "../components/InvestorShell";

type Investment = { id: string; userEmail: string; planId?: string; planName: string; amount: number; returnRate: string; term: string; startedAt: string; status: "Active" };

function termDetails(term: string) {
  const days = term.startsWith("180") ? 180 : term.startsWith("90") ? 90 : 30;
  return { days };
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function PortfolioPage() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem("bise-session-v1") || "null") as { email: string } | null;
    if (session) setEmail(session.email);
    const refresh = () => setInvestments(JSON.parse(localStorage.getItem("bise-investments-v1") || "[]"));
    refresh();
    const interval = window.setInterval(refresh, 1000);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => { window.clearInterval(interval); window.removeEventListener("storage", refresh); window.removeEventListener("focus", refresh); };
  }, []);

  const mine = investments.filter((item) => item.userEmail === email);
  const total = mine.reduce((sum, item) => sum + item.amount, 0);
  const projectedProfit = mine.reduce((sum, item) => sum + item.amount * (Number.parseFloat(item.returnRate) / 100), 0);

  return (
    <InvestorShell title="Portfolio">
      <section className="portfolio-summary"><div><p className="eyebrow">Invested balance</p><strong>${total.toLocaleString()}</strong></div><div><p className="eyebrow">Projected profit</p><strong>+${projectedProfit.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong></div><div><p className="eyebrow">Active plans</p><strong>{mine.length}</strong></div></section>
      <section className="active-card page-card"><div className="section-heading"><div><p className="eyebrow">Personal portfolio</p><h2>Active investments</h2></div></div><div className="active-list">
        {mine.length === 0 && <p className="empty-state">No active investments yet.</p>}
        {mine.map((item) => {
          const { days } = termDetails(item.term);
          const start = new Date(item.startedAt);
          const end = new Date(start.getTime() + days * 24 * 60 * 60 * 1000);
          const elapsed = Math.max(0, Math.min(days, Math.floor((Date.now() - start.getTime()) / (24 * 60 * 60 * 1000))));
          const progress = Math.round((elapsed / days) * 100);
          const profit = item.amount * (Number.parseFloat(item.returnRate) / 100);
          return (
            <article className="investment-detail-card" key={item.id}>
              <div className="investment-detail-head"><div><span className="active-dot"/><div><b>{item.planName}</b><small>Investment {item.id.slice(0, 8).toUpperCase()}</small></div></div><span className="status-badge accepted">Active</span></div>
              <div className="investment-detail-grid"><div><span>Principal</span><b>${item.amount.toLocaleString()}</b></div><div><span>Projected profit</span><b className="profit-text">+${profit.toLocaleString(undefined, { maximumFractionDigits: 2 })}</b></div><div><span>Expected ROI</span><b>{item.returnRate}</b></div><div><span>Payout estimate</span><b>${(item.amount + profit).toLocaleString(undefined, { maximumFractionDigits: 2 })}</b></div></div>
              <div className="investment-timeline"><div><span>Started</span><b>{formatDate(item.startedAt)}</b></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><div><span>Maturity</span><b>{formatDate(end.toISOString())}</b></div></div>
              <div className="investment-footer"><span>{elapsed} of {days} days elapsed</span><b>{progress}% complete</b></div>
            </article>
          );
        })}
      </div></section>
    </InvestorShell>
  );
}
