import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Returns the student's chats: one entry per chat (not per message).
export async function GET() {
  const userId = ((await getServerSession(authOptions))?.user as any)?.id;
  if (!userId) return NextResponse.json([], { status: 401 });
  const rows = await prisma.aiQuery.findMany({
    where: { userId }, orderBy: { createdAt: "desc" }, take: 200,
    select: { id: true, chatId: true, questionText: true, answerText: true },
  });
  const chats = new Map<string, { chatId: string; title: string; items: { q: string; a: string }[] }>();
  for (const r of [...rows].reverse()) {
    const key = r.chatId ?? r.id;
    const c = chats.get(key) ?? { chatId: key, title: r.questionText, items: [] };
    c.items.push({ q: r.questionText, a: r.answerText });
    chats.set(key, c);
  }
  return NextResponse.json([...chats.values()].reverse());
}
