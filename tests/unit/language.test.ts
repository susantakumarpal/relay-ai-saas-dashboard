import { it, expect } from "vitest";
import {
  instructions,
  preference,
  questionForModel,
  contextQuestions,
} from "../../lib/assistant";
it.each([
  "हिंदी में बताओ",
  "हिन्दी में बताओ",
  "कितने टिकट हैं? हिंदी में बताओ।",
  "Hindi mein batao",
  "Tell me in Hindi",
  "हिंदी में जवाब दो",
  "हिंदी में समझाओ",
  "हिंदी में",
  "हिंदी में ही बताओ",
])("explicit request %s", (q) => {
  expect(preference(q).language === "Hindi").toBe(true);
  expect(instructions(q)).not.toContain("Reply in English");
  expect(instructions(q)).toContain("देवनागरी");
});
it.each([
  "कितने टिकट हैं?",
  "Summarize tickets",
  "हिंदी में मत बताओ",
  "Hindi mein nahi, English mein batao",
  "Show Hindi tickets",
])("default %s", (q) => expect(preference(q).language === "Hindi").toBe(false));
it("keeps the original question through repeated language switches", () => {
  const q = "Which tickets are pending?";
  const turns = [{ q }];
  for (const language of [
    "Hindi",
    "English",
    "Odia",
    "Telugu",
    "Hindi",
    "French",
  ]) {
    const previous = contextQuestions(turns);
    expect(previous).toEqual([q]);
    expect(preference(language)).toEqual({ language, only: true });
    expect(questionForModel(language, previous)).toBe(q);
    turns.push({ q: language });
  }
  expect(instructions("अब कितने टिकट खुले हैं?")).toContain("English by default");
  expect(questionForModel("Hindi", [])).toBe("Summarize the saved queue.");
});
