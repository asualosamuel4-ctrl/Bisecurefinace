"use client";

import { useState } from "react";
import Link from "next/link";

type Deposit = {
  id: string;
  userEmail: string;
  userName: string;
  planId: string;
  amount: number;
  reference: string;
  status: "pending" | "accepted" | "rejected" | "refunded";
  createdAt: string;
};

type Notification = {
  id: string;
  userEmail: string;
  type: "accepted" | "rejected" | "refunded";
  title: string;
  message: string;
  amount: number;
  createdAt: string;
  read: boolean;
};

type Investment = {
  id: string;
  userEmail: string;
  planId: string;
  planName: string;
  amount: number;
  returnRate: string;
  term: string;
  startedAt: string;
  status: "Active";
};

const planDetails: Record<string, { name: string; returnRate: string; term: string }> = {
  starter: { name: "Starter", returnRate: "4.8%", term: "30 days" },
  growth: { name: "Growth", returnRate: "12.5%", term: "90 days" },
  premium: { name: "Premium", returnRate: "21.2%", term: "180 days" },
};

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(() => typeof window !== "undefined" && sessionStorage.getItem("bise-admin-session-v1") === "authenticated");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [balanceEmail, setBalanceEmail] = useState("");
  const [balanceAmount, setBalanceAmount] = useState("0");
  const [balanceMessage, setBalanceMessage] = useState("");
  const [deposits, setDeposits] = useState<Deposit[]>(() => {
    if (typeof window === "undefined") return [];
    return JSON.parse(localStorage.getItem("bise-deposits-v1") || "[]");
  });

  function seedDemoData() {
    if (!localStorage.getItem("bise-deposits-v1")) {
      localStorage.setItem("bise-deposits-v1", JSON.stringify([
        { id: crypto.randomUUID(), userEmail: "maya.chen@example.com", userName: "Maya Chen", planId: "growth", amount: 5000, reference: "USDT-DEMO-1048", status: "pending", createdAt: new Date().toISOString() },
        { id: crypto.randomUUID(), userEmail: "daniel.owens@example.com", userName: "Daniel Owens", planId: "premium", amount: 15000, reference: "BTC-DEMO-2081", status: "accepted", createdAt: new Date().toISOString() },
        { id: crypto.randomUUID(), userEmail: "sara.miller@example.com", userName: "Sara Miller", planId: "starter", amount: 1200, reference: "ETH-DEMO-5523", status: "rejected", createdAt: new Date().toISOString() }
      ]));
      setDeposits(JSON.parse(localStorage.getItem("bise-deposits-v1") || "[]"));
    }

    if (!localStorage.getItem("bise-investments-v1")) {
      localStorage.setItem("bise-investments-v1", JSON.stringify([
        { id: crypto.randomUUID(), userEmail: "daniel.owens@example.com", planId: "premium", planName: "Premium", amount: 15000, returnRate: "21.2%", term: "180 days", startedAt: new Date().toISOString(), status: "Active" }
      ]));
    }
  }

  function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim().toLowerCase() === "admin@bise.com" && password === "admin123") {
      seedDemoData();
      sessionStorage.setItem("bise-admin-session-v1", "authenticated");
      setAuthenticated(true);
      setMessage("");
    } else {
      setMessage("Invalid demo administrator credentials.");
    }
  }

  function updateDeposit(id: string, status: "accepted" | "rejected" | "refunded") {
    const all = JSON.parse(localStorage.getItem("bise-deposits-v1") || "[]") as Deposit[];
    const target = all.find((deposit) => deposit.id === id);
    if (!target) return;

    if (target.status === status) return;
    if (status === "accepted" && target.status === "accepted") return;
    if (status === "accepted" && target.status === "refunded") return;

    const updated = all.map((deposit) => deposit.id === id ? { ...deposit, status } : deposit);
    localStorage.setItem("bise-deposits-v1", JSON.stringify(updated));
    setDeposits(updated);

    const plan = planDetails[target.planId] || planDetails.starter;
    const notification: Notification = {
      id: crypto.randomUUID(),
      userEmail: target.userEmail,
      type: status,
      title: status === "accepted" ? "Investment accepted" : status === "rejected" ? "Deposit rejected" : "Investment refunded",
      message: status === "accepted"
        ? `Your $${target.amount.toLocaleString()} deposit for the ${plan.name} plan is now active.`
        : status === "rejected"
          ? `Your $${target.amount.toLocaleString()} deposit for the ${plan.name} plan was rejected.`
          : `$${target.amount.toLocaleString()} from the ${plan.name} plan has been refunded.`,
      amount: target.amount,
      createdAt: new Date().toISOString(),
      read: false,
    };
    const notifications = JSON.parse(localStorage.getItem("bise-notifications-v1") || "[]") as Notification[];
    localStorage.setItem("bise-notifications-v1", JSON.stringify([notification, ...notifications]));

    if (status === "accepted") {
      const balances = JSON.parse(localStorage.getItem("bise-balances-v1") || "{}") as Record<string, number>;
      balances[target.userEmail] = (balances[target.userEmail] || 0) + target.amount;
      localStorage.setItem("bise-balances-v1", JSON.stringify(balances));
      const plan = planDetails[target.planId] || planDetails.starter;
      const investment: Investment = {
        id: crypto.randomUUID(),
        userEmail: target.userEmail,
        planId: target.planId,
        planName: plan.name,
        amount: target.amount,
        returnRate: plan.returnRate,
        term: plan.term,
        startedAt: new Date().toISOString(),
        status: "Active",
      };
      const investments = JSON.parse(localStorage.getItem("bise-investments-v1") || "[]") as Investment[];
      localStorage.setItem("bise-investments-v1", JSON.stringify([investment, ...investments]));
    }

    if (status === "refunded") {
      if (target.status === "accepted") {
        const balances = JSON.parse(localStorage.getItem("bise-balances-v1") || "{}") as Record<string, number>;
        balances[target.userEmail] = Math.max(0, (balances[target.userEmail] || 0) - target.amount);
        localStorage.setItem("bise-balances-v1", JSON.stringify(balances));
      }
      const investments = JSON.parse(localStorage.getItem("bise-investments-v1") || "[]") as Investment[];
      const remaining = investments.filter((investment) => !(investment.userEmail === target.userEmail && investment.planId === target.planId && investment.amount === target.amount));
      localStorage.setItem("bise-investments-v1", JSON.stringify(remaining));
    }
  }

  function setInvestorBalance(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = balanceEmail.trim().toLowerCase();
    const amount = Number(balanceAmount);
    if (!email || !Number.isFinite(amount) || amount < 0) {
      setBalanceMessage("Enter a valid investor email and balance.");
      return;
    }
    const balances = JSON.parse(localStorage.getItem("bise-balances-v1") || "{}") as Record<string, number>;
    balances[email] = amount;
    localStorage.setItem("bise-balances-v1", JSON.stringify(balances));
    setBalanceMessage(`Balance updated to $${amount.toLocaleString()} for ${email}.`);
  }

  if (!authenticated) {
    return (
      <main className="admin-auth">
        <Link className="admin-brand" href="/"><span className="brand-mark">BF</span><span>Bisecurefinance</span></Link>
        <section className="login-panel" aria-labelledby="login-title">
          <div className="lock-mark" aria-hidden="true"><span /></div>
          <p className="eyebrow">Restricted area</p>
          <h1 id="login-title">Admin sign in</h1>
          <p className="login-copy">Demo credentials: admin@bise.com / admin123</p>
          <form onSubmit={signIn}>
            <label><span>Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            <button className="login-button" type="submit">Sign in securely</button>
          </form>
          {message && <p className="login-message" role="alert">{message}</p>}
        </section>
      </main>
    );
  }

  const pending = deposits.filter((deposit) => deposit.status === "pending");

  return (
    <main className="admin-dashboard">
      <header className="admin-header"><Link className="admin-brand-inline" href="/"><span className="brand-mark">BF</span><span>Bisecurefinance</span></Link><button onClick={() => { sessionStorage.removeItem("bise-admin-session-v1"); setAuthenticated(false); }}>Lock admin</button></header>
      <div className="admin-content">
        <div className="admin-heading"><div><p className="eyebrow">Administration</p><h1>Deposit approvals</h1></div><span className="pending-count">{pending.length} pending</span></div>
        <form className="admin-balance-editor" onSubmit={setInvestorBalance}><div><p className="eyebrow">Investor balance</p><h2>Set dashboard balance</h2></div><input type="email" value={balanceEmail} onChange={(event) => setBalanceEmail(event.target.value)} placeholder="Investor email" required/><input type="number" min="0" step="0.01" value={balanceAmount} onChange={(event) => setBalanceAmount(event.target.value)} required/><button className="accept-button" type="submit">Update balance</button>{balanceMessage && <small>{balanceMessage}</small>}</form>
        <section className="deposit-table">
          {deposits.length === 0 && <p className="empty-state">No deposit requests.</p>}
          {deposits.map((deposit) => (
            <article className="deposit-row" key={deposit.id}>
              <div><p className="eyebrow">Investor</p><b>{deposit.userName}</b><small>{deposit.userEmail}</small></div>
              <div><p className="eyebrow">Plan</p><b>{planDetails[deposit.planId]?.name || "Investment"}</b></div>
              <div><p className="eyebrow">Amount</p><b>${deposit.amount.toLocaleString()}</b></div>
              <div><p className="eyebrow">Reference</p><b>{deposit.reference}</b></div>
              <div className="approval-actions">
                {deposit.status === "pending" && <><button className="accept-button" onClick={() => updateDeposit(deposit.id, "accepted")}>Accept</button><button className="reject-button" onClick={() => updateDeposit(deposit.id, "rejected")}>Reject</button></>}
                {deposit.status === "accepted" && <><span className="status-badge accepted">Accepted</span><button className="refund-button" onClick={() => updateDeposit(deposit.id, "refunded")}>Refund</button></>}
                {deposit.status === "rejected" && <span className="status-badge rejected">Rejected</span>}
                {deposit.status === "refunded" && <span className="status-badge refunded">Refunded</span>}
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
