// Server-side only. The Gemini key never reaches the browser.
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const MAX_MESSAGES = 30;
const MAX_CHARS = 20000;

export async function generate(body, apiKey) {
  if (!apiKey) return { status: 500, data: { error: "GEMINI_API_KEY is not set on the server" } };

  const { system = "", contents } = body || {};
  if (typeof system !== "string" || !Array.isArray(contents) || contents.length === 0) {
    return { status: 400, data: { error: "Expected { system: string, contents: [...] }" } };
  }
  if (contents.length > MAX_MESSAGES || JSON.stringify(body).length > MAX_CHARS) {
    return { status: 413, data: { error: "Request too large" } };
  }

  const upstream = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ system_instruction: { parts: [{ text: system }] }, contents }),
  });
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    return { status: upstream.status, data: { error: data?.error?.message || "Gemini API error" } };
  }
  return { status: 200, data: { text: data.candidates?.[0]?.content?.parts?.[0]?.text || "" } };
}
