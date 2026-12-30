export interface RegexMatchItem {
  index: number;
  end: number;
  match: string;
  groups: string[];
  namedGroups: Record<string, string>;
}

export interface RegexTestResult {
  ok: boolean;
  matches: RegexMatchItem[];
  error?: string;
  warning?: string;
  durationMs: number;
}

export const REGEX_EXAMPLES = [
  {
    label: 'Email addresses',
    pattern: '([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})',
    flags: 'g',
    text: 'Contact hello@example.com or support@webmasterkit.test for help.',
  },
  {
    label: 'HTTPS URLs',
    pattern: 'https://[a-zA-Z0-9.-]+(?:/[^\\s]*)?',
    flags: 'g',
    text: 'Docs: https://example.com/guides/seo and https://example.org/tools',
  },
  {
    label: 'ISO Dates (YYYY-MM-DD)',
    pattern: '(\\d{4})-(\\d{2})-(\\d{2})',
    flags: 'g',
    text: 'Released on 2026-03-14 and updated 2026-12-30.',
  },
];

const MAX_TEST_TEXT_LENGTH = 25000;
const MAX_MATCHES = 500;

/**
 * Lightweight heuristic check against classic nested quantifier ReDoS patterns.
 * Prevents locking the browser main thread on obvious catastrophic backtracking inputs.
 */
export function hasPotentialBacktrackingRisk(pattern: string): boolean {
  // Detects patterns like (a+)+, (a*)*, (a+)*, (.*a){20}, (a|aa)+
  if (/\([^)]*[+*][^)]*\)[+*{]/.test(pattern)) return true;
  if (/\([^)]*\|[^)]*\)[+*{]/.test(pattern)) return true;
  if (/\{\d{3,}\}/.test(pattern)) return true;
  return false;
}

export function runRegexTest(
  pattern: string,
  flags: string,
  text: string
): RegexTestResult {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!pattern) {
    return { ok: true, matches: [], durationMs: 0 };
  }
  if (text.length > MAX_TEST_TEXT_LENGTH) {
    return {
      ok: false,
      matches: [],
      error: `Input text exceeds the ${MAX_TEST_TEXT_LENGTH.toLocaleString()} character browser safety limit.`,
      durationMs: 0,
    };
  }
  if (hasPotentialBacktrackingRisk(pattern)) {
    return {
      ok: false,
      matches: [],
      error:
        'Pattern blocked by safety guard: nested quantifiers or alternating repeated groups can cause catastrophic backtracking and freeze the browser. Simplify the expression.',
      durationMs: 0,
    };
  }

  const allowedFlags = Array.from(new Set(flags.split('').filter((f) => 'gimsuy'.includes(f)))).join('');
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, allowedFlags);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid regular expression.';
    return {
      ok: false,
      matches: [],
      error: `Invalid regex pattern: ${msg}`,
      durationMs: 0,
    };
  }

  const matches: RegexMatchItem[] = [];
  let warning: string | undefined;

  if (allowedFlags.includes('g')) {
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      matches.push({
        index: m.index,
        end: m.index + m[0].length,
        match: m[0],
        groups: m.slice(1).map((g) => g ?? ''),
        namedGroups: m.groups ? { ...m.groups } : {},
      });
      if (m[0].length === 0) {
        regex.lastIndex += 1;
      }
      if (matches.length >= MAX_MATCHES) {
        warning = `Stopped after ${MAX_MATCHES} matches to keep the page responsive.`;
        break;
      }
      const elapsed = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - start;
      if (elapsed > 250) {
        warning = 'Evaluation stopped early after exceeding the 250ms safety budget.';
        break;
      }
    }
  } else {
    const m = regex.exec(text);
    if (m) {
      matches.push({
        index: m.index,
        end: m.index + m[0].length,
        match: m[0],
        groups: m.slice(1).map((g) => g ?? ''),
        namedGroups: m.groups ? { ...m.groups } : {},
      });
    }
  }

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    ok: true,
    matches,
    warning,
    durationMs: Number((end - start).toFixed(2)),
  };
}
