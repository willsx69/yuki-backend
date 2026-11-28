var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var LoginThrottleService_1;
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as crypto from "node:crypto";
const MAX_ENTRIES = 10000;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
let LoginThrottleService = LoginThrottleService_1 = class LoginThrottleService {
    logger = new Logger(LoginThrottleService_1.name);
    attempts = new Map();
    secret;
    constructor(config) {
        const configured = config.get("LOGIN_THROTTLE_SECRET");
        if (configured) {
            this.secret = configured;
        }
        else if (process.env.NODE_ENV === "production") {
            throw new Error("LOGIN_THROTTLE_SECRET is required in production");
        }
        else {
            this.secret = "dev-only-login-throttle-secret";
            this.logger.warn("LOGIN_THROTTLE_SECRET not set; using dev-only fallback secret.");
        }
    }
    now() {
        return Date.now();
    }
    normalize(email) {
        return (email ?? "").toString().trim().toLowerCase().normalize("NFC");
    }
    key(email) {
        const normalized = this.normalize(email);
        return crypto.createHmac("sha256", this.secret).update(normalized).digest("hex");
    }
    check(email) {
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
    recordFailure(email) {
        const k = this.key(email);
        const now = this.now();
        const entry = this.attempts.get(k);
        if (!entry || entry.resetAt <= now) {
            this.attempts.set(k, { count: 1, resetAt: now + WINDOW_MS });
        }
        else {
            entry.count += 1;
        }
    }
    recordSuccess(email) {
        const k = this.key(email);
        this.attempts.delete(k);
    }
    pruneIfNeeded(now) {
        if (this.attempts.size < MAX_ENTRIES)
            return;
        for (const [k, v] of this.attempts) {
            if (v.resetAt <= now)
                this.attempts.delete(k);
        }
        if (this.attempts.size < MAX_ENTRIES)
            return;
        const sorted = [...this.attempts.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
        const toRemove = this.attempts.size - MAX_ENTRIES + 1;
        for (let i = 0; i < toRemove && i < sorted.length; i++) {
            this.attempts.delete(sorted[i][0]);
        }
    }
};
LoginThrottleService = LoginThrottleService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], LoginThrottleService);
export { LoginThrottleService };
//# sourceMappingURL=login-throttle.service.js.map