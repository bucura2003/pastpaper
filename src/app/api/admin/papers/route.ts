import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  if (((await getServerSession(authOptions))?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const b = await req.json();
  if (!b.title?.trim() || !b.subject?.trim() || !["PRIMARY", "OLEVEL", "ALEVEL"].includes(b.level) || !Number(b.year) || !b.path)
    return NextResponse.json({ error: "Fill in every field and choose a PDF." }, { status: 400 });
  const fileUrl = supabaseAdmin().storage.from("papers").getPublicUrl(b.path).data.publicUrl;
  await prisma.pastPaper.create({ data: { title: b.title.trim(), subject: b.subject.trim(), level: b.level, year: Number(b.year), isFree: !!b.isFree, fileUrl } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
