import { describe, it, expect, vi } from "vitest";
import { sendSuccess, sendPaginated } from "../../../src/utils/response";

describe("response helpers", () => {
  it("sendSuccess formats ApiResponse", () => {
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    sendSuccess({ status } as never, { id: "1" }, "OK", 201);
    expect(status).toHaveBeenCalledWith(201);
    expect(json).toHaveBeenCalledWith({
      success: true,
      message: "OK",
      data: { id: "1" },
    });
  });

  it("sendPaginated includes pagination fields", () => {
    const json = vi.fn();
    sendPaginated({ status: vi.fn().mockReturnValue({ json }) } as never, {
      data: [],
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 0,
    });
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, total: 0, page: 1 }),
    );
  });
});
