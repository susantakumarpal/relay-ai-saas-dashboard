import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { generate } from "../../lib/ai";
beforeEach(() => {
  vi.stubEnv("GEMINI_API_KEY", "dummy-test-only");
  vi.stubEnv("GEMINI_MODEL", "");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
function mock(finishReason = "STOP", status = 200) {
  const fetcher = vi.fn(async (_url: string, _options: RequestInit) =>
    Response.json(
      {
        candidates: [
          {
            finishReason,
            content: {
              parts: [
                { thought: true, text: "hidden" },
                { text: "Hi" },
                { text: " agent" },
              ],
            },
          },
        ],
      },
      { status },
    ),
  );
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}
it("sends only the saved issue and uses a server header", async () => {
  const f = mock();
  expect(await generate("Help", "Message")).toBe("Hi agent");
  const [url, opt] = f.mock.calls[0];
  expect(url).toBe(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
  );
  expect(opt.headers).toHaveProperty("x-goog-api-key", "dummy-test-only");
  expect(opt.body).not.toContain("dummy-test-only");
  expect(JSON.parse(String(opt.body)).contents[0].parts[0].text).toBe(
    JSON.stringify({ subject: "Help", message: "Message" }),
  );
});
it("sends aggregate counts for the briefing", async () => {
  const f = mock();
  await generate("omit", '{"total":12}', true);
  const body = JSON.parse(String(f.mock.calls[0][1].body));
  expect(body.contents[0].parts[0].text).toBe('{"total":12}');
  expect(body.systemInstruction.parts[0].text).toContain("counts");
});
it("rejects incomplete generation", async () => {
  mock("MAX_TOKENS");
  await expect(generate("a", "b")).rejects.toThrow("incomplete");
});
it("handles quota", async () => {
  mock("STOP", 429);
  await expect(generate("a", "b")).rejects.toThrow("quota");
});
it("never calls a provider without a key", async () => {
  const f = mock();
  vi.stubEnv("GEMINI_API_KEY", "");
  await expect(generate("a", "b")).rejects.toThrow("missing key");
  expect(f).not.toHaveBeenCalled();
});
