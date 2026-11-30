import Link from "next/link";
import { getServerSession } from "next-auth";
import { Download, Lock } from "lucide-react";
import { authOptions, hasActiveSub } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
const LEVEL = { PRIMARY: "Primary 6", OLEVEL: "O-Level", ALEVEL: "A-Level" } as const;

export default async function Papers(props: { searchParams: Promise<{ level?: string }> | { level?: string } }) {
  const searchParams = await props.searchParams;
  const user = (await getServerSession(authOptions))?.user as any;
  const subscribed = user?.role === "ADMIN" || (user?.id && (await hasActiveSub(user.id)));
  const level = ["PRIMARY", "OLEVEL", "ALEVEL"].includes(searchParams.level ?? "") ? (searchParams.level as keyof typeof LEVEL) : undefined;
  const papers = await prisma.pastPaper.findMany({ where: { level }, orderBy: [{ year: "desc" }, { title: "asc" }] });

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Past papers</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {[["", "All"], ["PRIMARY", "P6"], ["OLEVEL", "S3"], ["ALEVEL", "S6"]].map(([v, l]) => (
          <Link key={l} href={v ? `/dashboard?level=${v}` : "/dashboard"} className={`btn ${(level ?? "") === v ? "btn-primary" : "btn-ghost"}`}>{l}</Link>
        ))}
      </div>
      {papers.length === 0 && <p className="mt-8 text-[#14213D]/70">No papers here yet. Check back soon.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {papers.map((p) => {
          const open = p.isFree || subscribed;
          return (
            <div key={p.id} className="card flex flex-col">
              <span className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-bold ${p.isFree ? "bg-green-100 text-[#1B7F4B]" : "bg-orange-100 text-orange-700"}`}>
                {p.isFree ? "Free" : "Locked"}
              </span>
              <p className="mt-2 font-bold">{p.title}</p>
              <p className="text-sm text-[#14213D]/70">{LEVEL[p.level]} · {p.subject} · {p.year}</p>
              {open ? (
                <a href={p.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4"><Download size={16} className="mr-2" />Download PDF</a>
              ) : (
                <Link href="/subscribe" className="btn btn-sun mt-4"><Lock size={16} className="mr-2" />Subscribe to unlock</Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
