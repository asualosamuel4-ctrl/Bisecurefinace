"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import InvestorShell from "../components/InvestorShell";

export default function AccountPage() {
  const router = useRouter();
  const [session, setSession] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    setSession(JSON.parse(localStorage.getItem("bise-session-v1") || "null"));
  }, []);

  function signOut() {
    localStorage.removeItem("bise-session-v1");
    router.replace("/login");
  }

  return (
    <InvestorShell title="Account">
      <section className="account-card"><p className="eyebrow">Personal account</p><h2>{session?.name || "Investor"}</h2><p>{session?.email}</p><button className="reject-button account-signout" type="button" onClick={signOut}>Sign out</button></section>
    </InvestorShell>
  );
}
