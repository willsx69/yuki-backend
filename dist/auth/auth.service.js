var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, UnauthorizedException, ConflictException, InternalServerErrorException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import * as crypto from "node:crypto";
import { PrismaService } from "../prisma/prisma.service.js";
import { MailService } from "../mail/mail.service.js";
let AuthService = class AuthService {
    prisma;
    jwt;
    config;
    mail;
    constructor(prisma, jwt, config, mail) {
        this.prisma = prisma;
        this.jwt = jwt;
        this.config = config;
        this.mail = mail;
        const secret = this.config.get("JWT_SECRET");
        if (!secret) {
            throw new InternalServerErrorException("JWT_SECRET is not configured");
        }
    }
    async register(name, email, password, meta) {
        const existing = await this.prisma.user.findUnique({ where: { email } });
        if (existing)
            throw new ConflictException("E-mail já cadastrado");
        const passwordHash = await argon2.hash(password);
        const user = await this.prisma.user.create({
            data: {
                email,
                passwordHash,
                profile: { create: { displayName: name } },
            },
        });
        return this.issueSession(user.id, user.email, meta);
    }
    async login(email, password, meta) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user)
            throw new UnauthorizedException("Credenciais inválidas");
        const ok = await argon2.verify(user.passwordHash, password);
        if (!ok)
            throw new UnauthorizedException("Credenciais inválidas");
        return this.issueSession(user.id, user.email, meta);
    }
    async refresh(refreshToken, meta) {
        if (!refreshToken || typeof refreshToken !== "string") {
            throw new UnauthorizedException("Refresh token inválido");
        }
        const hash = this.hashToken(refreshToken);
        const session = await this.prisma.session.findUnique({ where: { refreshTokenHash: hash } });
        if (session && session.revokedAt) {
            await this.prisma.session.updateMany({
                where: { userId: session.userId, revokedAt: null },
                data: { revokedAt: new Date() },
            });
            throw new UnauthorizedException("Refresh token reutilizado. Sessões revogadas.");
        }
        if (!session || session.expiresAt <= new Date()) {
            throw new UnauthorizedException("Refresh token inválido ou expirado");
        }
        const user = await this.prisma.user.findUnique({ where: { id: session.userId } });
        if (!user)
            throw new UnauthorizedException("Usuário não encontrado");
        const newRefreshToken = this.generateRefreshToken();
        const newHash = this.hashToken(newRefreshToken);
        const newExpiresAt = this.refreshExpiresAt();
        await this.prisma.$transaction(async (tx) => {
            const revoked = await tx.session.updateMany({
                where: { id: session.id, revokedAt: null },
                data: { revokedAt: new Date(), lastUsedAt: new Date() },
            });
            if (revoked.count === 0) {
                throw new UnauthorizedException("Refresh token já utilizado");
            }
            const created = await tx.session.create({
                data: {
                    userId: user.id,
                    refreshTokenHash: newHash,
                    expiresAt: newExpiresAt,
                    userAgent: meta?.userAgent,
                    ipAddress: meta?.ipAddress,
                },
            });
            await tx.session.update({
                where: { id: session.id },
                data: { replacedBySessionId: created.id },
            });
        });
        const accessToken = this.signAccessToken(user.id, user.email);
        return { accessToken, refreshToken: newRefreshToken, user: { id: user.id, email: user.email } };
    }
    async logout(refreshToken) {
        if (!refreshToken || typeof refreshToken !== "string")
            return;
        const hash = this.hashToken(refreshToken);
        await this.prisma.session.updateMany({
            where: { refreshTokenHash: hash, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }
    async logoutAll(userId) {
        await this.prisma.session.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }
    async forgotPassword(email) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user)
            return;
        await this.prisma.passwordResetToken.updateMany({
            where: { userId: user.id, usedAt: null },
            data: { usedAt: new Date() },
        });
        const token = crypto.randomBytes(32).toString("hex");
        const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
        const ttlMs = this.parseDurationMs(this.config.get("PASSWORD_RESET_EXPIRES_IN") || "1h");
        const expiresAt = new Date(Date.now() + ttlMs);
        await this.prisma.passwordResetToken.create({
            data: { userId: user.id, tokenHash, expiresAt },
        });
        try {
            await this.mail.sendPasswordResetEmail(user.email, token);
        }
        catch {
        }
    }
    async resetPassword(token, newPassword) {
        const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
        const record = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });
        if (!record || record.usedAt || record.expiresAt <= new Date()) {
            throw new UnauthorizedException("Token inválido ou expirado");
        }
        const passwordHash = await argon2.hash(newPassword);
        await this.prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: record.userId },
                data: { passwordHash },
            });
            await tx.passwordResetToken.update({
                where: { id: record.id },
                data: { usedAt: new Date() },
            });
            await tx.session.updateMany({
                where: { userId: record.userId, revokedAt: null },
                data: { revokedAt: new Date() },
            });
        });
    }
    async issueSession(userId, email, meta) {
        const refreshToken = this.generateRefreshToken();
        const hash = this.hashToken(refreshToken);
        await this.prisma.session.create({
            data: {
                userId,
                refreshTokenHash: hash,
                expiresAt: this.refreshExpiresAt(),
                userAgent: meta?.userAgent,
                ipAddress: meta?.ipAddress,
            },
        });
        const accessToken = this.signAccessToken(userId, email);
        return { accessToken, refreshToken, user: { id: userId, email } };
    }
    signAccessToken(userId, email) {
        const expiresIn = this.config.get("ACCESS_TOKEN_EXPIRES_IN") || "15m";
        return this.jwt.sign({ sub: userId, email }, { secret: this.config.get("JWT_SECRET"), expiresIn: expiresIn });
    }
    generateRefreshToken() {
        return crypto.randomBytes(64).toString("hex");
    }
    hashToken(token) {
        return crypto.createHash("sha256").update(token).digest("hex");
    }
    refreshExpiresAt() {
        const ttl = this.config.get("REFRESH_TOKEN_EXPIRES_IN") || "30d";
        return new Date(Date.now() + this.parseDurationMs(ttl));
    }
    parseDurationMs(value) {
        const match = /^(\d+)([smhd])$/.exec(value.trim());
        if (!match)
            return 30 * 24 * 60 * 60 * 1000;
        const amount = Number(match[1]);
        const unit = match[2];
        const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
        return amount * multipliers[unit];
    }
};
AuthService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        JwtService,
        ConfigService,
        MailService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map