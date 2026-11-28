import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Observable, catchError, tap } from "rxjs";
import { LoginThrottleService } from "./login-throttle.service.js";

@Injectable()
export class LoginThrottleInterceptor implements NestInterceptor {
  constructor(private readonly throttle: LoginThrottleService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const email = this.throttle.normalize(req?.body?.email ?? "");

    return next.handle().pipe(
      tap(() => {
        if (email) this.throttle.recordSuccess(email);
      }),
      catchError((err) => {
        if (email && (err?.status === 401 || err?.status === 403)) {
          this.throttle.recordFailure(email);
        }
        throw err;
      }),
    );
  }
}