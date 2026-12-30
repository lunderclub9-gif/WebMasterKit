import Papa from 'papaparse';
import type { ToolResult } from './types';

export const CSV_EXAMPLE = `id,name,category,notes
1,JSON Formatter,Developer,"Formats, validates, and minifies"
2,Slug Generator,Text,"Handles French accents like café and résumé"
3,Robots.txt,SEO,"Line one
Line two inside quotes"`;

export interface CsvToJsonOptions {
  hasHeader: boolean;
  delimiter?: string;
}

export function csvToJson(input: string, options: CsvToJsonOptions = { hasHeader: true }): ToolResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Please enter CSV content to convert.' };
  }
  const result = Papa.parse<Record<string, unknown> | string[]>(input, {
    header: options.hasHeader,
    skipEmptyLines: 'greedy',
    delimiter: options.delimiter || '',
  });

  if (result.errors.length > 0) {
    const first = result.errors[0];
    const rowInfo = typeof first.row === 'number' ? ` (row ${first.row + 1})` : '';
    return {
      ok: false,
      output: '',
      error: `CSV parsing error${rowInfo}: ${first.message}`,
      errorLine: typeof first.row === 'number' ? first.row + 1 : undefined,
    };
  }

  const output = JSON.stringify(result.data, null, 2);
  return {
    ok: true,
    output,
    stats: {
      rows: result.data.length,
      detectedDelimiter: result.meta.delimiter || ',',
    },
  };
}

export function jsonToCsv(input: string, options: { header?: boolean; delimiter?: string } = {}): ToolResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Please enter a JSON array to convert to CSV.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    return { ok: false, output: '', error: `Invalid JSON input: ${msg}` };
  }

  if (!Array.isArray(parsed)) {
    return { ok: false, output: '', error: 'JSON input must be an array of objects or arrays.' };
  }
  if (parsed.length === 0) {
    return { ok: true, output: '', stats: { rows: 0 } };
  }

  try {
    const output = Papa.unparse(parsed as unknown[], {
      header: options.header ?? true,
      delimiter: options.delimiter || ',',
      quotes: false,
      newline: '\n',
    });
    return {
      ok: true,
      output,
      stats: { rows: parsed.length },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to convert JSON to CSV.';
    return { ok: false, output: '', error: msg };
  }
}
