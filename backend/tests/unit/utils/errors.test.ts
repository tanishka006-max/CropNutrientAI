import { describe, it, expect } from "vitest";
import {
  AppError,
  ValidationError,
  UnauthorizedError,
  NotFoundError,
} from "../../../src/utils/errors";

describe("errors", () => {
  it("creates typed errors with codes", () => {
    const err = new ValidationError("bad input");
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe("VALIDATION_ERROR");
  });

  it("creates unauthorized error", () => {
    expect(new UnauthorizedError().statusCode).toBe(401);
  });

  it("creates not found error", () => {
    expect(new NotFoundError("x").message).toBe("x");
  });

  it("AppError carries details", () => {
    const err = new AppError(500, "INTERNAL", "fail", { foo: "bar" });
    expect(err.details).toEqual({ foo: "bar" });
  });
});
