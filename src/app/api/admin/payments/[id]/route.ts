import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { action } = await req.json();
  const pay = await prisma.paymentRequest.findUnique({ where: { id } });
  if (!pay || pay.status !== "PENDING") return NextResponse.json({ error: "Not pending." }, { status: 400 });

  if (action === "reject") {
    await prisma.paymentRequest.update({ where: { id: pay.id }, data: { status: "REJECTED" } });
    return NextResponse.json({ ok: true });
  }
  // Approve: 30 days, stacked on top of any remaining active time
  const current = await prisma.subscription.findFirst({
    where: { userId: pay.userId, status: "ACTIVE", endDate: { gt: new Date() } },
    orderBy: { endDate: "desc" },
  });
  const startFrom = current?.endDate ?? new Date();
  const endDate = new Date(startFrom.getTime() + 30 * 24 * 60 * 60 * 1000);
  await prisma.$transaction([
    prisma.paymentRequest.update({ where: { id: pay.id }, data: { status: "APPROVED" } }),
    prisma.subscription.create({ data: { userId: pay.userId, status: "ACTIVE", startDate: new Date(), endDate } }),
  ]);
  return NextResponse.json({ ok: true });
}
