import { franc } from "franc";

export function detectLanguage(text: string): "ta" | "en" {

  if (!text || text.trim().length < 3) return "en";

  const lang = franc(text);

  if (lang === "tam") return "ta";

  return "en";
}