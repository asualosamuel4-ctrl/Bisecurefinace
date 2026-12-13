"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  status?: "active" | "suspended";
};

async function hashPassword(password: string) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const users = JSON.parse(localStorage.getItem("bise-users-v1") || "[]") as StoredUser[];
    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await hashPassword(password);
    const user = users.find((item) => item.email === normalizedEmail && item.passwordHash === passwordHash);

    if (!user) {
      setError("Email or password is incorrect.");
      return;
    }
    if (user.status === "suspended") {
      setError("This account is banned. Contact support.");
      return;
    }

    localStorage.setItem("bise-session-v1", JSON.stringify({ id: user.id, name: user.name, email: user.email }));
    router.push("/");
  }

  return (
    <main className="admin-auth">
      <a className="admin-brand" href="/"><span className="brand-mark">BF</span><span>Bisecurefinance</span></a>
      <section className="login-panel" aria-labelledby="login-title">
        <p className="eyebrow">Member account</p>
        <h1 id="login-title">Welcome back</h1>
        <p className="login-copy">Sign in to view your personal investment workspace.</p>
        <form onSubmit={submit}>
          <label><span>Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="alex@example.com" required /></label>
          <label><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter password" required /></label>
          <button className="login-button" type="submit">Sign in</button>
        </form>
        {error && <p className="login-message" role="alert">{error}</p>}
        <p className="auth-switch">New to Bisecurefinance? <a href="/register">Create an account</a></p>
      </section>
    </main>
  );
}
