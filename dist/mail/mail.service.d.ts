import { ConfigService } from "@nestjs/config";
export declare class MailService {
    private readonly logger;
    private readonly resend;
    private readonly from;
    private readonly frontendUrl;
    constructor(config: ConfigService);
    get frontendBaseUrl(): string;
    sendPasswordResetEmail(to: string, token: string): Promise<void>;
}
