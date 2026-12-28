import { randomBytes } from "crypto";
import { RequestHandler } from "express";
import { FeedbackRequest, FeedbackResponse } from "@shared/api";
import { getStorage } from "../storage";

const KINDS = new Set(["bug", "idea", "question"]);
const MAX_MESSAGE_LEN = 2000;
const RATE_LIMIT = 10; // submissions per IP per hour — feedback is human-typed, generous but bounded
const RATE_WINDOW_MS = 60 * 60 * 1000;

const hits = new Map<string, number[]>();

function clientIp(req: Parameters<RequestHandler>[0]): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) return fwd.split(",")[0].trim();
  return req.socket.remoteAddress || "unknown";
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

// Zero-PII by design: no account, no cookie, no email field. We store only what
// the sender chooses to type plus the page they were on and the UI language.
export const handleFeedback: RequestHandler = async (req, res) => {
  const ip = clientIp(req);
  if (rateLimited(ip)) {
    res.status(429).json({ error: "Too much feedback from this address — thank you, try again later." });
    return;
  }

  const body = (req.body || {}) as Partial<FeedbackRequest>;
  const kind = typeof body.kind === "string" && KINDS.has(body.kind) ? body.kind : null;
  const message = typeof body.message === "string" ? body.message.trim().slice(0, MAX_MESSAGE_LEN) : "";
  if (!kind || !message) {
    res.status(400).json({ error: "A feedback kind and a message are required." });
    return;
  }

  const page = typeof body.page === "string" ? body.page.trim().slice(0, 120) : undefined;
  const lang = body.lang === "en" || body.lang === "sw" ? body.lang : undefined;

  await getStorage().appendFeedback({
    id: `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}`,
    kind,
    message,
    page,
    lang,
    at: new Date().toISOString(),
  });

  const response: FeedbackResponse = { ok: true };
  res.json(response);
};
