import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase";
import Link from "next/link";
import AdminButtons from "@/components/AdminButtons";

export const dynamic = "force-dynamic";

export default async function Admin() {
  const pending = await prisma.paymentRequest.findMany({ where: { status: "PENDING" }, include: { user: true }, orderBy: { createdAt: "asc" } });
  const items = await Promise.all(
    pending.map(async (p) => {
      const { data } = await supabaseAdmin().storage.from("payment-screenshots").createSignedUrl(p.screenshotUrl, 3600);
      return { ...p, url: data?.signedUrl };
    })
  );
  return (
    <div>
      <Link href="/admin/content" className="btn btn-sun mb-4">Manage papers &amp; lessons</Link>
      <h1 className="text-2xl font-extrabold">Pending payments ({items.length})</h1>
      {items.length === 0 && <p className="mt-6 text-[#14213D]/70">Nothing to approve.</p>}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {items.map((p) => (
          <div key={p.id} className="card space-y-3">
            <p className="font-bold">{p.user.name} <span className="font-normal text-[#14213D]/70">· {p.user.email}</span></p>
            <p className="text-sm">{p.amount.toLocaleString()} RWF · {p.createdAt.toLocaleString("en-GB")}</p>
            {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer"><img src={p.url} alt="Payment screenshot" className="max-h-80 rounded-lg border" /></a>}
            <AdminButtons id={p.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
