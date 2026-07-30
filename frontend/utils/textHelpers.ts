const DEVANAGARI_REGEX = /[\u0900-\u097F]/;

export function containsHindi(text: string): boolean {
  return DEVANAGARI_REGEX.test(text);
}

export function getContentFont(text: string, isBold: boolean = false): string {
  if (containsHindi(text)) {
    return isBold ? "font-hindi-bold" : "font-hindi";
  }
  return isBold ? "font-serif-display" : "font-serif";
}