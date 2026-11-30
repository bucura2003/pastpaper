"use client";
import { useEffect, useRef, useState } from "react";
import { History, ImagePlus, Plus, Send, X } from "lucide-react";

type Msg = { role: "user" | "ai"; text: string; image?: string };
type Chat = { chatId: string; title: string; items: { q: string; a: string }[] };

export default function AiTutor() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chatId, setChatId] = useState<string | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [text, setText] = useState("");
  const [img, setImg] = useState<{ data: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const loadHistory = () => fetch("/api/ai/history").then((r) => (r.ok ? r.json() : [])).then(setChats).catch(() => {});
  useEffect(() => { loadHistory(); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, loading]);

  function pick(f?: File) {
    if (!f) return;
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1280 / Math.max(im.width, im.height));
      const c = document.createElement("canvas");
      c.width = im.width * k; c.height = im.height * k;
      c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
      setImg({ data: c.toDataURL("image/jpeg", 0.85) });
      URL.revokeObjectURL(url);
    };
    im.src = url;
  }

  async function send() {
    if ((!text.trim() && !img) || loading) return;
    const id = chatId ?? crypto.randomUUID();
    setChatId(id);
    const sent = { text, img };
    setMsgs((m) => [...m, { role: "user", text: text || "(photo)", image: img?.data }]);
    setText(""); setImg(null); setLoading(true);
    const r = await fetch("/api/ai", { method: "POST", body: JSON.stringify({ prompt: sent.text, image: sent.img?.data, chatId: id }) });
    const j = await r.json();
    setMsgs((m) => [...m, { role: "ai", text: j.answer ?? j.error }]);
    setLoading(false);
    if (j.answer) loadHistory();
  }

  const openChat = (c: Chat) => {
    setChatId(c.chatId);
    setMsgs(c.items.flatMap((i) => [{ role: "user" as const, text: i.q }, { role: "ai" as const, text: i.a }]));
    setOpen(false);
  };

  return (
    <div className="ai-wrap">
      <aside className={`ai-side ${open ? "open" : ""}`}>
        <button onClick={() => { setMsgs([]); setChatId(null); setOpen(false); }} className="btn btn-sun" style={{ marginBottom: 12 }}>
          <Plus size={16} style={{ marginRight: 4 }} />New chat
        </button>
        <p style={{ fontSize: 12, opacity: 0.6, marginBottom: 4 }}>CHATS</p>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {chats.length === 0 && <p style={{ fontSize: 14, opacity: 0.6 }}>No chats yet.</p>}
          {chats.map((c) => (
            <button key={c.chatId} onClick={() => openChat(c)} className={`ai-item ${c.chatId === chatId ? "active" : ""}`}>{c.title}</button>
          ))}
        </div>
      </aside>

      <section className="ai-main">
        <div className="mb-3 flex items-center gap-2">
          <button onClick={() => setOpen(!open)} aria-label="Chats" className="btn btn-ghost btn-sm ai-toggle"><History size={18} /></button>
          <h1 className="text-2xl font-extrabold">AI Tutor <span className="text-sm font-semibold text-[#1B7F4B]">Free</span></h1>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto rounded-xl border border-[#14213D]/10 bg-white p-4">
          {msgs.length === 0 && <p className="text-[#14213D]/60">Type a question or take a photo of it. You get 20 questions a day.</p>}
          {msgs.map((m, i) => (
            <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-xl bg-[#14213D] p-3 text-white" : "max-w-[90%] whitespace-pre-wrap rounded-xl bg-[#F7F8FA] p-3"}>
              {m.image && <img src={m.image} alt="Your question" className="mb-2 max-h-48 rounded-lg" />}
              {m.text}
            </div>
          ))}
          {loading && <div className="flex gap-1 p-3" aria-label="Thinking">{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-[#14213D]/50" style={{ animationDelay: `${d * 0.15}s` }} />)}</div>}
          <div ref={endRef} />
        </div>
        {img && (
          <div className="relative mt-2 w-fit">
            <img src={img.data} alt="Preview" className="h-20 rounded-lg border" />
            <button onClick={() => setImg(null)} aria-label="Remove photo" className="absolute -right-2 -top-2 rounded-full bg-[#14213D] p-1 text-white"><X size={14} /></button>
          </div>
        )}
        <div className="mt-2 flex gap-2">
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => pick(e.target.files?.[0])} />
          <button onClick={() => fileRef.current?.click()} aria-label="Add photo" className="btn btn-ghost"><ImagePlus size={20} /></button>
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask a question…" className="input" />
          <button onClick={send} disabled={loading} aria-label="Send" className="btn btn-primary"><Send size={20} /></button>
        </div>
      </section>
    </div>
  );
}
