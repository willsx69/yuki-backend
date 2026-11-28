import { AuthService } from "./auth.service.js";
import { RegisterDto } from "./dto/register.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { RefreshTokenDto } from "./dto/refresh-token.dto.js";
import { LogoutDto } from "./dto/logout.dto.js";
import { ForgotPasswordDto } from "./dto/forgot-password.dto.js";
import { ResetPasswordDto } from "./dto/reset-password.dto.js";
export declare class AuthController {
    private auth;
    constructor(auth: AuthService);
    register(dto: RegisterDto, req: any): Promise<import("./auth.service.js").AuthTokens>;
    login(dto: LoginDto, req: any): Promise<import("./auth.service.js").AuthTokens>;
    refresh(dto: RefreshTokenDto, req: any): Promise<import("./auth.service.js").AuthTokens>;
    logout(dto: LogoutDto): Promise<{
        success: boolean;
    }>;
    logoutAll(req: any): Promise<{
        success: boolean;
    }>;
    me(req: any): {
        userId: any;
        email: any;
    };
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        success: boolean;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        success: boolean;
    }>;
    private meta;
}
