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

@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post("register")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  register(@Body() dto: RegisterDto, @Request() req: any) {
    return this.auth.register(dto.name, dto.email, dto.password, this.meta(req));
  }

  @Post("login")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseGuards(LoginThrottleGuard)
  @UseInterceptors(LoginThrottleInterceptor)
  login(@Body() dto: LoginDto, @Request() req: any) {
    return this.auth.login(dto.email, dto.password, this.meta(req));
  }

  @Post("refresh")
  @HttpCode(200)
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  refresh(@Body() dto: RefreshTokenDto, @Request() req: any) {
    return this.auth.refresh(dto.refreshToken, this.meta(req));
  }

  @Post("logout")
  @HttpCode(200)
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  logout(@Body() dto: LogoutDto) {
    return this.auth.logout(dto.refreshToken).then(() => ({ success: true }));
  }

  @Post("logout-all")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  logoutAll(@Request() req: any) {
    return this.auth.logoutAll(req.user.sub).then(() => ({ success: true }));
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@Request() req: any) {
    return { userId: req.user.sub, email: req.user.email };
  }

  @Post("forgot-password")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.auth.forgotPassword(dto.email);
    return { success: true };
  }

  @Post("reset-password")
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.auth.resetPassword(dto.token, dto.password);
    return { success: true };
  }

  private meta(req: any) {
    return {
      userAgent: req?.headers?.["user-agent"],
      ipAddress: req?.ip || req?.headers?.["x-forwarded-for"],
    };
  }
}
