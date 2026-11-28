import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { JwtStrategy } from "./jwt.strategy.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import { LoginThrottleGuard } from "./login-throttle.guard.js";
import { LoginThrottleInterceptor } from "./login-throttle.interceptor.js";
import { LoginThrottleService } from "./login-throttle.service.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { MailModule } from "../mail/mail.module.js";

@Module({
  imports: [
    PrismaModule,
    MailModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get("JWT_SECRET") as string,
        signOptions: { expiresIn: "15m" },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, JwtAuthGuard, LoginThrottleGuard, LoginThrottleInterceptor, LoginThrottleService],
  exports: [AuthService, JwtAuthGuard],
})
export class AuthModule {}