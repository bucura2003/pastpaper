"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminButtons({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function act(action: "approve" | "reject") {
    setBusy(true);
    await fetch(`/api/admin/payments/${id}`, { method: "PATCH", body: JSON.stringify({ action }) });
    router.refresh();
  }
  return (
    <div className="flex gap-2">
      <button disabled={busy} onClick={() => act("approve")} className="btn btn-primary">Approve 30 days</button>
      <button disabled={busy} onClick={() => act("reject")} className="btn btn-ghost">Reject</button>
    </div>
  );
}
