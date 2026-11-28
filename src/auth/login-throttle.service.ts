import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as crypto from "node:crypto";

interface Attempt {
  count: number;
  resetAt: number;
}

const MAX_ENTRIES = 10000;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

@Injectable()
export class LoginThrottleService {
  private readonly logger = new Logger(LoginThrottleService.name);
  private readonly attempts = new Map<string, Attempt>();
  private readonly secret: string;

  constructor(config: ConfigService) {
    const configured = config.get<string>("LOGIN_THROTTLE_SECRET");
    if (configured) {
      this.secret = configured;
    } else if (process.env.NODE_ENV === "production") {
      throw new Error("LOGIN_THROTTLE_SECRET is required in production");
    } else {
      this.secret = "dev-only-login-throttle-secret";
      this.logger.warn("LOGIN_THROTTLE_SECRET not set; using dev-only fallback secret.");
    }
  }

  now(): number {
    return Date.now();
  }

  normalize(email: string): string {
    return (email ?? "").toString().trim().toLowerCase().normalize("NFC");
  }

  key(email: string): string {
    const normalized = this.normalize(email);
    return crypto.createHmac("sha256", this.secret).update(normalized).digest("hex");
  }

  check(email: string): { allowed: boolean; retryAfterSeconds: number } {
    const k = this.key(email);
    const now = this.now();
    this.pruneIfNeeded(now);

    const entry = this.attempts.get(k);
    if (!entry || entry.resetAt <= now) {
      return { allowed: true, retryAfterSeconds: 0 };
    }
    if (entry.count >= MAX_ATTEMPTS) {
      const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
      return { allowed: false, retryAfterSeconds };
    }
    return { allowed: true, retryAfterSeconds: 0 };
  }

  recordFailure(email: string): void {
    const k = this.key(email);
    const now = this.now();
    const entry = this.attempts.get(k);
    if (!entry || entry.resetAt <= now) {
      this.attempts.set(k, { count: 1, resetAt: now + WINDOW_MS });
    } else {
      entry.count += 1;
    }
  }

  recordSuccess(email: string): void {
    const k = this.key(email);
    this.attempts.delete(k);
  }

  private pruneIfNeeded(now: number): void {
    if (this.attempts.size < MAX_ENTRIES) return;
    // Remove expired entries first
    for (const [k, v] of this.attempts) {
      if (v.resetAt <= now) this.attempts.delete(k);
    }
    if (this.attempts.size < MAX_ENTRIES) return;
    // Evict oldest by resetAt
    const sorted = [...this.attempts.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
    const toRemove = this.attempts.size - MAX_ENTRIES + 1;
    for (let i = 0; i < toRemove && i < sorted.length; i++) {
      this.attempts.delete(sorted[i][0]);
    }
  }
}