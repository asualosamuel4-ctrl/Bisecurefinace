"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Bell, ChevronDown, CircleHelp, LayoutDashboard, LineChart, Search, Settings, WalletCards } from "lucide-react";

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

const navItems = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Portfolio", href: "/portfolio", icon: LineChart },
  { label: "Invest", href: "/invest", icon: ArrowUpRight },
  { label: "Transactions", href: "/transactions", icon: WalletCards },
];

export default function InvestorShell({ title, eyebrow = "Good morning", children }: { title: string; eyebrow?: string; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<{ name: string; email: string } | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("bise-session-v1");
    if (!saved) {
      router.replace("/login");
      return;
    }

    const activeSession = JSON.parse(saved);
    setSession(activeSession);

    const refreshNotifications = () => {
      setNotifications(JSON.parse(localStorage.getItem("bise-notifications-v1") || "[]"));
    };

    refreshNotifications();
    const interval = window.setInterval(refreshNotifications, 1000);
    window.addEventListener("storage", refreshNotifications);
    window.addEventListener("focus", refreshNotifications);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("storage", refreshNotifications);
      window.removeEventListener("focus", refreshNotifications);
    };
  }, [router]);

  if (!session) return null;

  const initials = session.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const userNotifications = notifications.filter((item) => item.userEmail === session.email);

  function toggleNotifications() {
    setNotificationsOpen((open) => !open);
    if (!notificationsOpen) {
      const all = JSON.parse(localStorage.getItem("bise-notifications-v1") || "[]") as Notification[];
      const updated = all.map((item) => item.userEmail === session?.email ? { ...item, read: true } : item);
      localStorage.setItem("bise-notifications-v1", JSON.stringify(updated));
      setNotifications(updated);
    }
  }

  function signOut() {
    localStorage.removeItem("bise-session-v1");
    router.replace("/login");
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/"><span className="brand-mark">BF</span><span>Bisecurefinance</span></Link>
        <nav className="nav" aria-label="Primary navigation">
          {navItems.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} className={pathname === href ? "nav-item active" : "nav-item"}>
              <Icon size={18} /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="nav-bottom">
          <button className="nav-item" type="button"><CircleHelp size={18} /><span>Support</span></button>
          <Link className="nav-item" href="/account"><Settings size={18} /><span>Account</span></Link>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div>
          <div className="top-actions">
            <label className="search"><Search size={17} /><input aria-label="Search" placeholder="Search" /></label>
            <div className="notification-control">
              <button className="icon-button" aria-label="Notifications" onClick={toggleNotifications} type="button">
                <Bell size={19} />
                {userNotifications.some((item) => !item.read) && <span className="notification-dot" />}
              </button>
              {notificationsOpen && (
                <div className="notification-popover">
                  <div className="notification-heading"><b>Messages</b><span>{userNotifications.length}</span></div>
                  <div className="notification-list">
                    {userNotifications.length === 0 && <p>No investment messages yet.</p>}
                    {userNotifications.map((item) => (
                      <article className={`notification-item ${item.type}`} key={item.id}><span className="notification-state" /><div><b>{item.title}</b><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString()}</small></div></article>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button className="profile" onClick={signOut} title="Sign out" type="button"><span className="avatar">{initials}</span><span className="profile-copy"><b>{session.name}</b><small>Personal account</small></span><ChevronDown size={15} /></button>
          </div>
        </header>
        <div className="content">{children}</div>
      </section>
    </main>
  );
}
