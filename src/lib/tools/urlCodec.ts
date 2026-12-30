import type { ToolResult } from './types';

export const URL_EXAMPLE = 'https://example.com/search?q=outils web gratuits&lang=fr&note=café résumé';

export function encodeUrlValue(input: string, mode: 'component' | 'full' = 'component'): ToolResult {
  if (!input.length) {
    return { ok: false, output: '', error: 'Please enter text or a URL to encode.' };
  }
  try {
    const output = mode === 'full' ? encodeURI(input) : encodeURIComponent(input);
    return {
      ok: true,
      output,
      stats: {
        inputLength: input.length,
        outputLength: output.length,
      },
    };
  } catch {
    return {
      ok: false,
      output: '',
      error: 'Input contains a malformed Unicode surrogate pair and could not be encoded.',
    };
  }
}

export function decodeUrlValue(input: string, mode: 'component' | 'full' = 'component'): ToolResult {
  if (!input.length) {
    return { ok: false, output: '', error: 'Please enter an encoded URL or component to decode.' };
  }
  try {
    const output = mode === 'full' ? decodeURI(input) : decodeURIComponent(input);
    return {
      ok: true,
      output,
      stats: {
        inputLength: input.length,
        outputLength: output.length,
      },
    };
  } catch {
    return {
      ok: false,
      output: '',
      error:
        'Malformed percent-encoding detected. Make sure every % is followed by two hexadecimal digits (for example, %20 or %C3%A9).',
    };
  }
}
