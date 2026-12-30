import { CORE_SCHEMA, dump, load } from 'js-yaml';
import type { ToolResult } from './types';

export const YAML_EXAMPLE = `site:
  name: WebMasterKit
  free: true
  languages:
    - en
    - fr
    - ar
  privacy:
    localProcessing: true
    uploadsRequired: false`;

export function yamlToJson(input: string, indent = 2): ToolResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Please enter YAML content to convert.' };
  }
  try {
    const parsed = load(input, { schema: CORE_SCHEMA });
    const output = JSON.stringify(parsed ?? null, null, indent);
    return {
      ok: true,
      output,
      stats: { lines: output.split('\n').length },
    };
  } catch (err) {
    const yamlErr = err as { message?: string; mark?: { line?: number; column?: number } };
    const line = typeof yamlErr.mark?.line === 'number' ? yamlErr.mark.line + 1 : undefined;
    const column = typeof yamlErr.mark?.column === 'number' ? yamlErr.mark.column + 1 : undefined;
    const msg = yamlErr.message ?? 'Invalid YAML syntax.';
    return {
      ok: false,
      output: '',
      error: line ? `YAML error on line ${line}, column ${column ?? 1}: ${msg.split('\n')[0]}` : msg,
      errorLine: line,
      errorColumn: column,
    };
  }
}

export function jsonToYaml(input: string, indent = 2): ToolResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Please enter JSON content to convert.' };
  }
  try {
    const parsed: unknown = JSON.parse(input);
    const output = dump(parsed, {
      indent,
      lineWidth: 120,
      noRefs: true,
      sortKeys: false,
    });
    return {
      ok: true,
      output,
      stats: { lines: output.trimEnd().split('\n').length },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    return { ok: false, output: '', error: `Invalid JSON input: ${msg}` };
  }
}
