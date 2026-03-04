export function detectLanguage(text: string): 'ta' | 'en' {
  // Simple heuristic for Tamil characters
  const tamilPattern = /[\u0B80-\u0BFF]/;
  return tamilPattern.test(text) ? 'ta' : 'en';
}
