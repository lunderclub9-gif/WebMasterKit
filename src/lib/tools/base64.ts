import type { ToolResult } from './types';

export const BASE64_EXAMPLE = 'WebMasterKit — Outils gratuits pour le web & SEO (café, naïve, العربية)';

export function encodeBase64(input: string): ToolResult {
  if (input.length === 0) {
    return { ok: false, output: '', error: 'Please enter text to encode to Base64.' };
  }
  try {
    const bytes = new TextEncoder().encode(input);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const sub = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...sub);
    }
    const output = btoa(binary);
    return {
      ok: true,
      output,
      stats: {
        inputBytes: bytes.length,
        outputChars: output.length,
      },
    };
  } catch {
    return { ok: false, output: '', error: 'Unable to encode input as UTF-8 Base64.' };
  }
}

export function decodeBase64(input: string): ToolResult {
  const cleaned = input.replace(/\s+/g, '');
  if (!cleaned) {
    return { ok: false, output: '', error: 'Please enter a Base64 string to decode.' };
  }
  // Normalize URL-safe Base64 variants while rejecting malformed characters.
  const normalized = cleaned.replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized) || normalized.length % 4 === 1) {
    return {
      ok: false,
      output: '',
      error: 'Invalid Base64 format. Check for illegal characters or missing padding (=).',
    };
  }
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  try {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const output = decoder.decode(bytes);
    return {
      ok: true,
      output,
      stats: {
        decodedBytes: bytes.length,
        characters: output.length,
      },
    };
  } catch {
    return {
      ok: false,
      output: '',
      error: 'The decoded bytes are not valid UTF-8 text. Verify your Base64 input.',
    };
  }
}
