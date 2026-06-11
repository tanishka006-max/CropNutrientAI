import nodemailer from "nodemailer";
import { getEnv } from "../config/app-config";
import { logger } from "../config/logger";

export class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  private getTransporter(): nodemailer.Transporter | null {
    const env = getEnv();
    if (!env.SMTP_HOST) return null;
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT ?? 587,
        secure: false,
        auth:
          env.SMTP_USER && env.SMTP_PASS
            ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
            : undefined,
      });
    }
    return this.transporter;
  }

  async sendMail(to: string, subject: string, html: string): Promise<void> {
    const transporter = this.getTransporter();
    if (!transporter) {
      logger.warn({ to, subject }, "Email skipped — SMTP not configured");
      return;
    }
    await transporter.sendMail({
      from: getEnv().EMAIL_FROM,
      to,
      subject,
      html,
    });
  }

  async sendAnalysisComplete(
    to: string,
    name: string,
    analysisId: string,
    deficiency: string,
  ): Promise<void> {
    await this.sendMail(
      to,
      "CropNutrient AI — Analysis Complete",
      `<p>Hello ${name},</p>
       <p>Your crop analysis <strong>${analysisId}</strong> is complete.</p>
       <p>Primary result: <strong>${deficiency}</strong></p>
       <p>Log in to view the full report and recommendations.</p>`,
    );
  }

  async sendPasswordReset(to: string, resetUrl: string): Promise<void> {
    await this.sendMail(
      to,
      "CropNutrient AI — Reset Password",
      `<p>Click the link below to reset your password (valid for 1 hour):</p>
       <p><a href="${resetUrl}">${resetUrl}</a></p>`,
    );
  }
}

export const emailService = new EmailService();
