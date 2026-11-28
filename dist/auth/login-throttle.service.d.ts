import { ConfigService } from "@nestjs/config";
export declare class LoginThrottleService {
    private readonly logger;
    private readonly attempts;
    private readonly secret;
    constructor(config: ConfigService);
    now(): number;
    normalize(email: string): string;
    key(email: string): string;
    check(email: string): {
        allowed: boolean;
        retryAfterSeconds: number;
    };
    recordFailure(email: string): void;
    recordSuccess(email: string): void;
    private pruneIfNeeded;
}
