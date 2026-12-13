"use client";

import { useEffect, useState } from "react";
import InvestorShell from "../components/InvestorShell";

type Deposit = { id: string; userEmail: string; planId: string; amount: number; reference: string; status: "pending" | "accepted" | "rejected" | "refunded"; createdAt: string };

const planNames: Record<string, string> = { starter: "Starter", growth: "Growth", premium: "Premium" };

export default function TransactionsPage() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem("bise-session-v1") || "null") as { email: string } | null;
    if (session) setEmail(session.email);
    const refresh = () => setDeposits(JSON.parse(localStorage.getItem("bise-deposits-v1") || "[]"));
    refresh();
    const interval = window.setInterval(refresh, 1000);
    window.addEventListener("storage", refresh);
    return () => { window.clearInterval(interval); window.removeEventListener("storage", refresh); };
  }, []);

  const mine = deposits.filter((item) => item.userEmail === email);

  return (
    <InvestorShell title="Transactions">
      <section className="transactions-card">
        <div className="section-heading"><div><p className="eyebrow">Deposit history</p><h2>Transactions</h2></div><span className="transaction-count">{mine.length} records</span></div>
        <div className="transaction-list">
          {mine.length === 0 && <p className="empty-state">No deposit transactions yet.</p>}
          {mine.map((item) => {
            const date = new Date(item.createdAt);
            return (
              <article className="transaction-detail-row" key={item.id}>
                <div className={`transaction-icon ${item.status}`}>{item.status === "accepted" ? "AC" : item.status === "rejected" ? "RJ" : item.status === "refunded" ? "RF" : "PD"}</div>
                <div className="transaction-main"><b>{planNames[item.planId] || "Investment"}</b><small>{item.reference}</small></div>
                <div className="transaction-amount"><b>${item.amount.toLocaleString()}</b><small>Principal</small></div>
                <div className="transaction-date"><b>{date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</b><small>{date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</small></div>
                <span className={`status-badge ${item.status}`}>{item.status}</span>
              </article>
            );
          })}
        </div>
      </section>
    </InvestorShell>
  );
}
