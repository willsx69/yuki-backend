var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { LoginThrottleService } from "./login-throttle.service.js";
let LoginThrottleGuard = class LoginThrottleGuard {
    throttle;
    constructor(throttle) {
        this.throttle = throttle;
    }
    canActivate(context) {
        const req = context.switchToHttp().getRequest();
        const email = this.throttle.normalize(req?.body?.email ?? "");
        if (!email)
            return true;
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
};
LoginThrottleGuard = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [LoginThrottleService])
], LoginThrottleGuard);
export { LoginThrottleGuard };
//# sourceMappingURL=login-throttle.guard.js.map