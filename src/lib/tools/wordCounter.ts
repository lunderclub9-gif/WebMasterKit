export interface WordCountStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
  readingTimeLabel: string;
}

export const WORD_COUNTER_EXAMPLE = `WebMasterKit gives developers, site owners, and creators fast tools that run directly in the browser.

Because every calculation happens locally, your text and structured files never need to be uploaded to a remote server. Use it for SEO titles, clean URLs, quick conversions, or drafting clear documentation.`;

export function countTextStats(input: string): WordCountStats {
  const characters = input.length;
  const charactersNoSpaces = input.replace(/\s+/g, '').length;
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      words: 0,
      characters,
      charactersNoSpaces,
      sentences: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
      readingTimeLabel: '0 sec',
    };
  }

  // Split words across whitespace while preserving Unicode letters/digits (EN/FR/AR)
  const words = trimmed.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;

  const paragraphs = trimmed
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  // Reasonable sentence estimation handling '.', '!', '?', and Arabic '؟'
  const sentenceMatches = trimmed.match(/[^.!?؟\n]+(?:[.!?؟]+|$)/g) ?? [];
  const sentences = sentenceMatches.filter((s) => /[\p{L}\p{N}]/u.test(s)).length;

  const wordsPerMinute = 200;
  const totalSeconds = Math.ceil((words / wordsPerMinute) * 60);
  const readingTimeMinutes = Math.ceil(words / wordsPerMinute);
  const readingTimeLabel =
    totalSeconds < 60
      ? `${Math.max(1, totalSeconds)} sec`
      : totalSeconds % 60 === 0
        ? `${totalSeconds / 60} min`
        : `${Math.floor(totalSeconds / 60)} min ${totalSeconds % 60} sec`;

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTimeMinutes,
    readingTimeLabel,
  };
}
