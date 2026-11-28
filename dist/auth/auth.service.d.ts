import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service.js";
import { MailService } from "../mail/mail.service.js";
export type AuthTokens = {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
    };
};
export type SessionMeta = {
    userAgent?: string;
    ipAddress?: string;
};
export declare class AuthService {
    private prisma;
    private jwt;
    private config;
    private mail;
    constructor(prisma: PrismaService, jwt: JwtService, config: ConfigService, mail: MailService);
    register(name: string, email: string, password: string, meta?: SessionMeta): Promise<AuthTokens>;
    login(email: string, password: string, meta?: SessionMeta): Promise<AuthTokens>;
    refresh(refreshToken: string, meta?: SessionMeta): Promise<AuthTokens>;
    logout(refreshToken: string): Promise<void>;
    logoutAll(userId: string): Promise<void>;
    forgotPassword(email: string): Promise<void>;
    resetPassword(token: string, newPassword: string): Promise<void>;
    private issueSession;
    private signAccessToken;
    private generateRefreshToken;
    private hashToken;
    private refreshExpiresAt;
    private parseDurationMs;
}
