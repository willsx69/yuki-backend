var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Post, Get, UseGuards, UseInterceptors, Request, HttpCode } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { AuthService } from "./auth.service.js";
import { RegisterDto } from "./dto/register.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { RefreshTokenDto } from "./dto/refresh-token.dto.js";
import { LogoutDto } from "./dto/logout.dto.js";
import { ForgotPasswordDto } from "./dto/forgot-password.dto.js";
import { ResetPasswordDto } from "./dto/reset-password.dto.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import { LoginThrottleGuard } from "./login-throttle.guard.js";
import { LoginThrottleInterceptor } from "./login-throttle.interceptor.js";
let AuthController = class AuthController {
    auth;
    constructor(auth) {
        this.auth = auth;
    }
    register(dto, req) {
        return this.auth.register(dto.name, dto.email, dto.password, this.meta(req));
    }
    login(dto, req) {
        return this.auth.login(dto.email, dto.password, this.meta(req));
    }
    refresh(dto, req) {
        return this.auth.refresh(dto.refreshToken, this.meta(req));
    }
    logout(dto) {
        return this.auth.logout(dto.refreshToken).then(() => ({ success: true }));
    }
    logoutAll(req) {
        return this.auth.logoutAll(req.user.sub).then(() => ({ success: true }));
    }
    me(req) {
        return { userId: req.user.sub, email: req.user.email };
    }
    async forgotPassword(dto) {
        await this.auth.forgotPassword(dto.email);
        return { success: true };
    }
    async resetPassword(dto) {
        await this.auth.resetPassword(dto.token, dto.password);
        return { success: true };
    }
    meta(req) {
        return {
            userAgent: req?.headers?.["user-agent"],
            ipAddress: req?.ip || req?.headers?.["x-forwarded-for"],
        };
    }
};
__decorate([
    Post("register"),
    Throttle({ default: { limit: 5, ttl: 60000 } }),
    __param(0, Body()),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RegisterDto, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "register", null);
__decorate([
    Post("login"),
    HttpCode(200),
    Throttle({ default: { limit: 5, ttl: 60000 } }),
    UseGuards(LoginThrottleGuard),
    UseInterceptors(LoginThrottleInterceptor),
    __param(0, Body()),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LoginDto, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "login", null);
__decorate([
    Post("refresh"),
    HttpCode(200),
    Throttle({ default: { limit: 20, ttl: 60000 } }),
    __param(0, Body()),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RefreshTokenDto, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "refresh", null);
__decorate([
    Post("logout"),
    HttpCode(200),
    Throttle({ default: { limit: 20, ttl: 60000 } }),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LogoutDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "logout", null);
__decorate([
    Post("logout-all"),
    HttpCode(200),
    UseGuards(JwtAuthGuard),
    Throttle({ default: { limit: 10, ttl: 60000 } }),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "logoutAll", null);
__decorate([
    Get("me"),
    UseGuards(JwtAuthGuard),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "me", null);
__decorate([
    Post("forgot-password"),
    HttpCode(200),
    Throttle({ default: { limit: 5, ttl: 60000 } }),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ForgotPasswordDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "forgotPassword", null);
__decorate([
    Post("reset-password"),
    HttpCode(200),
    Throttle({ default: { limit: 5, ttl: 60000 } }),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ResetPasswordDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resetPassword", null);
AuthController = __decorate([
    Controller("auth"),
    __metadata("design:paramtypes", [AuthService])
], AuthController);
export { AuthController };
//# sourceMappingURL=auth.controller.js.map