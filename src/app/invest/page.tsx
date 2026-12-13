"use client";

import { useState } from "react";
import InvestorShell from "../components/InvestorShell";

const plans = [
  { id: "starter", name: "Starter", term: "30 days", minimum: 500, returnRate: "4.8%", risk: "Low", accent: "var(--teal)" },
  { id: "growth", name: "Growth", term: "90 days", minimum: 2500, returnRate: "12.5%", risk: "Moderate", accent: "var(--navy)" },
  { id: "premium", name: "Premium", term: "180 days", minimum: 10000, returnRate: "21.2%", risk: "Balanced", accent: "var(--gold)" },
];

const wallets = {
  BTC: { network: "Bitcoin", address: "bc1qdemo7x9k2m4n6p8r3t5v7w9y2z4a6b8c0d2e4f" },
  ETH: { network: "Ethereum ERC-20", address: "0xDEMOa1B2c3D4e5F6a7B8c9D0e1F2a3B4c5D6e7F8" },
  USDT: { network: "Ethereum ERC-20", address: "0xDEMOd8C7b6A5f4E3d2C1b0A9f8E7d6C5b4A3f2E1d0" },
  XRP: { network: "XRP Ledger", address: "rDemoXRP1234567890AbCdEfGhIjKlMnOpQrSt" },
};

export default function InvestPage() {
  const [selectedPlan, setSelectedPlan] = useState(plans[0]);
  const [amount, setAmount] = useState("500");
  const [reference, setReference] = useState("");
  const [asset, setAsset] = useState("BTC");
  const [copyStatus, setCopyStatus] = useState("");
  const [message, setMessage] = useState("");

  function choosePlan(plan: typeof plans[number]) { setSelectedPlan(plan); setAmount(String(plan.minimum)); }

  async function copyWallet() {
    try { await navigator.clipboard.writeText(wallets[asset as keyof typeof wallets].address); setCopyStatus(`${asset} address copied`); }
    catch { setCopyStatus("Select the address and copy it manually"); }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value < selectedPlan.minimum) { setMessage(`Minimum deposit is $${selectedPlan.minimum.toLocaleString()}.`); return; }
    const session = JSON.parse(localStorage.getItem("bise-session-v1") || "null") as { name: string; email: string } | null;
    if (!session) return;
    const deposit = { id: crypto.randomUUID(), userEmail: session.email, userName: session.name, planId: selectedPlan.id, amount: value, reference: reference.trim() || "Not provided", status: "pending", createdAt: new Date().toISOString() };
    const all = JSON.parse(localStorage.getItem("bise-deposits-v1") || "[]");
    localStorage.setItem("bise-deposits-v1", JSON.stringify([deposit, ...all]));
    setReference("");
    setMessage("Deposit submitted. It will be active after admin approval.");
  }

  return (
    <InvestorShell title="Invest">
      <section className="investment-workspace">
        <div className="section-heading investment-heading"><div><p className="eyebrow">Choose a plan</p><h2>Investment plans</h2></div></div>
        <div className="plan-grid">{plans.map((plan) => <button key={plan.id} type="button" className={selectedPlan.id === plan.id ? "plan-card selected" : "plan-card"} onClick={() => choosePlan(plan)}><span className="plan-accent" style={{ background: plan.accent }}/><b>{plan.name}</b><strong>{plan.returnRate}</strong><span>expected return</span><small>{plan.term} · {plan.risk} risk · ${plan.minimum.toLocaleString()} minimum</small></button>)}</div>
        <form className="deposit-card invest-deposit-card" onSubmit={submit}>
          <p className="eyebrow">Deposit request</p><h2>Invest in {selectedPlan.name}</h2>
          <div className="wallet-asset-picker" role="group" aria-label="Cryptocurrency">{Object.keys(wallets).map((item) => <button key={item} type="button" className={asset === item ? "selected" : ""} onClick={() => { setAsset(item); setCopyStatus(""); }}>{item}</button>)}</div>
          <div className="wallet-address"><div><span>{wallets[asset as keyof typeof wallets].network} wallet</span><button type="button" onClick={copyWallet}>Copy</button></div><code>{wallets[asset as keyof typeof wallets].address}</code>{copyStatus && <small role="status">{copyStatus}</small>}</div>
          <p className="demo-wallet-warning">Demo address only. Do not send real cryptocurrency.</p>
          <label><span>Amount</span><input type="number" min={selectedPlan.minimum} value={amount} onChange={(event) => setAmount(event.target.value)}/></label>
          <label><span>Payment reference</span><input value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Transfer or transaction ID"/></label>
          <button className="login-button" type="submit">Submit deposit</button>{message && <p className="deposit-message">{message}</p>}
        </form>
      </section>
    </InvestorShell>
  );
}
