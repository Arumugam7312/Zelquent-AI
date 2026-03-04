export function isImageGenerationPrompt(text: string): boolean {
  const lower = text.toLowerCase();
  return lower.includes('generate image') || 
         lower.includes('generated image') ||
         lower.includes('create image') || 
         lower.includes('make an image') ||
         lower.includes('image of') ||
         lower.includes('draw') || 
         lower.includes('paint') ||
         lower.includes('show me an image of') ||
         lower.includes('visualize');
}

export function extractImagePrompt(text: string): string {
  const lower = text.toLowerCase();
  const prefixes = [
    'generate image of', 
    'generate image', 
    'generated image for',
    'generated image of',
    'create image of', 
    'create image', 
    'draw an image of', 
    'draw', 
    'paint an image of', 
    'paint',
    'show me an image of',
    'make an image of',
    'make an image',
    'image of',
    'visualize'
  ];
  
  // Remove common punctuation at the start/end
  let cleanText = text.replace(/^[:\s,]+|[:\s,]+$/g, '');
  
  for (const prefix of prefixes) {
    if (lower.startsWith(prefix)) {
      let prompt = text.slice(prefix.length).trim();
      // Remove leading colons or "for" or "of" if they remain
      prompt = prompt.replace(/^[:\s,]+|[:\s,]+$/g, '');
      if (prompt.toLowerCase().startsWith('of ')) prompt = prompt.slice(3).trim();
      if (prompt.toLowerCase().startsWith('for ')) prompt = prompt.slice(4).trim();
      return prompt;
    }
  }
  
  return cleanText;
}

export function getPollinationsUrl(prompt: string): string {
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&model=flux`;
}
