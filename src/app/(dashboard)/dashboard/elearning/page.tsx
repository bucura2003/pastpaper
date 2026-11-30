import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function embed(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}

export default async function Elearning() {
  const lessons = await prisma.elearningLesson.findMany({ orderBy: { title: "asc" } });
  return (
    <div>
      <h1 className="text-2xl font-extrabold">E-learning</h1>
      {lessons.length === 0 && <p className="mt-6 text-[#14213D]/70">Lessons are coming soon.</p>}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {lessons.map((l) => (
          <article key={l.id} className="card">
            <p className="text-sm text-[#14213D]/70">{l.subject}</p>
            <h2 className="font-bold">{l.title}</h2>
            {l.description && <p className="mt-1 text-sm">{l.description}</p>}
            {l.contentType === "VIDEO" ? (
              <iframe src={embed(l.contentUrl)} title={l.title} className="mt-3 aspect-video w-full rounded-lg" allowFullScreen />
            ) : (
              <p className="mt-3 whitespace-pre-wrap text-sm">{l.contentUrl}</p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
