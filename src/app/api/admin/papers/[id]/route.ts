import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(_: Request, ctx: { params: Promise<{ id: string }> }) {
  if (((await getServerSession(authOptions))?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await ctx.params;
  await prisma.pastPaper.delete({ where: { id } }).catch(() => {});
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (((await getServerSession(authOptions))?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await ctx.params;
  const { isFree } = await req.json();
  await prisma.pastPaper.update({ where: { id }, data: { isFree: !!isFree } });
  return NextResponse.json({ ok: true });
}
