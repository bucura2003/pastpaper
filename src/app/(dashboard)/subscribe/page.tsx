"use client";
import { useState } from "react";
import CopyButton from "@/components/CopyButton";

const momo = process.env.NEXT_PUBLIC_MTN_MOMO_NUMBER!;
const code = process.env.NEXT_PUBLIC_MOMOPAY_NUMBER!;
const airtel = process.env.NEXT_PUBLIC_AIRTEL_NUMBER; // optional: leave unset to hide Airtel
const name = process.env.NEXT_PUBLIC_PAYMENT_NAME!;

export default function Subscribe() {
  const [method, setMethod] = useState<"MTN_MOMO" | "AIRTEL_MONEY">("MTN_MOMO");
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!file) return;
    setBusy(true);
    const fd = new FormData(); fd.append("screenshot", file); fd.append("method", method);
    const r = await fetch("/api/payments", { method: "POST", body: fd });
    const j = await r.json();
    setMsg(r.ok ? { ok: true, text: "Sent. We will activate your past-paper access soon after checking the payment." } : { ok: false, text: j.error });
    setBusy(false);
  }

  const rows = method === "MTN_MOMO" ? [["MoMo number", momo], ["MoMoPay code", code]] : [["Airtel Money number", airtel!]];

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-extrabold">Unlock all past papers · 2,000 RWF / month</h1>
      {airtel && (
        <div className="flex gap-2">
          {([["MTN_MOMO", "MTN MoMo"], ["AIRTEL_MONEY", "Airtel Money"]] as const).map(([v, l]) => (
            <button key={v} onClick={() => setMethod(v)} className={`btn ${method === v ? "btn-primary" : "btn-ghost"}`}>{l}</button>
          ))}
        </div>
      )}
      <div className="card space-y-3">
        <p className="font-semibold">1. Send 2,000 RWF</p>
        {rows.map(([l, v]) => (
          <div key={l} className="flex items-center justify-between rounded-lg bg-[#F7F8FA] p-3">
            <div><p className="text-xs text-[#14213D]/60">{l}</p><p className="text-lg font-bold">{v}</p></div>
            <CopyButton text={v} />
          </div>
        ))}
        <p className="text-sm">Name on the account: <b>{name}</b></p>
      </div>
      <div className="card space-y-3">
        <p className="font-semibold">2. Upload the payment screenshot</p>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="input" />
        <button disabled={!file || busy} onClick={submit} className="btn btn-primary w-full">{busy ? "Sending…" : "Send payment proof"}</button>
        {msg && <p role="status" className={`text-sm font-medium ${msg.ok ? "text-[#1B7F4B]" : "text-red-600"}`}>{msg.text}</p>}
      </div>
    </div>
  );
}
