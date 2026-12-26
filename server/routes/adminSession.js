import express from "express";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const router = express.Router();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const ready = Boolean(email && password?.length >= 16);
const digest = value => createHash("sha256").update(value).digest();
const matches = (value, expected) => typeof value === "string" && timingSafeEqual(digest(value), digest(expected));
const sessions = new Map();
const attempts = new Map();
const hour = 60 * 60 * 1000;

function prune(now) {
  for (const [id, expires] of sessions) if (expires <= now) sessions.delete(id);
  for (const [ip, entry] of attempts) if (entry.until <= now) attempts.delete(ip);
}

router.post("/login", (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!ready) return res.status(503).json({ message: "Admin access is not configured." });
  const now = Date.now();
  prune(now);
  const entry = attempts.get(req.ip) || { count: 0, until: now + 15 * 60 * 1000 };
  if (entry.count >= 8) {
    res.set("Retry-After", String(Math.ceil((entry.until - now) / 1000)));
    return res.status(429).json({ message: "Too many attempts. Try again later." });
  }
  const submitted = req.body?.email;
  const validPassword = matches(req.body?.password, password);
  if (typeof submitted !== "string" || !matches(submitted.trim().toLowerCase(), email) || !validPassword) {
    attempts.set(req.ip, { ...entry, count: entry.count + 1 });
    return res.status(401).json({ message: "Invalid email or password." });
  }
  attempts.delete(req.ip);
  const token = randomBytes(32).toString("base64url");
  if (sessions.size >= 10) sessions.delete(sessions.keys().next().value);
  sessions.set(token, now + hour);
  res.json({ token, expiresAt: now + hour });
});

export function requireAdmin(req, res, next) {
  const token = req.get("X-Admin-Session");
  res.set("Cache-Control", "no-store");
  if (!ready || !(sessions.get(token) > Date.now())) {
    return res.status(401).json({ message: "Admin sign in required." });
  }
  next();
}

router.get("/session", requireAdmin, (req, res) => {
  res.json({ email, expiresAt: sessions.get(req.get("X-Admin-Session")) });
});
router.post("/logout", requireAdmin, (req, res) => {
  sessions.delete(req.get("X-Admin-Session"));
  res.sendStatus(204);
});

export default router;
