"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { BookOpen, Bot, GraduationCap, LogOut, ShieldCheck, User } from "lucide-react";
import WhatsAppButton from "@/components/WhatsAppButton";

const nav = [
  { href: "/dashboard", label: "Papers", icon: BookOpen },
  { href: "/dashboard/ai", label: "AI Tutor", icon: Bot },
  { href: "/dashboard/elearning", label: "E-Learn", icon: GraduationCap },
  { href: "/dashboard/account", label: "Account", icon: User },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { data: session, status } = useSession({ required: true }); // client-side guard (middleware also protects)
  if (status === "loading") return <p className="p-8">Loading…</p>;
  const items = (session?.user as any)?.role === "ADMIN" ? [...nav, { href: "/admin", label: "Admin", icon: ShieldCheck }] : nav;
  const active = (h: string) => (h === "/dashboard" ? path === h : path.startsWith(h));

  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-60 shrink-0 flex-col bg-[#14213D] p-4 text-white md:flex">
        <Link href="/" className="mb-6 text-xl font-extrabold">PastPaper <span className="rounded bg-[#FCC419] px-1.5 text-[#14213D]">AI</span></Link>
        <nav className="flex-1 space-y-1">
          {items.map(({ href, label, icon: I }) => (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 ${active(href) ? "bg-[#FCC419] font-semibold text-[#14213D]" : "hover:bg-white/10"}`}>
              <I size={18} />{label}
            </Link>
          ))}
        </nav>
        <button onClick={() => signOut({ callbackUrl: "/" })} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-white/10"><LogOut size={18} />Log out</button>
      </aside>
      <main className="flex-1 p-4 pb-24 md:p-8">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-[#14213D]/10 bg-white md:hidden">
        {nav.map(({ href, label, icon: I }) => (
          <Link key={href} href={href} className={`flex flex-col items-center gap-0.5 py-2 text-xs ${active(href) ? "font-bold text-[#14213D]" : "text-[#14213D]/60"}`}>
            <I size={20} />{label}
          </Link>
        ))}
      </nav>
      <WhatsAppButton />
    </div>
  );
}
