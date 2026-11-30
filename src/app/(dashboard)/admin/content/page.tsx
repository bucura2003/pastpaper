import { prisma } from "@/lib/prisma";
import ContentManager from "@/components/ContentManager";

export const dynamic = "force-dynamic";

export default async function Content() {
  const papers = await prisma.pastPaper.findMany({ orderBy: [{ year: "desc" }, { title: "asc" }], select: { id: true, title: true, level: true, subject: true, year: true, isFree: true } });
  return <ContentManager papers={papers} />;
}
