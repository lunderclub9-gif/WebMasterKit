import type { ToolResult } from './types';

export const JSON_EXAMPLE = `{
  "product": "WebMasterKit",
  "free": true,
  "version": 1,
  "categories": ["seo", "developer", "converters", "text"],
  "privacy": {
    "localProcessing": true,
    "accountRequired": false
  }
}`;

function extractLineCol(input: string, message: string): { line?: number; column?: number } {
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Math.min(Number(posMatch[1]), input.length);
    const slice = input.slice(0, pos);
    const lines = slice.split(/\r?\n/);
    return {
      line: lines.length,
      column: lines[lines.length - 1].length + 1,
    };
  }
  const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return {
      line: Number(lineColMatch[1]),
      column: Number(lineColMatch[2]),
    };
  }
  return {};
}

export function parseJsonWithDetails(input: string): { ok: true; value: unknown } | { ok: false; error: string; errorLine?: number; errorColumn?: number } {
  if (!input.trim()) {
    return { ok: false, error: 'Please enter JSON content to process.' };
  }
  try {
    const value: unknown = JSON.parse(input);
    return { ok: true, value };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    const { line, column } = extractLineCol(input, rawMsg);
    const location = line && column ? ` (Line ${line}, Column ${column})` : '';
    return {
      ok: false,
      error: `Invalid JSON syntax${location}: ${rawMsg}`,
      errorLine: line,
      errorColumn: column,
    };
  }
}

export function formatJson(input: string, indent: number | 'tab' = 2): ToolResult {
  const parsed = parseJsonWithDetails(input);
  if (!parsed.ok) return { ok: false, output: '', error: parsed.error, errorLine: parsed.errorLine, errorColumn: parsed.errorColumn };
  const space = indent === 'tab' ? '\t' : indent;
  const output = JSON.stringify(parsed.value, null, space);
  return {
    ok: true,
    output,
    stats: {
      characters: output.length,
      lines: output.split('\n').length,
      rootType: Array.isArray(parsed.value) ? 'array' : typeof parsed.value,
    },
  };
}

export function minifyJson(input: string): ToolResult {
  const parsed = parseJsonWithDetails(input);
  if (!parsed.ok) return { ok: false, output: '', error: parsed.error, errorLine: parsed.errorLine, errorColumn: parsed.errorColumn };
  const output = JSON.stringify(parsed.value);
  return {
    ok: true,
    output,
    stats: {
      originalBytes: new TextEncoder().encode(input).length,
      minifiedBytes: new TextEncoder().encode(output).length,
    },
  };
}

export function validateJson(input: string): ToolResult {
  const parsed = parseJsonWithDetails(input);
  if (!parsed.ok) return { ok: false, output: '', error: parsed.error, errorLine: parsed.errorLine, errorColumn: parsed.errorColumn };
  const rootType = parsed.value === null ? 'null' : Array.isArray(parsed.value) ? 'array' : typeof parsed.value;
  return {
    ok: true,
    output: `Valid JSON (${rootType}).`,
    stats: { rootType },
  };
}
