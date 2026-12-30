import { useState, type ReactNode } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { CopyButton, DownloadButton } from '../ActionButton';
import { triggerFileDownload } from '../../lib/tools/types';
import { formatJson, JSON_EXAMPLE, minifyJson, validateJson } from '../../lib/tools/json';
import { jsonToYaml, YAML_EXAMPLE, yamlToJson } from '../../lib/tools/yaml';
import { CSV_EXAMPLE, csvToJson, jsonToCsv } from '../../lib/tools/csv';
import { BASE64_EXAMPLE, decodeBase64, encodeBase64 } from '../../lib/tools/base64';
import { decodeUrlValue, encodeUrlValue, URL_EXAMPLE } from '../../lib/tools/urlCodec';
import { REGEX_EXAMPLES, runRegexTest } from '../../lib/tools/regex';
import { formatHtml, HTML_EXAMPLE, minifyHtml } from '../../lib/tools/htmlFormatter';
import { CSS_EXAMPLE, formatCss, minifyCss } from '../../lib/tools/cssFormatter';
import { decodeHtmlEntities, encodeHtmlEntities, ENTITIES_EXAMPLE } from '../../lib/tools/htmlEntities';
import type { UiDictionary } from '../../lib/i18n/translations';

export interface ToolWorkspaceProps {
  toolId: string;
  dict: UiDictionary;
  handoffData?: string;
  onSendToTool: (targetToolId: string, payload: string) => void;
}

const textareaClass =
  'w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

const btnPrimary =
  'inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0';

const btnSecondary =
  'inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] whitespace-nowrap shrink-0';

function StatusBanner({ error, success, warning }: { error?: string; success?: string; warning?: string }) {
  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-[var(--status-err)]/40 bg-[var(--status-err-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-err)]">
        {error}
      </div>
    );
  }
  if (warning) {
    return (
      <div role="status" className="rounded-lg border border-[var(--status-warn)]/40 bg-[var(--status-warn-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-warn)]">
        {warning}
      </div>
    );
  }
  if (success) {
    return (
      <div role="status" className="rounded-lg border border-[var(--status-ok)]/40 bg-[var(--status-ok-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-ok)]">
        {success}
      </div>
    );
  }
  return null;
}

