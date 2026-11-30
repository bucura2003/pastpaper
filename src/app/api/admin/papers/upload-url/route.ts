import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

// Gives the admin's browser a one-time ticket to upload a PDF straight to Supabase (no size limit from our server).
export async function POST(req: Request) {
  if (((await getServerSession(authOptions))?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { filename } = await req.json();
  const path = `${Date.now()}-${String(filename).replace(/[^\w.-]/g, "_")}`;
  const { data, error } = await supabaseAdmin().storage.from("papers").createSignedUploadUrl(path);
  if (error || !data) return NextResponse.json({ error: "Could not prepare upload. Does the public bucket 'papers' exist?" }, { status: 500 });
  return NextResponse.json({ path, token: data.token });
}
