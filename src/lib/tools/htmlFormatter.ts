import type { ToolResult } from './types';

export const HTML_EXAMPLE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sample Page</title></head><body><main><h1>Hello WebMasterKit</h1><p>Format and minify HTML safely in your browser.</p><img src="/cover.png" alt="Cover"></main></body></html>`;

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

const RAW_TEXT_TAGS = new Set(['script', 'style', 'pre', 'textarea']);

export function formatHtml(input: string, indentSize = 2): ToolResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Please enter HTML markup to format.' };
  }
  const unit = ' '.repeat(Math.max(1, Math.min(8, indentSize)));
  const tokens = input.match(/<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+/g) ?? [];
  const lines: string[] = [];
  let depth = 0;
  let insideRawTag: string | null = null;

  for (const token of tokens) {
    if (insideRawTag) {
      const closingMatch = token.match(/^<\/([a-zA-Z0-9-]+)\s*>/);
      if (closingMatch && closingMatch[1].toLowerCase() === insideRawTag) {
        depth = Math.max(0, depth - 1);
        lines.push(`${unit.repeat(depth)}${token.trim()}`);
        insideRawTag = null;
      } else {
        lines.push(token.replace(/^\r?\n/, ''));
      }
      continue;
    }

    if (token.startsWith('<!--') || token.startsWith('<!')) {
      lines.push(`${unit.repeat(depth)}${token.trim()}`);
      continue;
    }

    if (token.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(`${unit.repeat(depth)}${token.trim()}`);
      continue;
    }

    if (token.startsWith('<')) {
      const tagMatch = token.match(/^<([a-zA-Z0-9-]+)/);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
      const isSelfClosing = token.endsWith('/>') || VOID_TAGS.has(tagName);
      lines.push(`${unit.repeat(depth)}${token.trim()}`);
      if (!isSelfClosing && tagName) {
        depth += 1;
        if (RAW_TEXT_TAGS.has(tagName)) {
          insideRawTag = tagName;
        }
      }
      continue;
    }

    const cleanedText = token.replace(/\s+/g, ' ').trim();
    if (cleanedText) {
      lines.push(`${unit.repeat(depth)}${cleanedText}`);
    }
  }

  const output = lines.join('\n').trim();
  return {
    ok: true,
    output,
    stats: {
      lines: output.split('\n').length,
      characters: output.length,
    },
  };
}

export function minifyHtml(input: string): ToolResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Please enter HTML markup to minify.' };
  }

  // Preserve <pre>, <textarea>, <script>, and <style> blocks verbatim
  const preserved: string[] = [];
  let work = input.replace(/<(pre|textarea|script|style)(\b[^>]*)>([\s\S]*?)<\/\1>/gi, (match) => {
    const idx = preserved.push(match) - 1;
    return `__WMK_PRESERVE_${idx}__`;
  });

  // Remove HTML comments except conditional comments
  work = work.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
  // Collapse whitespace between tags and normal runs
  work = work.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();

  // Restore preserved blocks
  work = work.replace(/__WMK_PRESERVE_(\d+)__/g, (_, i) => preserved[Number(i)] ?? '');

  return {
    ok: true,
    output: work,
    stats: {
      originalChars: input.length,
      minifiedChars: work.length,
      savedChars: Math.max(0, input.length - work.length),
    },
  };
}
