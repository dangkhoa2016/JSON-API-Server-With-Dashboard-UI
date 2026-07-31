import { afterEach, describe, expect, it, vi } from "vitest";
import { trpcClient } from "../../providers/trpc";
import { getAuthToken } from "../../lib/authToken";

vi.mock("../../lib/authToken", () => ({ getAuthToken: vi.fn() }));

afterEach(() => vi.unstubAllGlobals());

describe("tRPC application authentication", () => {
  it.each(["session-token", null])("sends only the application session header when available: %s", async token => {
    vi.mocked(getAuthToken).mockReturnValue(token);
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify([{ result: { data: { json: { ok: true } } } }]), {
          headers: { "Content-Type": "application/json" },
        })
    );
    vi.stubGlobal("fetch", fetchMock);
    await trpcClient.query("admin.auth.verify");
    expect(fetchMock).toHaveBeenCalledOnce();
    const init = (fetchMock.mock.calls as unknown as [unknown, RequestInit][])[0][1];
    const headers = new Headers(init.headers);
    expect(headers.get("X-Dashboard-Session")).toBe(token);
    expect(headers.has("Authorization")).toBe(false);
    expect(init.credentials).toBe("include");
  });
});
