var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MailService_1;
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Resend } from "resend";
let MailService = MailService_1 = class MailService {
    logger = new Logger(MailService_1.name);
    resend;
    from;
    frontendUrl;
    constructor(config) {
        const apiKey = config.get("RESEND_API_KEY");
        this.resend = apiKey ? new Resend(apiKey) : null;
        this.from = config.get("MAIL_FROM") || "Yuki <no-reply@yuki.app>";
        this.frontendUrl = config.get("FRONTEND_URL") || "http://localhost:3000";
    }
    get frontendBaseUrl() {
        return this.frontendUrl;
    }
    async sendPasswordResetEmail(to, token) {
        const resetUrl = `${this.frontendUrl.replace(/\/$/, "")}/redefinir-senha?token=${encodeURIComponent(token)}`;
        const html = `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Redefinição de senha — Yuki</h2>
        <p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>
        <p>Clique no link abaixo para criar uma nova senha. O link expira em 1 hora e só pode ser usado uma vez.</p>
        <p><a href="${resetUrl}">Redefinir minha senha</a></p>
        <p>Se você não solicitou essa alteração, ignore este e-mail — sua senha permanecerá a mesma.</p>
      </div>
    `.trim();
        if (!this.resend) {
            this.logger.warn("RESEND_API_KEY não configurada; e-mail de recuperação não enviado.");
            return;
        }
        try {
            await this.resend.emails.send({
                from: this.from,
                to,
                subject: "Redefinição de senha — Yuki",
                html,
            });
        }
        catch (err) {
            this.logger.error("Falha ao enviar e-mail de recuperação de senha", err);
            throw err;
        }
    }
};
MailService = MailService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], MailService);
export { MailService };
//# sourceMappingURL=mail.service.js.map