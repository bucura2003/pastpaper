import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DAILY_LIMIT = 20;
const MODEL = process.env.CF_AI_MODEL || "@cf/meta/llama-3.2-11b-vision-instruct";
const SYSTEM =
  "You are PastPaper AI, a patient tutor for students in Rwanda (Primary 6, O-Level and A-Level, NESA/REB curriculum). " +
  "Always answer in English, unless the student writes in French, then answer in French. " +
  "Explain step by step in simple words, show your working, and finish with a clear final answer. Keep answers under 300 words.";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as any;
  if (!user?.id) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  const start = new Date(); start.setHours(0, 0, 0, 0);
  const used = await prisma.aiQuery.count({ where: { userId: user.id, createdAt: { gte: start } } });
  if (used >= DAILY_LIMIT)
    return NextResponse.json({ error: `Daily limit of ${DAILY_LIMIT} questions reached. Come back tomorrow.` }, { status: 429 });

  const { prompt, image, chatId } = await req.json();
  if (!prompt?.trim() && !image) return NextResponse.json({ error: "Type a question or add a photo." }, { status: 400 });

  const text = prompt?.trim() || "Solve the question in this image step by step.";
  const userContent = image
    ? [{ type: "text", text }, { type: "image_url", image_url: { url: image } }]
    : text;

  // Earlier messages of this chat (text only) so follow-up questions make sense
  const before = chatId
    ? (await prisma.aiQuery.findMany({
        where: { userId: user.id, OR: [{ chatId }, { id: chatId }] },
        orderBy: { createdAt: "desc" }, take: 4, select: { questionText: true, answerText: true },
      })).reverse()
    : [];
  const context = before.flatMap((m) => [{ role: "user", content: m.questionText }, { role: "assistant", content: m.answerText }]);

  try {
    const r = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/ai/v1/chat/completions`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.CF_API_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 1000,
          temperature: 0.4,
          frequency_penalty: 0.6,
          messages: [{ role: "system", content: SYSTEM }, ...context, { role: "user", content: userContent }],
        }),
      }
    );
    const j = await r.json();
    if (!r.ok) {
      console.error("Cloudflare AI error:", JSON.stringify(j));
      if (JSON.stringify(j).toLowerCase().includes("agree"))
        return NextResponse.json({ error: "Admin: send the single message 'agree' once to the model (see README) to accept its license." }, { status: 502 });
      return NextResponse.json({ error: "The AI could not answer right now. Try again." }, { status: 502 });
    }
    const answer: string = j.choices?.[0]?.message?.content ?? "";
    if (!answer) return NextResponse.json({ error: "The AI sent an empty answer. Try again." }, { status: 502 });
    await prisma.aiQuery.create({ data: { userId: user.id, chatId: chatId ?? null, questionText: prompt?.trim() || "(photo)", answerText: answer } });
    return NextResponse.json({ answer, remaining: DAILY_LIMIT - used - 1 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "The AI could not answer right now. Try again." }, { status: 502 });
  }
}
