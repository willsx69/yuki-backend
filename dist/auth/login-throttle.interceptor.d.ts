import { CallHandler, ExecutionContext, NestInterceptor } from "@nestjs/common";
import { Observable } from "rxjs";
import { LoginThrottleService } from "./login-throttle.service.js";
export declare class LoginThrottleInterceptor implements NestInterceptor {
    private readonly throttle;
    constructor(throttle: LoginThrottleService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
}
