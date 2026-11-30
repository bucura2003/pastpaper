# PastPaper AI: files to add to your existing project

Stack (as in your master prompt): Next.js · Tailwind · Prisma 7 + `@prisma/adapter-pg` · NextAuth (JWT) · Supabase · **Cloudflare Workers AI** (replaces Gemini).

Copy everything in this zip into your project root. Overwrite `src/app/layout.tsx` and the prisma files; keep your own `package.json`, `tsconfig`, Tailwind and `globals.css`.

## 1. Install packages (no versions pinned, so yours are kept)
    npm i next-auth bcryptjs @supabase/supabase-js lucide-react @prisma/client @prisma/adapter-pg pg dotenv
    npm i -D prisma tsx @types/bcryptjs @types/pg

Add to `package.json` scripts: `"postinstall": "prisma generate"`, `"db:push": "prisma db push"`, `"db:seed": "prisma db seed"`.

## 2. Environment
Copy `.env.example` to `.env.local` and fill it in (Prisma reads `.env.local` automatically).

**Cloudflare AI:** dash.cloudflare.com → copy your *Account ID* → Workers AI → *Use REST API* → create an API token with Workers AI permission → `CF_ACCOUNT_ID`, `CF_API_TOKEN`.
`CF_AI_MODEL` can be any vision model from the Cloudflare model catalog (e.g. Qwen3.8-27B: paste its exact `@cf/...` id).
The default Llama 3.2 vision model needs a one-time license: run once
    curl https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/ai/v1/chat/completions -H "Authorization: Bearer $CF_API_TOKEN" -H "Content-Type: application/json" -d '{"model":"@cf/meta/llama-3.2-11b-vision-instruct","messages":[{"role":"user","content":"agree"}]}'

## 3. Database
Supabase → Storage → create a **private** bucket `payment-screenshots`. Then:
    npx prisma generate
    npm run db:push
    npm run db:seed
    npm run dev
If the app can't connect, remove `?pgbouncer=true` from `DATABASE_URL`.

Prisma client is generated into `src/generated/prisma` (imported as `@/generated/prisma/client`).
The admin account comes from ADMIN_EMAIL / ADMIN_PASSWORD. Change the password.
