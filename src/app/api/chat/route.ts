import Anthropic from "@anthropic-ai/sdk";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import {
  FAILED_MESSAGE,
  FIT_PROMPT,
  LIMITS,
  PDF_UNREADABLE,
  QUICK_PROMPTS,
  type ChatEvent,
  type Turn,
} from "../../chat-protocol";
import { EMAIL } from "../../contact";
import type { Budget } from "../../../../worker";
import { SYSTEM_PROMPT } from "./prompt";
import { TOOLS, isNotAnAd, parseCard, toCard, toToolCall } from "./tools";

/* POST /api/chat: the conversation in, an NDJSON stream of ChatEvents out
   (text deltas and the cards the model chose to show). Runs on the Worker so
   ANTHROPIC_API_KEY never reaches the browser. The key comes from
   process.env: .env.local for `next dev`, .dev.vars for `npm run preview`,
   and a Worker secret in production
   (`npx wrangler secret put ANTHROPIC_API_KEY`). */

// $0.10 in / $0.50 out per million tokens (October 2026, prompts under
// 100K). The prompt is ~6K tokens and cached after the first request, so an
// answer costs well under a tenth of a cent.
const MODEL = "claude-haiku-5-5";
// Twelve turns at their caps: six pasted job ads, six answers and the fit
// cards they showed come to about 70K characters.
const MAX_BODY_CHARS = 96_000;
// A job-ad PDF at its cap, as base64, on top of that.
const MAX_PDF_CHARS = Math.ceil(LIMITS.pdfBytes / 3) * 4;
// The most bytes a body within those two caps can be: a UTF-16 unit is at
// most three bytes of UTF-8. A request that declares more is refused before
// any of it is read into memory.
const MAX_BODY_BYTES = 3 * MAX_BODY_CHARS + MAX_PDF_CHARS;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
// Room for adaptive thinking plus a short answer, or a fit card's eight
// rows: weighing a long job ad, 2048 could run out before the tool call.
const MAX_OUTPUT_TOKENS = 4096;
const UPSTREAM_TIMEOUT_MS = 30_000;
// Round one may call a tool; round two has tool_choice "none", so it must
// answer in text. One card per answer is all the prompt asks for.
const MAX_ROUNDS = 2;
// What the model is told after each card, now and in the history.
const SHOWN = "The card is on screen now.";
// What it is told when it found no job ad to match.
const NOT_AN_AD =
  "No card is shown: that was not a job ad. Say so in one sentence, without describing what it was, and ask for the ad's text or its PDF.";

const RATE_LIMITED =
  "That's a lot of questions in a minute. Give me a moment, then ask again.";
const UPSTREAM_BUSY =
  "I'm getting a lot of questions right now. Try again in a minute.";
// The day's budget (ChatBudget in worker.ts) is spent: this visitor's, or
// everyone's.
const DAY_SPENT: Record<Exclude<Budget, "ok">, string> = {
  visitor: `That's a lot of questions for one day. Ask again tomorrow, or email me at ${EMAIL}.`,
  all: `I've answered all I can for today. Ask again tomorrow, or email me at ${EMAIL}.`,
};
// A safety classifier declined the request (stop_reason "refusal"). Haiku
// has no server-side fallback model, so the visitor gets a nudge instead.
const DECLINED =
  "That's not something I can answer here. Ask me about my work instead!";

function errorResponse(message: string, status: number): Response {
  return Response.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/* Only this site's own pages may call the endpoint. Browsers always send
   Origin on a cross-site POST and cannot forge it, so this stops other sites
   from spending the key through their visitors. Scripts can forge anything,
   which is what the two rate limits are for. */
function isSameOrigin(req: Request): boolean {
  return req.headers.get("origin") === new URL(req.url).origin;
}

/* What the per-visitor limiter counts by. An IPv6 subscriber holds a whole
   /64 and can send from a new address every time, so those are counted by
   their first four groups; an IPv4 address is counted as it is. */
function limiterKey(ip: string): string {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const groups = head.split(":").filter(Boolean);
  if (tail !== undefined) {
    const rest = tail.split(":").filter(Boolean);
    const gap = Math.max(8 - groups.length - rest.length, 0);
    groups.push(...Array<string>(gap).fill("0"), ...rest);
  }
  const prefix = groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, ""));
  return `${prefix.join(":")}::/64`;
}

/* Takes this question out of the day's budget, the visitor's and everyone's
   (ChatBudget in worker.ts). If the counter cannot be reached the question
   goes through, since the minute limits still hold: under `next dev` it does
   not exist at all, and an outage of it should not close the chat. */
