"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

type Paper = { id: string; title: string; level: string; subject: string; year: number; isFree: boolean };
const LEVELS = [["PRIMARY", "Primary 6"], ["OLEVEL", "O-Level (S3)"], ["ALEVEL", "A-Level (S6)"]];

export default function ContentManager({ papers }: { papers: Paper[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function addPaper(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), file = f.get("pdf") as File;
    if (!file?.size) return setMsg("Choose a PDF.");
    setBusy(true); setMsg("Uploading…");
    const up = await fetch("/api/admin/papers/upload-url", { method: "POST", body: JSON.stringify({ filename: file.name }) });
    const t = await up.json();
    if (!up.ok) { setBusy(false); return setMsg(t.error); }
    const { error } = await supabaseBrowser().storage.from("papers").uploadToSignedUrl(t.path, t.token, file);
    if (error) { setBusy(false); return setMsg("Upload failed: " + error.message); }
    const r = await fetch("/api/admin/papers", { method: "POST", body: JSON.stringify({ title: f.get("title"), subject: f.get("subject"), level: f.get("level"), year: f.get("year"), isFree: f.get("isFree") === "on", path: t.path }) });
    setBusy(false);
    if (r.ok) { setMsg("Paper added."); form.reset(); router.refresh(); } else setMsg((await r.json()).error);
  }

  async function addLesson(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = Object.fromEntries(new FormData(form));
    const r = await fetch("/api/admin/lessons", { method: "POST", body: JSON.stringify(f) });
    if (r.ok) { setMsg("Lesson added."); form.reset(); } else setMsg((await r.json()).error);
  }

  async function setFree(id: string, isFree: boolean) {
    await fetch(`/api/admin/papers/${id}`, { method: "PATCH", body: JSON.stringify({ isFree }) });
    router.refresh();
  }

  async function del(id: string) {
    if (!confirm("Delete this paper?")) return;
    await fetch(`/api/admin/papers/${id}`, { method: "DELETE" });
    router.refresh();
  }

  const lvl = (name: string) => (
    <select name={name} className="input" required>{LEVELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-extrabold">Papers &amp; lessons</h1>
      {msg && <p role="status" className="rounded-lg bg-[#FCC419]/30 p-3 text-sm font-medium">{msg}</p>}

      <form onSubmit={addPaper} className="card space-y-3">
        <h2 className="font-bold">Add a past paper</h2>
        <input name="title" required placeholder="Title, e.g. S6 Chemistry 2023" className="input" />
        <div className="grid grid-cols-3 gap-2">
          {lvl("level")}
          <input name="subject" required placeholder="Subject" className="input" />
          <input name="year" type="number" required placeholder="Year" className="input" />
        </div>
        <input name="pdf" type="file" accept="application/pdf" required className="input" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isFree" /> Free paper (visible to everyone)</label>
        <button disabled={busy} className="btn btn-primary">{busy ? "Uploading…" : "Upload paper"}</button>
      </form>

      <form onSubmit={addLesson} className="card space-y-3">
        <h2 className="font-bold">Add an e-learning lesson</h2>
        <input name="title" required placeholder="Lesson title" className="input" />
        <div className="grid grid-cols-3 gap-2">
          {lvl("level")}
          <input name="subject" required placeholder="Subject" className="input" />
          <select name="contentType" className="input"><option value="VIDEO">Video (YouTube link)</option><option value="TEXT">Text</option></select>
        </div>
        <textarea name="contentUrl" required placeholder="YouTube link, or the lesson text" rows={3} className="input" />
        <input name="description" placeholder="Short description (optional)" className="input" />
        <button className="btn btn-primary">Add lesson</button>
      </form>

      <div className="card">
        <h2 className="mb-2 font-bold">Existing papers ({papers.length})</h2>
        {papers.map((p) => (
          <div key={p.id} className="flex items-center justify-between border-t border-[#14213D]/10 py-2 text-sm">
            <span>{p.title} · {p.subject} · {p.year}</span>
            <span className="flex items-center gap-2">
              <button onClick={() => setFree(p.id, !p.isFree)} className={`btn btn-sm ${p.isFree ? "btn-ghost" : "btn-sun"}`} title="Click to switch">
                {p.isFree ? "Free · make Premium" : "Premium · make Free"}
              </button>
              <button onClick={() => del(p.id)} className="btn btn-ghost btn-sm">Delete</button>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
