import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useMutation } from "./useMutation";
import { apiClient } from "../services";

afterEach(() => vi.restoreAllMocks());

describe("useMutation hook", () => {
  it.each([
    ["POST", "post"],
    ["PUT", "put"],
    ["DELETE", "delete"],
    ["PATCH", "request"],
  ] as const)("sends %s request and stores data", async (method, fn) => {
    const spy = vi.spyOn(apiClient, fn).mockResolvedValue({ ok: method } as never);
    const onSuccess = vi.fn();
    const { result } = renderHook(() =>
      useMutation<{ ok: string }, { id: number }>("/api/items", { method, onSuccess })
    );

    await act(async () => {
      await result.current.mutate({ id: 1 });
    });

    expect(spy).toHaveBeenCalled();
    expect(result.current.data).toEqual({ ok: method });
    expect(result.current.isLoading).toBe(false);
    expect(onSuccess).toHaveBeenCalledWith({ ok: method }, { id: 1 });
  });

  it("uses POST by default and endpoint override", async () => {
    const spy = vi.spyOn(apiClient, "post").mockResolvedValue("done" as never);
    const { result } = renderHook(() => useMutation<string, string>("/api/default"));
    await act(async () => {
      await result.current.mutate("payload", "/api/override");
    });
    expect(spy).toHaveBeenCalledWith("/api/override", "payload");
  });

  it.each([
    [new Error("Boom"), "Boom"],
    ["string failure", "An unknown error occurred"],
  ])("stores error and calls onError (%s)", async (thrown, message) => {
    vi.spyOn(apiClient, "post").mockRejectedValue(thrown);
    const onError = vi.fn();
    const { result } = renderHook(() => useMutation("/api/fail", { onError }));

    await act(async () => {
      await expect(result.current.mutate({})).rejects.toThrow(message);
    });

    expect(result.current.error).toBe(message);
    expect(onError).toHaveBeenCalled();

    act(() => result.current.reset());
    expect(result.current.error).toBeNull();
    expect(result.current.data).toBeNull();
  });
});
