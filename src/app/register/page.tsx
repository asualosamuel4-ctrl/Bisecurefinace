"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
};

async function hashPassword(password: string) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem("bise-users-v1") || "[]") as StoredUser[];

    if (users.some((user) => user.email === normalizedEmail)) {
      setError("An account with this email already exists.");
      return;
    }

    const user: StoredUser = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
    };

    localStorage.setItem("bise-users-v1", JSON.stringify([...users, user]));
    localStorage.setItem("bise-session-v1", JSON.stringify({ id: user.id, name: user.name, email: user.email }));
    router.push("/");
  }

  return (
    <main className="admin-auth">
      <a className="admin-brand" href="/"><span className="brand-mark">BF</span><span>Bisecurefinance</span></a>
      <section className="login-panel" aria-labelledby="register-title">
        <p className="eyebrow">New account</p>
        <h1 id="register-title">Create your account</h1>
        <p className="login-copy">Register to access your personal investment workspace.</p>
        <form onSubmit={submit}>
          <label><span>Full name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex Morgan" required /></label>
          <label><span>Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="alex@example.com" required /></label>
          <label><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" required /></label>
          <button className="login-button" type="submit">Create account</button>
        </form>
        {error && <p className="login-message" role="alert">{error}</p>}
        <p className="auth-switch">Already registered? <a href="/login">Sign in</a></p>
      </section>
    </main>
  );
}
