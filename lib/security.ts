import crypto from "crypto";
import { cookies } from "next/headers";

export const VOTER_COOKIE_NAME = "delulu_vid";

export function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function generateManageToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export async function resolveVoterIdentity(request: Request): Promise<{
  voterId: string;
  voterHash: string;
  ipHash: string;
  isNewCookie: boolean;
}> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(VOTER_COOKIE_NAME)?.value;
  const isNewCookie = !existing || existing.length < 12;
  const voterId = isNewCookie ? crypto.randomUUID() : existing;
  const ip = getClientIp(request);
  const salt = process.env.VOTE_SALT || "delulu-wall-default-salt";

  const ipHash = sha256(`ip:${ip}:${salt}`);
  const voterHash = sha256(`voter:${voterId}:${ip}:${salt}`);

  return { voterId, voterHash, ipHash, isNewCookie };
}

// In-memory sliding window rate limiter
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (rateBuckets.get(bucketKey) ?? []).filter(
    (ts) => ts > cutoff
  );

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    rateBuckets.set(bucketKey, timestamps);
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  rateBuckets.set(bucketKey, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}