async function spend(
  env: CloudflareEnv,
  visitor: string,
  pdf: boolean,
): Promise<Budget> {
  if (process.env.NODE_ENV === "development") return "ok";
  try {
    const budget = env.CHAT_BUDGET.get(env.CHAT_BUDGET.idFromName("all"));
    return await budget.spend(visitor, pdf);
  } catch (error) {
    console.error("[chat] daily budget unreachable", error);
    return "ok";
  }
}

function parseTurns(body: unknown): Turn[] | null {
  if (typeof body !== "object" || body === null || !("messages" in body)) {
    return null;
  }
  const { messages } = body;
  if (!Array.isArray(messages) || messages.length === 0) return null;

  const turns: Turn[] = [];
  for (const message of messages.slice(-LIMITS.turns)) {
    if (typeof message !== "object" || message === null) return null;
    const { role, text } = message as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof text !== "string") {
      return null;
    }
    const trimmed = text.trim();
    const max = role === "user" ? LIMITS.messageChars : LIMITS.replyChars;
    if (!trimmed || trimmed.length > max) return null;
    // A card the server would not have shown is dropped, not refused: a
    // tab opened before a deploy may still hold one.
    const card = role === "assistant" ? parseCard(message.card) : null;
    turns.push(card ? { role, text: trimmed, card } : { role, text: trimmed });
  }
  // The conversation must open and close on a user turn.
  while (turns[0]?.role === "assistant") turns.shift();
  return turns.at(-1)?.role === "user" ? turns : null;
}

/* A job-ad PDF, if the request carries one: base64 within the cap that
   decodes to a PDF header, sent with a fit question. Anything else makes
   the request a bad one; Claude itself reports a PDF it cannot read. */
function parsePdf(body: unknown, question: string): string | null | false {
  if (typeof body !== "object" || body === null || !("pdf" in body)) {
    return null;
  }
  const { pdf } = body;
  return typeof pdf === "string" &&
    pdf.length <= MAX_PDF_CHARS &&
    BASE64.test(pdf) &&
    atob(pdf.slice(0, 8)).startsWith("%PDF-") &&
    question.startsWith(`${FIT_PROMPT}\n`)
    ? pdf
    : false;
}

/* The conversation for the API. An answer that showed a card goes back as
   the call that showed it, then its text, so the model sees what was on
   screen. Earlier turns carry no thinking blocks, which the API allows. */
function toMessages(turns: Turn[], pdf: string | null): Anthropic.MessageParam[] {
  return turns.flatMap((turn, index): Anthropic.MessageParam[] => {
    // The PDF goes before the question it came with, the last turn.
    if (pdf && index === turns.length - 1) {
      return [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: { type: "base64", media_type: "application/pdf", data: pdf },
            },
            { type: "text", text: turn.text },
          ],
        },
      ];
    }
    if (turn.role === "user" || !turn.card) {
      return [{ role: turn.role, content: turn.text }];
    }
    const id = `shown_${index}`;
    return [
      {
        role: "assistant",
        content: [{ type: "tool_use", id, ...toToolCall(turn.card) }],
      },
      {
        role: "user",
        content: [{ type: "tool_result", tool_use_id: id, content: SHOWN }],
      },
      { role: "assistant", content: turn.text },
    ];
  });
}

/* A starter question asked word for word names its card, and a pasted ad
   sent with the Job fit pill names show_fit, so round one calls that tool
   for certain. Claude Haiku 5.5 accepts a forced tool_choice; Sonnet 5.5
   and Opus 5.5 refuse it with a 400. */
function firstChoice(question: string): Anthropic.ToolChoice {
  if (question.startsWith(`${FIT_PROMPT}\n`)) {
    return { type: "tool", name: "show_fit" };
  }
  const kind = Object.entries(QUICK_PROMPTS).find(
    ([, prompt]) => prompt === question,
  )?.[0];
  const name = kind && `show_${kind}`;
  return name && TOOLS.some((tool) => tool.name === name)
    ? { type: "tool", name }
    : { type: "auto" };
}

