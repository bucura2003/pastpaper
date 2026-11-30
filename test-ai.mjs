import { config } from "dotenv";
config({ path: ".env.local" });
const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/ai/v1/chat/completions`, {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.CF_API_TOKEN}`, "Content-Type": "application/json" },
  body: JSON.stringify({
    model: process.env.CF_AI_MODEL || "@cf/meta/llama-3.2-11b-vision-instruct",
    messages: [{ role: "user", content: process.argv[2] || "agree" }],
  }),
});
console.log(r.status, JSON.stringify(await r.json(), null, 2));