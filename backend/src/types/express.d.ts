import type { JwtPayload } from "../utils/tokens";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export {};
