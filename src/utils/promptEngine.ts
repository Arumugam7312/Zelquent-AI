// =========================
// IMAGE PROMPT DETECTION
// =========================

export function isImageGenerationPrompt(text: string): boolean {

  const lower = text.toLowerCase();

  const keywords = [
    "generate",
    "create",
    "make",
    "draw",
    "paint",
    "illustrate",
    "render",
    "visualize",
    "image",
    "picture",
    "photo",
    "art"
  ];

  return keywords.some(keyword => lower.includes(keyword));

}


// =========================
// EXTRACT IMAGE PROMPT
// =========================

export function extractImagePrompt(text: string): string {

  let prompt = text.toLowerCase();

  const removeWords = [
    "generate",
    "create",
    "make",
    "draw",
    "paint",
    "illustrate",
    "render",
    "visualize",
    "image",
    "picture",
    "photo",
    "art",
    "of"
  ];

  removeWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    prompt = prompt.replace(regex, "");
  });

  prompt = prompt.replace(/[.,:-]/g, "").trim();

  // 🚀 IMPORTANT: fallback if prompt becomes empty
  if (!prompt || prompt.length < 2) {
    prompt = "beautiful futuristic artwork";
  }

  return prompt;
}


// =========================
// IMAGE URL GENERATOR
// =========================

export function getPollinationsUrl(
  prompt: string,
  width: number = 1024,
  height: number = 1024
): string {

  const seed = Math.floor(Math.random() * 100000);

  const encodedPrompt = encodeURIComponent(prompt);

  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&model=flux&seed=${seed}&nologo=true`;

}