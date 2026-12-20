import Anthropic from "@anthropic-ai/sdk";
import { LIMITS, quickMatch, SYSTEM } from "@/lib/assistant";

export const runtime = "nodejs";
export const maxDuration = 60;

/** One JSON object per line. "mode" is sent first so the window can label preview replies. */
export type ChatEvent = { type: "mode"; mode: "ai" | "preview" } | { type: "text"; text: string } | { type: "error"; text: string } | { type: "done" };

const WINDOW = 10 * 60_000;
const PER_WINDOW = 20;
// In-memory, so it covers one server. Use a shared store such as Redis when the site runs on several.
const seen = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  if (seen.size > 5000) for (const [k, v] of seen) if (now - (v.at(-1) ?? 0) > WINDOW) seen.delete(k);
  const hits = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (hits.length >= PER_WINDOW) { seen.set(ip, hits); return true; }
  seen.set(ip, [...hits, now]);
  return false;
}

function parse(body: unknown): Anthropic.Beta.BetaMessageParam[] | null {
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list) || !list.length) return null;
  const clean: Anthropic.Beta.BetaMessageParam[] = [];
  for (const m of list.slice(-LIMITS.messages) as { role?: unknown; content?: unknown }[]) {
    if ((m?.role !== "user" && m?.role !== "assistant") || typeof m.content !== "string" || !m.content.trim()) return null;
    if (m.role === "user" && m.content.length > LIMITS.chars) return null;
    clean.push({ role: m.role, content: m.content.slice(0, 4000) });
  }
  while (clean[0]?.role === "assistant") clean.shift();
  return clean.at(-1)?.role === "user" ? clean : null;
}

function problem(error: unknown) {
  if (error instanceof Anthropic.RateLimitError) return "I'm getting a lot of questions right now. Please try again in a minute.";
  if (error instanceof Anthropic.APIConnectionError) return "I couldn't connect just now. Please try again.";
  return "Something went wrong on my side. Please try again, or message our team on WhatsApp.";
}
/** No key, a rejected key, or no credit: the chat still helps, in preview mode. */
function notConnected(error: unknown) {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) return true;
  if (error instanceof Anthropic.BadRequestError) return /credit balance/i.test(error.message);
  return error instanceof Error && !(error instanceof Anthropic.APIError);
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return Response.json({ error: "Not allowed" }, { status: 403 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "You've sent a lot of messages. Please wait a few minutes, or message our team on WhatsApp." }, { status: 429 });
  const messages = parse(await request.json().catch(() => null));
  if (!messages) return Response.json({ error: `Please send a message of up to ${LIMITS.chars} characters.` }, { status: 400 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: ChatEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`));
      let started = false;
      try {
        const client = new Anthropic({ timeout: 45_000, maxRetries: 1 });
        const reply = client.beta.messages.stream({
          model: "claude-opus-5-5",
          max_tokens: 3000, // replies are a few sentences; this caps the cost of a public endpoint
          output_config: { effort: "low" },
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
          messages,
        }, { signal: request.signal });
        for await (const event of reply) {
          if (event.type !== "content_block_delta" || event.delta.type !== "text_delta") continue;
          if (!started) { started = true; send({ type: "mode", mode: "ai" }); }
          send({ type: "text", text: event.delta.text });
        }
        const final = await reply.finalMessage();
        if (final.stop_reason === "refusal") send({ type: "error", text: "I can't help with that one. Ask me about makeup, skincare or your order options instead." });
        else if (!started) send({ type: "error", text: problem(null) });
      } catch (error) {
        if (request.signal.aborted) return;
        if (!started && notConnected(error)) {
          console.warn("[chat] AI isn't connected, using preview mode:", error instanceof Error ? error.message.slice(0, 160) : error);
          send({ type: "mode", mode: "preview" });
          send({ type: "text", text: quickMatch(String(messages.at(-1)?.content ?? "")) });
        } else {
          console.error("[chat]", error);
          send({ type: "error", text: problem(error) });
        }
      } finally {
        try { send({ type: "done" }); controller.close(); } catch { /* the shopper closed the chat */ }
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
