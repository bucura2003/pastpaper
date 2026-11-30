"use client";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")), password = String(f.get("password"));
    if (mode === "signup") {
      const r = await fetch("/api/register", { method: "POST", body: JSON.stringify({ name: f.get("name"), email, password }) });
      if (!r.ok) { setErr((await r.json()).error); setBusy(false); return; }
    }
    const res = await signIn("credentials", { email, password, redirect: false });
    if (res?.error) { setErr("Wrong email or password."); setBusy(false); return; }
    router.push("/dashboard");
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-extrabold">{mode === "login" ? "Log in" : "Create your account"}</h1>
        {mode === "signup" && <input name="name" required placeholder="Full name" className="input" />}
        <input name="email" type="email" required placeholder="Email" className="input" />
        <input name="password" type="password" required minLength={6} placeholder="Password (6+ characters)" className="input" />
        {err && <p role="alert" className="text-sm font-medium text-red-600">{err}</p>}
        <button disabled={busy} className="btn btn-primary w-full">{busy ? "Please wait…" : mode === "login" ? "Log in" : "Sign up"}</button>
        <p className="text-sm">
          {mode === "login" ? <>New here? <Link className="underline" href="/signup">Create an account</Link></> : <>Have an account? <Link className="underline" href="/login">Log in</Link></>}
        </p>
      </form>
    </main>
  );
}
