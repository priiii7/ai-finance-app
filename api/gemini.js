import { generate } from "./_geminiCore.js";

// Vercel serverless function: POST /api/gemini
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const { status, data } = await generate(req.body, process.env.GEMINI_API_KEY);
    return res.status(status).json(data);
  } catch {
    return res.status(502).json({ error: "Could not reach Gemini" });
  }
}
