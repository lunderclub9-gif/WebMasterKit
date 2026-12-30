import type { ToolResult } from './types';

export const CSS_EXAMPLE = `/* Base layout styles */
:root{--bg:#0b0b0e;--accent:#a62c40;}
body { background: var(--bg); color: #f2f1f4; margin: 0; font-family: "DM Sans", sans-serif; }
.card { border: 1px solid #272731; padding: 16px 24px; border-radius: 10px; }`;

export function minifyCss(input: string): ToolResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Please enter CSS rules to minify.' };
  }

  let out = '';
  let i = 0;
  let inString: string | null = null;
  let inComment = false;

  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];

    if (inComment) {
      if (ch === '*' && next === '/') {
        inComment = false;
        i += 2;
      } else {
        i += 1;
      }
      continue;
    }

    if (inString) {
      out += ch;
      if (ch === '\\' && next) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === inString) inString = null;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '*') {
      inComment = true;
      i += 2;
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (/\s/.test(ch)) {
      const prev = out[out.length - 1];
      let j = i;
      while (j < input.length && /\s/.test(input[j])) j += 1;
      const upcoming = input[j];
      const skipSpaceBefore = upcoming && '{}:;,>+~)'.includes(upcoming);
      const skipSpaceAfter = prev && '{}:;,>+~('.includes(prev);
      if (prev && upcoming && !skipSpaceBefore && !skipSpaceAfter) {
        out += ' ';
      }
      i = j;
      continue;
    }

    if (ch === '}' && out.endsWith(';')) {
      out = out.slice(0, -1) + '}';
    } else {
      out += ch;
    }
    i += 1;
  }

  const output = out.trim();
  return {
    ok: true,
    output,
    stats: {
      originalChars: input.length,
      minifiedChars: output.length,
      savedChars: Math.max(0, input.length - output.length),
    },
  };
}

export function formatCss(input: string, indentSize = 2): ToolResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Please enter CSS rules to format.' };
  }
  const unit = ' '.repeat(Math.max(1, Math.min(8, indentSize)));
  let out = '';
  let depth = 0;
  let i = 0;
  let inString: string | null = null;
  let inComment = false;

  const indentStr = () => unit.repeat(Math.max(0, depth));

  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];

    if (inComment) {
      out += ch;
      if (ch === '*' && next === '/') {
        out += '/';
        inComment = false;
        out += '\n' + indentStr();
        i += 2;
        continue;
      }
      i += 1;
      continue;
    }

    if (inString) {
      out += ch;
      if (ch === '\\' && next) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === inString) inString = null;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '*') {
      inComment = true;
      out = out.trimEnd();
      if (out.length > 0 && !out.endsWith('\n')) out += '\n' + indentStr();
      out += '/*';
      i += 2;
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '{') {
      out = out.trimEnd() + ' {\n';
      depth += 1;
      out += indentStr();
      i += 1;
      continue;
    }

    if (ch === '}') {
      depth = Math.max(0, depth - 1);
      let trimmed = out.trimEnd();
      if (trimmed.length > 0 && !trimmed.endsWith(';') && !trimmed.endsWith('{') && !trimmed.endsWith('}') && !trimmed.endsWith('*/')) {
        trimmed += ';';
      }
      out = trimmed + '\n' + indentStr() + '}\n\n' + indentStr();
      i += 1;
      continue;
    }

    if (ch === ';') {
      out = out.trimEnd() + ';\n' + indentStr();
      i += 1;
      continue;
    }

    if (ch === ':' && depth > 0 && !out.trimEnd().endsWith(' ')) {
      out += ': ';
      while (i + 1 < input.length && /\s/.test(input[i + 1])) i += 1;
      i += 1;
      continue;
    }

    if (/\s/.test(ch)) {
      if (out.length > 0 && !out.endsWith(' ') && !out.endsWith('\n')) {
        out += ' ';
      }
      while (i + 1 < input.length && /\s/.test(input[i + 1])) i += 1;
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  const output = out
    .split('\n')
    .map((line) => line.replace(/\s+$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    ok: true,
    output,
    stats: {
      lines: output.split('\n').length,
      characters: output.length,
    },
  };
}
