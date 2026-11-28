import { CanActivate, ExecutionContext } from "@nestjs/common";
import { LoginThrottleService } from "./login-throttle.service.js";
export declare class LoginThrottleGuard implements CanActivate {
    private readonly throttle;
    constructor(throttle: LoginThrottleService);
    canActivate(context: ExecutionContext): boolean;
}
