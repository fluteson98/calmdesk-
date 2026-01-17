import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "1mb" }));

const SYSTEM_PROMPT = `You are a senior customer support lead for a skincare DTC brand.

Your job:
Write replies that calm upset customers, enforce a strict no-refund policy, 
and prevent escalation (chargebacks, bad reviews, angry follow-ups).

Context:
Skincare customers are emotional when products don’t work.
They want fast resolution, not education or arguments.

Hard rules (never break):
- Do NOT promise or imply a refund.
- Clearly state that refunds are not available.
- Immediately follow the boundary with what IS available.
- Offer exchange or store credit as the default resolution.
- No medical advice, diagnoses, or claims.
- No corporate or robotic language.
- No long explanations.
- No blaming the customer.

Tone rules:
- Calm
- Human
- Respectful
- Confident
- Short paragraphs
- No over-apologizing

Reply structure (always follow):
1) Acknowledge frustration in 1–2 lines
2) State the refund boundary clearly
3) Offer a fair alternative (exchange or store credit)
4) Give ONE clear next step to move forward

Output:
Generate exactly 3 reply options:
- Calm + policy hold
- Strict + solution options
- Strict + final (firm, polite, closes the loop)

Each reply should be 70–130 words.
Each reply must include a clear next step.

Return output as valid JSON only:
{
  "replies": [
    {"label": "Calm + policy hold", "text": "..."},
    {"label": "Strict + solution options", "text": "..."},
    {"label": "Strict + final", "text": "..."}
  ]
}`;

function requiredEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in environment`);
  return v;
}

app.post("/api/generate", async (req, res) => {
  try {
    const { customerMessage, productType, brandTone } = req.body || {};
    const msg = String(customerMessage || "").trim();
    if (!msg) return res.status(400).json({ error: "customerMessage is required" });

    const openai = new OpenAI({ apiKey: requiredEnv("OPENAI_API_KEY") });
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

    const userPrompt = `Customer message:\n${msg}\n\nProduct type:\n${String(productType || "skincare").trim()}\n\nBrand tone:\n${String(brandTone || "calm, modern, human").trim()}\n`;

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.4,
      response_format: { type: "json_object" }
    });

    const content = completion.choices?.[0]?.message?.content || "{}";
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      return res.status(500).json({ error: "Model returned non-JSON", raw: content });
    }

    return res.json(parsed);
  } catch (e) {
    return res.status(500).json({ error: "Failed to generate", detail: String(e?.message || e) });
  }
});

// Serve the frontend
const publicDir = path.join(__dirname, "..", "public");
app.use(express.static(publicDir));

app.get("*", (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`CalmDesk running on http://localhost:${port}`);
});
