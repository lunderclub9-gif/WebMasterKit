import type { ToolResult } from './types';

export const ENTITIES_EXAMPLE = '<div class="notice">5 < 10 & "café" — © 2026 WebMasterKit™</div>';

const NAMED_TO_CHAR: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  copy: '©',
  reg: '®',
  trade: '™',
  euro: '€',
  pound: '£',
  yen: '¥',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  laquo: '«',
  raquo: '»',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  eacute: 'é',
  egrave: 'è',
  ecirc: 'ê',
  agrave: 'à',
  ccedil: 'ç',
  ocirc: 'ô',
  ucirc: 'û',
  iuml: 'ï',
};

const CHAR_TO_NAMED: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '\u00a0': '&nbsp;',
  '©': '&copy;',
  '®': '&reg;',
  '™': '&trade;',
  '€': '&euro;',
  '—': '&mdash;',
  '–': '&ndash;',
  '…': '&hellip;',
  '«': '&laquo;',
  '»': '&raquo;',
};

export function encodeHtmlEntities(input: string, encodeNonAscii = false): ToolResult {
  if (!input.length) {
    return { ok: false, output: '', error: 'Please enter text to encode into HTML entities.' };
  }
  let output = '';
  for (const ch of input) {
    const named = CHAR_TO_NAMED[ch];
    if (named) {
      output += named;
    } else {
      const code = ch.codePointAt(0) ?? 0;
      if (encodeNonAscii && code > 127) {
        output += `&#${code};`;
      } else {
        output += ch;
      }
    }
  }
  return {
    ok: true,
    output,
    stats: {
      inputLength: input.length,
      outputLength: output.length,
    },
  };
}

export function decodeHtmlEntities(input: string): ToolResult {
  if (!input.length) {
    return { ok: false, output: '', error: 'Please enter HTML entities to decode.' };
  }
  const output = input.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (full, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const cp = parseInt(entity.slice(2), 16);
      if (cp >= 0 && cp <= 0x10ffff) return String.fromCodePoint(cp);
      return full;
    }
    if (entity.startsWith('#')) {
      const cp = parseInt(entity.slice(1), 10);
      if (cp >= 0 && cp <= 0x10ffff) return String.fromCodePoint(cp);
      return full;
    }
    return NAMED_TO_CHAR[entity] ?? NAMED_TO_CHAR[entity.toLowerCase()] ?? full;
  });
  return {
    ok: true,
    output,
    stats: {
      inputLength: input.length,
      outputLength: output.length,
    },
  };
}
