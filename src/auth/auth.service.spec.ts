import { describe, it, expect, beforeEach, vi } from "vitest";
import { AuthService } from "./auth.service.js";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service.js";

vi.mock("argon2", () => ({
  hash: vi.fn(async (p: string) => `hashed:${p}`),
  verify: vi.fn(async (_hash: string, p: string) => _hash === `hashed:${p}`),
}));

describe("AuthService", () => {
  let service: AuthService;
  let prisma: any;
  let jwt: any;
  let config: any;
  let mail: any;

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      session: {
        create: vi.fn(async (args: any) => ({ id: "s2", ...args.data })),
        findUnique: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
      },
      passwordResetToken: {
        findUnique: vi.fn(),
        create: vi.fn(async (args: any) => ({ id: "prt1", ...args.data })),
        update: vi.fn(),
        updateMany: vi.fn(),
      },
      $transaction: vi.fn(async (fn: any) => fn(prisma)),
    };
    jwt = {
      sign: vi.fn(() => "access-token"),
    };
    config = {
      get: vi.fn((key: string) => {
        if (key === "JWT_SECRET") return "secret";

        if (key === "ACCESS_TOKEN_EXPIRES_IN") return "15m";
        if (key === "REFRESH_TOKEN_EXPIRES_IN") return "30d";
        if (key === "PASSWORD_RESET_EXPIRES_IN") return "1h";
        if (key === "FRONTEND_URL") return "http://localhost:3000";
        return undefined;
      }),
    };
    mail = {
      sendPasswordResetEmail: vi.fn(async () => undefined),
      frontendBaseUrl: "http://localhost:3000",
    };
    service = new AuthService(prisma as PrismaService, jwt as JwtService, config as ConfigService, mail as any);
  });

  it("registers a new user", async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({ id: "u1", email: "a@b.com" });
    const res = await service.register("Name", "a@b.com", "password1");
    expect(res.accessToken).toBe("access-token");
    expect(res.refreshToken).toBeTruthy();
    expect(res.user).toEqual({ id: "u1", email: "a@b.com" });
    expect(prisma.user.create).toHaveBeenCalled();
    expect(prisma.session.create).toHaveBeenCalled();
  });

  it("throws ConflictException on duplicate email", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: "u1", email: "a@b.com" });
    await expect(service.register("Name", "a@b.com", "password1")).rejects.toThrow();
  });

  it("logs in with correct credentials", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: "u1", email: "a@b.com", passwordHash: "hashed:password1" });
    const res = await service.login("a@b.com", "password1");
    expect(res.accessToken).toBe("access-token");
    expect(res.refreshToken).toBeTruthy();
  });

  it("throws on wrong password", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: "u1", email: "a@b.com", passwordHash: "hashed:password1" });
    await expect(service.login("a@b.com", "wrong")).rejects.toThrow();
  });

  it("throws on unknown email without revealing existence", async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.login("nope@b.com", "password1")).rejects.toThrow();
  });

  it("refreshes with valid token", async () => {
    const future = new Date(Date.now() + 100000);
    prisma.session.findUnique.mockResolvedValue({ id: "s1", userId: "u1", expiresAt: future, revokedAt: null });
    prisma.user.findUnique.mockResolvedValue({ id: "u1", email: "a@b.com" });
    prisma.session.create.mockResolvedValue({ id: "s2" });
    prisma.session.update.mockResolvedValue({});
    prisma.session.updateMany.mockResolvedValue({ count: 1 });
    const res = await service.refresh("token");
    expect(res.accessToken).toBe("access-token");
    expect(res.refreshToken).toBeTruthy();
  });

  it("rejects expired refresh", async () => {
    const past = new Date(Date.now() - 100000);
    prisma.session.findUnique.mockResolvedValue({ id: "s1", userId: "u1", expiresAt: past, revokedAt: null });
    await expect(service.refresh("token")).rejects.toThrow();
  });

  it("rejects invalid refresh", async () => {
    prisma.session.findUnique.mockResolvedValue(null);
    await expect(service.refresh("token")).rejects.toThrow();
  });

  it("rejects reused refresh and revokes sessions", async () => {
    const future = new Date(Date.now() + 100000);
    prisma.session.findUnique.mockResolvedValue({ id: "s1", userId: "u1", expiresAt: future, revokedAt: new Date() });
    prisma.session.updateMany.mockResolvedValue({ count: 1 });
    await expect(service.refresh("token")).rejects.toThrow();
    expect(prisma.session.updateMany).toHaveBeenCalled();
  });

  it("logout revokes session", async () => {
    prisma.session.updateMany.mockResolvedValue({ count: 1 });
    await service.logout("token");
    expect(prisma.session.updateMany).toHaveBeenCalled();
  });

  it("logoutAll revokes all sessions", async () => {
    prisma.session.updateMany.mockResolvedValue({ count: 2 });
    await service.logoutAll("u1");
    expect(prisma.session.updateMany).toHaveBeenCalled();
  });

  describe("forgotPassword", () => {
    it("does nothing for unknown email and does not send email", async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await service.forgotPassword("nope@b.com");
      expect(mail.sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it("invalidates previous tokens and sends email for known user", async () => {
      prisma.user.findUnique.mockResolvedValue({ id: "u1", email: "a@b.com" });
      prisma.passwordResetToken.updateMany.mockResolvedValue({ count: 1 });
      prisma.passwordResetToken.create.mockResolvedValue({ id: "prt1" });
      await service.forgotPassword("a@b.com");
      expect(prisma.passwordResetToken.updateMany).toHaveBeenCalled();
      expect(prisma.passwordResetToken.create).toHaveBeenCalled();
      expect(mail.sendPasswordResetEmail).toHaveBeenCalled();
    });

    it("does not throw when email sending fails", async () => {
      prisma.user.findUnique.mockResolvedValue({ id: "u1", email: "a@b.com" });
      prisma.passwordResetToken.updateMany.mockResolvedValue({ count: 0 });
      prisma.passwordResetToken.create.mockResolvedValue({ id: "prt1" });
      mail.sendPasswordResetEmail.mockRejectedValue(new Error("resend down"));
      await expect(service.forgotPassword("a@b.com")).resolves.toBeUndefined();
    });
  });

  describe("resetPassword", () => {
    it("throws on invalid token", async () => {
      prisma.passwordResetToken.findUnique.mockResolvedValue(null);
      await expect(service.resetPassword("bad", "newpassword1")).rejects.toThrow();
    });

    it("throws on expired token", async () => {
      const past = new Date(Date.now() - 100000);
      prisma.passwordResetToken.findUnique.mockResolvedValue({ id: "prt1", userId: "u1", usedAt: null, expiresAt: past });
      await expect(service.resetPassword("tok", "newpassword1")).rejects.toThrow();
    });

    it("throws on used token", async () => {
      const future = new Date(Date.now() + 100000);
      prisma.passwordResetToken.findUnique.mockResolvedValue({ id: "prt1", userId: "u1", usedAt: new Date(), expiresAt: future });
      await expect(service.resetPassword("tok", "newpassword1")).rejects.toThrow();
    });

    it("updates password, marks token used, revokes sessions", async () => {
      const future = new Date(Date.now() + 100000);
      prisma.passwordResetToken.findUnique.mockResolvedValue({ id: "prt1", userId: "u1", usedAt: null, expiresAt: future });
      prisma.user.update.mockResolvedValue({});
      prisma.passwordResetToken.update.mockResolvedValue({});
      prisma.session.updateMany.mockResolvedValue({ count: 2 });
      await service.resetPassword("tok", "newpassword1");
      expect(prisma.user.update).toHaveBeenCalled();
      expect(prisma.passwordResetToken.update).toHaveBeenCalled();
      expect(prisma.session.updateMany).toHaveBeenCalled();
    });
  });
});
