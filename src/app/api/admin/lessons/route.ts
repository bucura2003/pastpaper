import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  if (((await getServerSession(authOptions))?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const b = await req.json();
  if (!b.title?.trim() || !b.subject?.trim() || !b.contentUrl?.trim() || !["PRIMARY", "OLEVEL", "ALEVEL"].includes(b.level) || !["VIDEO", "TEXT"].includes(b.contentType))
    return NextResponse.json({ error: "Fill in every field." }, { status: 400 });
  await prisma.elearningLesson.create({ data: { title: b.title.trim(), subject: b.subject.trim(), level: b.level, contentType: b.contentType, contentUrl: b.contentUrl.trim(), description: b.description?.trim() ?? "" } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
