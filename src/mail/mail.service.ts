import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Resend } from "resend";

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend | null;
  private readonly from: string;
  private readonly frontendUrl: string;

  constructor(config: ConfigService) {
    const apiKey = config.get<string>("RESEND_API_KEY");
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.from = config.get<string>("MAIL_FROM") || "Yuki <no-reply@yuki.app>";
    this.frontendUrl = config.get<string>("FRONTEND_URL") || "http://localhost:3000";
  }

  get frontendBaseUrl(): string {
    return this.frontendUrl;
  }

  async sendPasswordResetEmail(to: string, token: string): Promise<void> {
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
    } catch (err) {
      this.logger.error("Falha ao enviar e-mail de recuperação de senha", err as any);
      throw err;
    }
  }
}