export function DevConverterTool({ toolId, dict, handoffData, onSendToTool }: ToolWorkspaceProps) {
  const [input, setInput] = useState(handoffData ?? '');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [success, setSuccess] = useState<string | undefined>();
  const [warning, setWarning] = useState<string | undefined>();

  // Tool-specific controls
  const [jsonIndent, setJsonIndent] = useState<'2' | '4' | 'tab'>('2');
  const [yamlMode, setYamlMode] = useState<'yaml-to-json' | 'json-to-yaml'>('yaml-to-json');
  const [csvMode, setCsvMode] = useState<'csv-to-json' | 'json-to-csv'>('csv-to-json');
  const [csvHasHeader, setCsvHasHeader] = useState(true);
  const [csvDelimiter, setCsvDelimiter] = useState('');
  const [urlMode, setUrlMode] = useState<'component' | 'full'>('component');
  const [encodeNonAscii, setEncodeNonAscii] = useState(false);

  // Regex controls
  const [pattern, setPattern] = useState(handoffData ? 'https://[^\\s]+' : '');
  const [flags, setFlags] = useState('g');

  const clearAll = () => {
    setInput('');
    setOutput('');
    setError(undefined);
    setSuccess(undefined);
    setWarning(undefined);
  };

  const applyResult = (res: { ok: boolean; output: string; error?: string; stats?: Record<string, string | number> }, okMsg: string) => {
    if (!res.ok) {
      setError(res.error ?? 'Operation failed.');
      setSuccess(undefined);
      return;
    }
    setError(undefined);
    setWarning(undefined);
    setOutput(res.output);
    const statText = res.stats
      ? ' · ' + Object.entries(res.stats).map(([k, v]) => `${k}: ${v}`).join(', ')
      : '';
    setSuccess(`${okMsg}${statText}`);
  };

  // --- Tool 6: Regex Tester ---
  if (toolId === 'regex-tester') {
    const result = runRegexTest(pattern, flags, input);
    const toggleFlag = (f: string) => {
      setFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : prev + f));
    };

    const renderHighlighted = (): ReactNode => {
      if (!input) return <span className="text-[var(--text-muted)]">Enter test text to inspect matches.</span>;
      if (!pattern || !result.ok || result.matches.length === 0) return input;
      const parts: ReactNode[] = [];
      let cursor = 0;
      result.matches.forEach((m, idx) => {
        if (m.index > cursor) {
          parts.push(<span key={`t-${idx}`}>{input.slice(cursor, m.index)}</span>);
        }
        if (m.end > m.index) {
          parts.push(
            <mark
              key={`m-${idx}`}
              className="rounded bg-[var(--accent)]/35 px-0.5 text-[var(--text-primary)] underline decoration-[var(--accent)] decoration-2"
            >
              {input.slice(m.index, m.end)}
            </mark>
          );
          cursor = Math.max(cursor, m.end);
        }
      });
      if (cursor < input.length) parts.push(<span key="tail">{input.slice(cursor)}</span>);
      return parts;
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {REGEX_EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => {
                setPattern(ex.pattern);
                setFlags(ex.flags);
                setInput(ex.text);
              }}
              className={btnSecondary}
            >
              {ex.label}
            </button>
          ))}
          <button type="button" onClick={() => { setPattern(''); setInput(''); }} className={btnSecondary}>
            <Trash2 className="h-3.5 w-3.5" />
            <span>{dict.actions.clear}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="md:col-span-3">
            <label htmlFor="regex-pattern" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Regular expression pattern (no slashes)
            </label>
            <input
              id="regex-pattern"
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="e.g. (\d{4})-(\d{2})-(\d{2})"
              className={`${textareaClass} py-2.5`}
            />
          </div>
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">Flags</span>
            <div className="flex flex-wrap gap-1.5">
              {['g', 'i', 'm', 's', 'u'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => toggleFlag(f)}
                  aria-pressed={flags.includes(f)}
                  className={`h-9 w-9 rounded-lg border font-mono text-xs font-semibold transition-colors ${
                    flags.includes(f)
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="regex-text" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Test text
          </label>
          <textarea
            id="regex-text"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text to test against your pattern..."
            className={textareaClass}
          />
        </div>

        <StatusBanner
          error={!result.ok ? result.error : undefined}
          warning={result.warning}
          success={
            result.ok && pattern
              ? `Found ${result.matches.length} match(es) in ${result.durationMs} ms.`
              : undefined
          }
        />

        <div>
          <p className="mb-1.5 text-xs font-semibold text-[var(--text-secondary)]">Highlighted output</p>
          <div className="min-h-24 whitespace-pre-wrap break-words rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
            {renderHighlighted()}
          </div>
        </div>

        {result.matches.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">#</th>
                  <th className="px-3 py-2 font-semibold">Match</th>
                  <th className="px-3 py-2 font-semibold">Index</th>
                  <th className="px-3 py-2 font-semibold">Capture groups</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                {result.matches.slice(0, 50).map((m, idx) => (
                  <tr key={`${m.index}-${idx}`} className="bg-[var(--bg-surface)]">
                    <td className="px-3 py-2 tabular-nums text-[var(--text-muted)]">{idx + 1}</td>
                    <td className="px-3 py-2 text-[var(--text-primary)]">{m.match || '(empty)'}</td>
                    <td className="px-3 py-2 tabular-nums text-[var(--text-secondary)]">{m.index}–{m.end}</td>
                    <td className="px-3 py-2 text-[var(--text-secondary)]">
                      {m.groups.length > 0 ? m.groups.map((g, gi) => `$${gi + 1}: "${g}"`).join(', ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // --- Shared two-pane UI for Tools 1–5, 7–9 ---
  const exampleByTool: Record<string, string> = {
    'json-formatter': JSON_EXAMPLE,
    'yaml-json-converter': yamlMode === 'yaml-to-json' ? YAML_EXAMPLE : JSON_EXAMPLE,
    'csv-json-converter': csvMode === 'csv-to-json' ? CSV_EXAMPLE : JSON.stringify([{ id: 1, name: 'JSON Formatter', note: 'Formats, validates' }], null, 2),
    'base64-codec': BASE64_EXAMPLE,
    'url-codec': URL_EXAMPLE,
    'html-formatter': HTML_EXAMPLE,
    'css-formatter': CSS_EXAMPLE,
    'html-entities': ENTITIES_EXAMPLE,
  };

  const downloadMeta = (): { filename: string; mime: string } => {
    if (toolId === 'json-formatter') return { filename: 'formatted.json', mime: 'application/json' };
    if (toolId === 'yaml-json-converter') {
      return yamlMode === 'yaml-to-json'
        ? { filename: 'converted.json', mime: 'application/json' }
        : { filename: 'converted.yaml', mime: 'application/x-yaml' };
    }
    if (toolId === 'csv-json-converter') {
      return csvMode === 'csv-to-json'
        ? { filename: 'converted.json', mime: 'application/json' }
        : { filename: 'converted.csv', mime: 'text/csv;charset=utf-8' };
    }
    if (toolId === 'html-formatter') return { filename: 'formatted.html', mime: 'text/html' };
    if (toolId === 'css-formatter') return { filename: 'formatted.css', mime: 'text/css' };
    return { filename: 'output.txt', mime: 'text/plain;charset=utf-8' };
  };

  const dl = downloadMeta();

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {toolId === 'json-formatter' && (
          <>
            <button
              type="button"
              onClick={() => applyResult(formatJson(input, jsonIndent === 'tab' ? 'tab' : Number(jsonIndent)), 'Formatted valid JSON')}
              className={btnPrimary}
            >
              {dict.actions.format}
            </button>
            <button type="button" onClick={() => applyResult(minifyJson(input), 'Minified JSON')} className={btnSecondary}>
              {dict.actions.minify}
            </button>
            <button type="button" onClick={() => applyResult(validateJson(input), 'JSON is valid')} className={btnSecondary}>
              {dict.actions.validate}
            </button>
            <select
              aria-label="Indentation"
              value={jsonIndent}
              onChange={(e) => setJsonIndent(e.target.value as '2' | '4' | 'tab')}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
              <option value="tab">Tab</option>
            </select>
          </>
        )}

        {toolId === 'yaml-json-converter' && (
          <>
            <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setYamlMode('yaml-to-json')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${yamlMode === 'yaml-to-json' ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'}`}
              >
                YAML → JSON
              </button>
              <button
                type="button"
                onClick={() => setYamlMode('json-to-yaml')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${yamlMode === 'json-to-yaml' ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'}`}
              >
                JSON → YAML
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                applyResult(
                  yamlMode === 'yaml-to-json' ? yamlToJson(input) : jsonToYaml(input),
                  yamlMode === 'yaml-to-json' ? 'Converted YAML to JSON' : 'Converted JSON to YAML'
                )
              }
              className={btnPrimary}
            >
              {dict.actions.convert}
            </button>
          </>
        )}

        {toolId === 'csv-json-converter' && (
          <>
            <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setCsvMode('csv-to-json')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${csvMode === 'csv-to-json' ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'}`}
              >
                CSV → JSON
              </button>
              <button
                type="button"
                onClick={() => setCsvMode('json-to-csv')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${csvMode === 'json-to-csv' ? 'bg-[var(--accent)] text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'}`}
              >
                JSON → CSV
              </button>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] px-1">
              <input
                type="checkbox"
                checked={csvHasHeader}
                onChange={(e) => setCsvHasHeader(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              <span>Header row</span>
            </label>
            <select
              aria-label="Delimiter"
              value={csvDelimiter}
              onChange={(e) => setCsvDelimiter(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="">Auto delimiter</option>
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value="\t">Tab</option>
            </select>
            <button
              type="button"
              onClick={() =>
                applyResult(
                  csvMode === 'csv-to-json'
                    ? csvToJson(input, { hasHeader: csvHasHeader, delimiter: csvDelimiter === '\\t' ? '\t' : csvDelimiter })
                    : jsonToCsv(input, { header: csvHasHeader, delimiter: csvDelimiter === '\\t' ? '\t' : csvDelimiter }),
                  csvMode === 'csv-to-json' ? 'Converted CSV to JSON' : 'Converted JSON to CSV'
                )
              }
              className={btnPrimary}
            >
              {dict.actions.convert}
            </button>
          </>
        )}

        {toolId === 'base64-codec' && (
          <>
            <button type="button" onClick={() => applyResult(encodeBase64(input), 'Encoded to UTF-8 Base64')} className={btnPrimary}>
              {dict.actions.encode}
            </button>
            <button type="button" onClick={() => applyResult(decodeBase64(input), 'Decoded from Base64')} className={btnSecondary}>
              {dict.actions.decode}
            </button>
          </>
        )}

        {toolId === 'url-codec' && (
          <>
            <select
              aria-label="URL encoding mode"
              value={urlMode}
              onChange={(e) => setUrlMode(e.target.value as 'component' | 'full')}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
            >
              <option value="component">Component mode</option>
              <option value="full">Full URL mode</option>
            </select>
            <button type="button" onClick={() => applyResult(encodeUrlValue(input, urlMode), 'Encoded URL value')} className={btnPrimary}>
              {dict.actions.encode}
            </button>
            <button type="button" onClick={() => applyResult(decodeUrlValue(input, urlMode), 'Decoded URL value')} className={btnSecondary}>
              {dict.actions.decode}
            </button>
          </>
        )}

        {toolId === 'html-formatter' && (
          <>
            <button type="button" onClick={() => applyResult(formatHtml(input, 2), 'Formatted HTML')} className={btnPrimary}>
              {dict.actions.format}
            </button>
            <button type="button" onClick={() => applyResult(minifyHtml(input), 'Minified HTML')} className={btnSecondary}>
              {dict.actions.minify}
            </button>
          </>
        )}

        {toolId === 'css-formatter' && (
          <>
            <button type="button" onClick={() => applyResult(formatCss(input, 2), 'Formatted CSS')} className={btnPrimary}>
              {dict.actions.format}
            </button>
            <button type="button" onClick={() => applyResult(minifyCss(input), 'Minified CSS')} className={btnSecondary}>
              {dict.actions.minify}
            </button>
          </>
        )}

        {toolId === 'html-entities' && (
          <>
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] px-1">
              <input
                type="checkbox"
                checked={encodeNonAscii}
                onChange={(e) => setEncodeNonAscii(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              <span>Encode non-ASCII</span>
            </label>
            <button type="button" onClick={() => applyResult(encodeHtmlEntities(input, encodeNonAscii), 'Encoded HTML entities')} className={btnPrimary}>
              {dict.actions.encode}
            </button>
            <button type="button" onClick={() => applyResult(decodeHtmlEntities(input), 'Decoded HTML entities')} className={btnSecondary}>
              {dict.actions.decode}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => {
            setInput(exampleByTool[toolId] ?? '');
            setError(undefined);
            setSuccess(undefined);
          }}
          className={btnSecondary}
        >
          {dict.actions.example}
        </button>

        <button type="button" onClick={clearAll} className={btnSecondary}>
          <Trash2 className="h-3.5 w-3.5" />
          <span>{dict.actions.clear}</span>
        </button>
      </div>

      <StatusBanner error={error} warning={warning} success={success} />

      {/* Input / Output Split */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-1.5 flex min-h-[34px] items-center justify-between gap-2">
            <label htmlFor={`${toolId}-input`} className="text-xs font-semibold text-[var(--text-secondary)]">
              Input
            </label>
          </div>
          <textarea
            id={`${toolId}-input`}
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your input here or click Load Example..."
            className={textareaClass}
          />
        </div>
        <div>
          <div className="mb-1.5 flex min-h-[34px] items-center justify-between gap-2">
            <label htmlFor={`${toolId}-output`} className="text-xs font-semibold text-[var(--text-secondary)]">
              Output
            </label>
            <div className="flex items-center gap-2">
              <CopyButton value={output} label={dict.actions.copy} copiedLabel={dict.actions.copied} />
              <DownloadButton
                value={output}
                filename={dl.filename}
                mimeType={dl.mime}
                label={dict.actions.download}
                onDownload={triggerFileDownload}
              />
            </div>
          </div>
          <textarea
            id={`${toolId}-output`}
            rows={12}
            value={output}
            readOnly
            placeholder="Your processed output will appear here."
            className={textareaClass}
          />
        </div>
      </div>

      {/* Explicit Workflow Handoffs */}
      {output && (toolId === 'csv-json-converter' && csvMode === 'csv-to-json') && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onSendToTool('json-formatter', output)}
            className={btnSecondary}
          >
            <span>{dict.actions.sendTo} JSON Formatter</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {output && toolId === 'json-formatter' && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onSendToTool('yaml-json-converter', output)}
            className={btnSecondary}
          >
            <span>{dict.actions.sendTo} YAML Converter</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {output && toolId === 'url-codec' && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onSendToTool('base64-codec', output)}
            className={btnSecondary}
          >
            <span>{dict.actions.sendTo} Base64 Encoder</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {output && toolId === 'base64-codec' && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onSendToTool('regex-tester', output)}
            className={btnSecondary}
          >
            <span>{dict.actions.sendTo} Regex Tester</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