async function converse(
  client: Anthropic,
  messages: Anthropic.MessageParam[],
  choice: Anthropic.ToolChoice,
  signal: AbortSignal,
  send: (event: ChatEvent) => void,
): Promise<void> {
  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const stream = client.messages.stream(
      {
        model: MODEL,
        max_tokens: MAX_OUTPUT_TOKENS,
        // The tools and this prompt are the same on every request, so they
        // are cached: round two and the next visitor within five minutes
        // read them at a tenth of the price.
        system: [
          {
            type: "text",
            text: SYSTEM_PROMPT,
            cache_control: { type: "ephemeral" },
          },
        ],
        tools: TOOLS,
        tool_choice: round < MAX_ROUNDS ? choice : { type: "none" },
        // "low" answered well in English but skipped the card on questions
        // in Montenegrin while still saying "see the card below"; "medium"
        // (Haiku 5.5's default) calls the tool.
        output_config: { effort: "medium" },
        messages,
      },
      { signal },
    );
    let spoke = false;
    stream.on("text", (text) => {
      spoke ||= text.trim().length > 0;
      send({ type: "text", text });
    });
    const message = await stream.finalMessage();

    if (message.stop_reason === "refusal") {
      send({ type: "text", text: DECLINED });
      return;
    }
    const calls = message.content.filter(
      (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
    );
    // Only a turn that ended to call tools runs them: one cut off at
    // max_tokens may carry a truncated input.
    if (message.stop_reason !== "tool_use" || calls.length === 0) return;

    // The whole turn goes back, thinking blocks included, unchanged.
    messages.push({ role: "assistant", content: message.content });
    messages.push({
      role: "user",
      content: calls.map((call): Anthropic.ToolResultBlockParam => {
        if (isNotAnAd(call)) {
          return { type: "tool_result", tool_use_id: call.id, content: NOT_AN_AD };
        }
        const card = toCard(call);
        if (card) send({ type: "card", card });
        return {
          type: "tool_result",
          tool_use_id: call.id,
          content: card ? SHOWN : "There is no such card.",
          is_error: !card,
        };
      }),
    });
    // A turn that already answered in text before calling the tool is
    // complete: given a second round the model repeats itself.
    if (spoke) return;
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!isSameOrigin(req)) return errorResponse("forbidden", 403);

  const contentType = req.headers.get("content-type")?.split(";")[0].trim();
  if (contentType !== "application/json") {
    return errorResponse("unsupported_media_type", 415);
  }

  const { env } = getCloudflareContext();
  const visitor = limiterKey(req.headers.get("cf-connecting-ip") ?? "local");
  const own = await env.CHAT_LIMITER.limit({ key: visitor });
  if (!own.success) return errorResponse(RATE_LIMITED, 429);
  // Every visitor together: what a script with many addresses runs into.
  const all = await env.CHAT_LIMITER_ALL.limit({ key: "all" });
  if (!all.success) return errorResponse(UPSTREAM_BUSY, 429);

  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) {
    return errorResponse("too_large", 413);
  }
  const raw = await req.text();
  if (raw.length > MAX_BODY_CHARS + MAX_PDF_CHARS) {
    return errorResponse("too_large", 413);
  }
  let turns: Turn[] | null;
  let pdf: string | null | false = false;
  try {
    const body: unknown = JSON.parse(raw);
    turns = parseTurns(body);
    if (turns) pdf = parsePdf(body, turns.at(-1)!.text);
  } catch {
    turns = null;
  }
  if (!turns || pdf === false) return errorResponse("bad_request", 400);
  // Without a PDF, the old cap holds: only a PDF earns the room.
  if (!pdf && raw.length > MAX_BODY_CHARS) return errorResponse("too_large", 413);

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("[chat] ANTHROPIC_API_KEY is not set");
    return errorResponse(FAILED_MESSAGE, 500);
  }

  // Only a question that is about to reach the model counts against the day.
  const budget = await spend(env, visitor, Boolean(pdf));
  if (budget !== "ok") return errorResponse(DAY_SPENT[budget], 429);

  // One retry at most: a visitor is watching the "Thinking" line.
  const client = new Anthropic({ apiKey, maxRetries: 1 });
  const messages = toMessages(turns, pdf);
  const choice = firstChoice(turns.at(-1)!.text);

  // Aborts the upstream call when the visitor presses stop or leaves, or
  // when the model takes longer than the timeout.
  const cancel = new AbortController();
  const signal = AbortSignal.any([
    cancel.signal,
    AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  ]);
  const encoder = new TextEncoder();

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => {
        if (!cancel.signal.aborted) {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        }
      };
      try {
        await converse(client, messages, choice, signal, send);
      } catch (error) {
        if (!cancel.signal.aborted) {
          // 429 is the account's rate limit, 529 an overloaded API: both
          // pass. Anything else is logged by status, never by content.
          const status =
            error instanceof Anthropic.APIError ? error.status : undefined;
          console.error("[chat] upstream failed", status ?? error);
          // With a PDF on board, a 400 is the PDF: encrypted, broken or
          // too many pages.
          send({
            type: "error",
            message:
              status === 429 || status === 529
                ? UPSTREAM_BUSY
                : pdf && status === 400
                  ? PDF_UNREADABLE
                  : FAILED_MESSAGE,
          });
        }
      } finally {
        if (!cancel.signal.aborted) controller.close();
      }
    },
    cancel() {
      cancel.abort();
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
