import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { LoginThrottleService } from "./login-throttle.service.js";

@Injectable()
export class LoginThrottleGuard implements CanActivate {
  constructor(private readonly throttle: LoginThrottleService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const email = this.throttle.normalize(req?.body?.email ?? "");
    if (!email) return true;

    const result = this.throttle.check(email);
    if (!result.allowed) {
      const res = context.switchToHttp().getResponse();
      if (res && typeof res.setHeader === "function") {
        res.setHeader("Retry-After", String(result.retryAfterSeconds));
      }
      throw new HttpException("Muitas tentativas de login. Tente novamente mais tarde.", HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }
}