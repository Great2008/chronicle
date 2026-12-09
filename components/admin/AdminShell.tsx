"use client";
import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { sb } from "@/lib/supabase-browser";

export type Role = "chief_editor" | "editor" | "contributor";
export type Staff = { userId: string; role: Role; name: string; isEditor: boolean };

const StaffContext = createContext<Staff | null>(null);
export function useStaff(): Staff {
  const s = useContext(StaffContext);
  if (!s) throw new Error("useStaff used outside AdminShell");
  return s;
}

const NAV = [
  { label: "Dashboard", href: "/admin", editorOnly: false },
  { label: "Articles", href: "/admin/articles", editorOnly: false },
  { label: "Departments", href: "/admin/departments", editorOnly: true },
  { label: "Authors", href: "/admin/authors", editorOnly: true },
  { label: "Editions", href: "/admin/editions", editorOnly: true },
  { label: "Gallery", href: "/admin/gallery", editorOnly: true },
  { label: "Pages", href: "/admin/pages", editorOnly: true },
];

function Centered({ children }: { children: ReactNode }) {
  return <div className="min-h-screen grid place-items-center bg-ivory p-6">{children}</div>;
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const { error } = await sb().auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError("Email or password is incorrect.");
    setBusy(false);
  }

  return (
    <Centered>
      <form onSubmit={submit} className="w-full max-w-sm bg-white border border-forest/15 p-6 space-y-4">
        <div className="text-center">
          <img src="/crest.png" alt="" width={48} height={48} className="mx-auto" />
          <h1 className="mt-2 font-serif text-3xl font-semibold text-forest">The Chronicle</h1>
          <p className="text-sm text-charcoal/60">Sign in with your CCG World account</p>
        </div>
        <label className="block text-sm">Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full border border-forest/25 px-3 py-2" />
        </label>
        <label className="block text-sm">Password
          <input type="password" required autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full border border-forest/25 px-3 py-2" />
        </label>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full bg-forest text-ivory py-2.5 font-semibold disabled:opacity-60">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </Centered>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [staff, setStaff] = useState<Staff | null | undefined>(undefined);
  const path = usePathname();

  useEffect(() => {
    const client = sb();
    client.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = client.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setStaff(session === null ? null : undefined); return; }
    setStaff(undefined);
    sb().from("chronicle_staff").select("role,display_name").eq("user_id", session.user.id).maybeSingle()
      .then(({ data }) => {
        const row = data as { role: Role; display_name: string | null } | null;
        setStaff(row ? {
          userId: session.user.id, role: row.role, isEditor: row.role !== "contributor",
          name: row.display_name ?? session.user.email ?? "",
        } : null);
      });
  }, [session]);

  if (session === undefined) return <Centered><p>Loading…</p></Centered>;
  if (!session) return <LoginForm />;
  if (staff === undefined) return <Centered><p>Loading…</p></Centered>;
  if (!staff) {
    return (
      <Centered>
        <div className="max-w-sm text-center space-y-4">
          <p className="font-serif text-2xl text-forest">This account doesn’t have Chronicle access.</p>
          <p className="text-sm text-charcoal/70">Ask the chief editor to add you to the Chronicle staff list.</p>
          <button onClick={() => sb().auth.signOut()} className="border border-forest px-4 py-2">Sign out</button>
        </div>
      </Centered>
    );
  }

  return (
    <StaffContext.Provider value={staff}>
      <div className="min-h-screen bg-ivory">
        <header className="bg-forest text-ivory">
          <div className="wrap flex items-center justify-between py-3">
            <Link href="/admin" className="font-serif text-xl font-semibold">The Chronicle admin</Link>
            <div className="flex items-center gap-3 text-sm">
              <Link href="/" className="text-gold-soft">View site</Link>
              <button onClick={() => sb().auth.signOut()} className="text-ivory/80">Sign out</button>
            </div>
          </div>
          <nav className="wrap flex gap-5 overflow-x-auto pb-2 text-sm">
            {NAV.filter((n) => staff.isEditor || !n.editorOnly).map((n) => {
              const active = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href}
                  className={`whitespace-nowrap pb-1 border-b-2 ${active ? "border-gold text-ivory" : "border-transparent text-ivory/70"}`}>
                  {n.label}
                </Link>
              );
            })}
          </nav>
        </header>
        <div className="wrap py-6">{children}</div>
      </div>
    </StaffContext.Provider>
  );
}
