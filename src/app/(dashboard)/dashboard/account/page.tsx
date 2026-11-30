import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Account() {
  const user = (await getServerSession(authOptions))?.user as any;
  const sub = await prisma.subscription.findFirst({ where: { userId: user.id, status: "ACTIVE", endDate: { gt: new Date() } }, orderBy: { endDate: "desc" } });
  const pending = await prisma.paymentRequest.findFirst({ where: { userId: user.id, status: "PENDING" } });
  return (
    <div className="card max-w-md space-y-2">
      <h1 className="text-xl font-extrabold">{user.name}</h1>
      <p className="text-[#14213D]/70">{user.email}</p>
      <p className="font-semibold">
        {sub ? `Subscribed until ${sub.endDate.toLocaleDateString("en-GB")}` : pending ? "Payment received. Waiting for approval." : "No active subscription"}
      </p>
      {!pending && <Link href="/subscribe" className="btn btn-sun">{sub ? "Renew" : "Subscribe"}</Link>}
    </div>
  );
}
