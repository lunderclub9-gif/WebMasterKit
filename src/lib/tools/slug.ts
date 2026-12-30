export interface SlugOptions {
  separator: '-' | '_';
  lowercase: boolean;
  maxLength?: number;
}

export const SLUG_EXAMPLE = "Guide complet d'optimisation SEO : Balises méta, café & performance en 2026 !";

const EXTRA_MAP: Record<string, string> = {
  œ: 'oe',
  Œ: 'oe',
  æ: 'ae',
  Æ: 'ae',
  ß: 'ss',
  ø: 'o',
  Ø: 'o',
  đ: 'd',
  Đ: 'd',
  ł: 'l',
  Ł: 'l',
  '&': ' and ',
};

export function generateSlug(
  input: string,
  options: SlugOptions = { separator: '-', lowercase: true }
): string {
  if (!input.trim()) return '';
  const sep = options.separator === '_' ? '_' : '-';

  let text = input
    .split('')
    .map((ch) => EXTRA_MAP[ch] ?? ch)
    .join('');

  // Normalize accents (French, Spanish, German, etc.) to plain ASCII base characters
  text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Replace apostrophes and non-alphanumeric separators cleanly
  text = text
    .replace(/['’‘]/g, sep)
    .replace(/[^a-zA-Z0-9]+/g, sep);

  const escapedSep = sep === '-' ? '-' : '_';
  const collapseRe = new RegExp(`${escapedSep}{2,}`, 'g');
  const trimRe = new RegExp(`^${escapedSep}+|${escapedSep}+$`, 'g');
  text = text.replace(collapseRe, sep).replace(trimRe, '');

  if (options.lowercase) {
    text = text.toLowerCase();
  }

  if (options.maxLength && options.maxLength > 0 && text.length > options.maxLength) {
    text = text.slice(0, options.maxLength).replace(trimRe, '');
  }

  return text;
}
