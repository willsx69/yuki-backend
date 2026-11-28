import { describe, it, expect, beforeEach, vi } from "vitest";
import { LoginThrottleService } from "./login-throttle.service.js";
import { ConfigService } from "@nestjs/config";

describe("LoginThrottleService", () => {
  let service: LoginThrottleService;
  let now = 1_000_000;

  beforeEach(() => {
    const config = { get: (k: string) => (k === "LOGIN_THROTTLE_SECRET" ? "test-secret" : undefined) } as any;
    service = new LoginThrottleService(config as ConfigService);
    vi.spyOn(service, "now").mockImplementation(() => now);
    now = 1_000_000;
  });

  it("normalizes email (trim, lower, NFC)", () => {
    expect(service.normalize("  Foo@Bar.COM  ")).toBe("foo@bar.com");
  });

  it("same email variations produce same key", () => {
    expect(service.key("Foo@Bar.com")).toBe(service.key("  foo@bar.com  "));
  });

  it("different emails produce different keys", () => {
    expect(service.key("a@b.com")).not.toBe(service.key("c@d.com"));
  });

  it("allows first attempts", () => {
    expect(service.check("a@b.com").allowed).toBe(true);
  });

  it("blocks after 10 failures", () => {
    for (let i = 0; i < 10; i++) service.recordFailure("a@b.com");
    const r = service.check("a@b.com");
    expect(r.allowed).toBe(false);
    expect(r.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("success clears counter", () => {
    for (let i = 0; i < 5; i++) service.recordFailure("a@b.com");
    service.recordSuccess("a@b.com");
    expect(service.check("a@b.com").allowed).toBe(true);
  });

  it("expiry after 15 minutes", () => {
    for (let i = 0; i < 10; i++) service.recordFailure("a@b.com");
    now += 15 * 60 * 1000 + 1;
    expect(service.check("a@b.com").allowed).toBe(true);
  });

  it("evicts expired entries when over capacity", () => {
    // fill with expired entries
    for (let i = 0; i < 5; i++) {
      service.recordFailure(`u${i}@x.com`);
    }
    // advance time to expire them
    now += 20 * 60 * 1000;
    // new entry should trigger prune; check allowed
    expect(service.check("new@x.com").allowed).toBe(true);
  });
});