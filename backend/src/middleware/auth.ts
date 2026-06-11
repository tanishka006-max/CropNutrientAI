import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken, type JwtPayload } from "../utils/tokens";
import { UnauthorizedError, ForbiddenError } from "../utils/errors";
import { getRedis } from "../config/redis";
import type { UserRole } from "../types/auth.types";

export type AuthenticatedRequest = Request & { user: JwtPayload };

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new UnauthorizedError("Missing or invalid authorization header");
    }
    const token = header.slice(7);

    try {
      const redis = getRedis();
      const blacklisted = await redis.get(`token:blacklist:${token}`);
      if (blacklisted) {
        throw new UnauthorizedError("Token has been revoked");
      }
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        throw err;
      }
      // Allow JWT verification when Redis is temporarily unavailable (dev)
    }
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      next(err);
      return;
    }
    next(new UnauthorizedError("Invalid or expired token"));
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user) {
      next(new UnauthorizedError());
      return;
    }
    if (!roles.includes(user.role)) {
      next(new ForbiddenError("Insufficient permissions"));
      return;
    }
    next();
  };
}
