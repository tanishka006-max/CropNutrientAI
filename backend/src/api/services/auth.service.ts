import { createHash, randomBytes } from "crypto";
import { prisma } from "../../config/database";
import { hashPassword, verifyPassword } from "../../utils/password";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getAccessTokenExpiresInSeconds,
} from "../../utils/tokens";
import { ConflictError, NotFoundError, UnauthorizedError } from "../../utils/errors";
import { redisService } from "../../integrations/redis.service";
import { emailService } from "../../integrations/email.service";
import { toUserDto } from "./user.mapper";
import type { RegisterData, AuthTokens, User } from "../../types/auth.types";
import type { JwtPayload } from "../../utils/tokens";

export class AuthService {
  async register(data: RegisterData): Promise<{ user: User; tokens: AuthTokens }> {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new ConflictError("Email already registered");

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash,
        role: data.role,
        phone: data.phone,
        location: data.location,
        preferredLanguage: data.preferredLanguage ?? "en",
      },
    });

    return this.issueTokens(user.id, user.role);
  }

  async login(email: string, password: string): Promise<{ user: User; tokens: AuthTokens }> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedError("Invalid email or password");
    }
    return this.issueTokens(user.id, user.role);
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    let payload: JwtPayload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError("Invalid refresh token");
    }

    const blacklisted = await redisService.get(`token:blacklist:${refreshToken}`);
    if (blacklisted) throw new UnauthorizedError("Refresh token revoked");

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) throw new UnauthorizedError("User not found");

    return this.buildTokens(user.id, user.role);
  }

  async logout(accessToken: string, refreshToken?: string): Promise<void> {
    const ttl = 7 * 24 * 3600;
    await redisService.blacklistToken(accessToken, getAccessTokenExpiresInSeconds());
    if (refreshToken) {
      await redisService.blacklistToken(refreshToken, ttl);
    }
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return;

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 3600 * 1000),
      },
    });

    const resetUrl = `${process.env.CORS_ORIGIN ?? "http://localhost:3000"}/reset-password?token=${token}`;
    await emailService.sendPasswordReset(email, resetUrl);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const reset = await prisma.passwordReset.findFirst({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
    });
    if (!reset) throw new UnauthorizedError("Invalid or expired reset token");

    await prisma.$transaction([
      prisma.user.update({
        where: { id: reset.userId },
        data: { passwordHash: await hashPassword(newPassword) },
      }),
      prisma.passwordReset.update({
        where: { id: reset.id },
        data: { usedAt: new Date() },
      }),
    ]);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError("User not found");
    if (!(await verifyPassword(currentPassword, user.passwordHash))) {
      throw new UnauthorizedError("Current password is incorrect");
    }
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(newPassword) },
    });
  }

  async getProfile(userId: string): Promise<User> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError("User not found");
    return toUserDto(user);
  }

  private async issueTokens(
    userId: string,
    role: JwtPayload["role"],
  ): Promise<{ user: User; tokens: AuthTokens }> {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const tokens = this.buildTokens(userId, role);
    return { user: toUserDto(user), tokens };
  }

  private buildTokens(userId: string, role: JwtPayload["role"]): AuthTokens {
    const payload: JwtPayload = { userId, role };
    return {
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
      expiresIn: getAccessTokenExpiresInSeconds(),
    };
  }
}

export const authService = new AuthService();
