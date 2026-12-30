import test from 'node:test';
import assert from 'node:assert/strict';
import { formatJson, minifyJson, validateJson } from './json';
import { yamlToJson, jsonToYaml } from './yaml';
import { csvToJson, jsonToCsv } from './csv';
import { encodeBase64, decodeBase64 } from './base64';
import { encodeUrlValue, decodeUrlValue } from './urlCodec';
import { runRegexTest, hasPotentialBacktrackingRisk } from './regex';
import { formatHtml, minifyHtml } from './htmlFormatter';
import { formatCss, minifyCss } from './cssFormatter';
import { encodeHtmlEntities, decodeHtmlEntities } from './htmlEntities';
import { countTextStats } from './wordCounter';
import { generateSlug } from './slug';
import { generateMetaTags } from './metaTags';
import { generateOpenGraphTags, extractDisplayDomain } from './openGraph';
import { generateRobotsTxt } from './robotsTxt';
import { generateXmlSitemap } from './xmlSitemap';

test('JSON formatter, minifier, and validator', () => {
  const raw = '{"b":1,"a":[true,null]}';
  const formatted = formatJson(raw, 2);
  assert.equal(formatted.ok, true);
  assert.match(formatted.output, /\n {2}"b": 1/);

  const minified = minifyJson(formatted.output);
  assert.equal(minified.ok, true);
  assert.equal(minified.output, raw);

  assert.equal(validateJson(raw).ok, true);
  assert.equal(validateJson('').ok, false);
  const bad = validateJson('{"a": }');
  assert.equal(bad.ok, false);
  assert.match(bad.error ?? '', /Invalid JSON/i);
});

test('YAML <-> JSON round-trip and error reporting', () => {
  const inputJson = JSON.stringify({ name: 'WebMasterKit', nested: { ok: true, items: ['a', 'b'] } });
  const toYaml = jsonToYaml(inputJson);
  assert.equal(toYaml.ok, true);
  const backToJson = yamlToJson(toYaml.output);
  assert.equal(backToJson.ok, true);
  assert.deepEqual(JSON.parse(backToJson.output), JSON.parse(inputJson));
  assert.equal(yamlToJson('key: [unclosed').ok, false);
  assert.equal(yamlToJson('').ok, false);
});

test('CSV <-> JSON round-trip including commas and newlines inside quotes', () => {
  const csv = `name,note\nAlice,"Hello, world"\nBob,"Line 1\nLine 2"`;
  const toJson = csvToJson(csv, { hasHeader: true });
  assert.equal(toJson.ok, true);
  const rows = JSON.parse(toJson.output);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].note, 'Hello, world');
  assert.equal(rows[1].note, 'Line 1\nLine 2');

  const backToCsv = jsonToCsv(toJson.output);
  assert.equal(backToCsv.ok, true);
  assert.match(backToCsv.output, /"Hello, world"/);
  assert.equal(jsonToCsv('{"not":"array"}').ok, false);
});

test('Base64 UTF-8 safe round-trip and validation', () => {
  const text = 'Café résumé — العربية — 🚀';
  const enc = encodeBase64(text);
  assert.equal(enc.ok, true);
  const dec = decodeBase64(enc.output);
  assert.equal(dec.ok, true);
  assert.equal(dec.output, text);
  assert.equal(decodeBase64('***invalid***').ok, false);
  assert.equal(encodeBase64('').ok, false);
});

test('URL encode/decode Unicode round-trip and malformed handling', () => {
  const raw = 'outils web & café=résumé?a=1';
  const enc = encodeUrlValue(raw, 'component');
  assert.equal(enc.ok, true);
  const dec = decodeUrlValue(enc.output, 'component');
  assert.equal(dec.ok, true);
  assert.equal(dec.output, raw);
  const bad = decodeUrlValue('%E0%A4%A', 'component');
  assert.equal(bad.ok, false);
  assert.match(bad.error ?? '', /percent-encoding/i);
});

test('Regex tester matches, capture groups, and ReDoS guard', () => {
  const res = runRegexTest('(\\w+)=(\\d+)', 'g', 'a=1 b=22');
  assert.equal(res.ok, true);
  assert.equal(res.matches.length, 2);
  assert.deepEqual(res.matches[1].groups, ['b', '22']);
  assert.equal(hasPotentialBacktrackingRisk('(a+)+$'), true);
  const blocked = runRegexTest('(a+)+$', 'g', 'aaaaaaaaaaaa!');
  assert.equal(blocked.ok, false);
  assert.equal(runRegexTest('[unclosed', 'g', 'test').ok, false);
});

test('HTML formatter and minifier preserve preformatted blocks', () => {
  const html = '<div><p>Hello</p><pre>a   b</pre><!-- note --></div>';
  const min = minifyHtml(html);
  assert.equal(min.ok, true);
  assert.equal(min.output, '<div><p>Hello</p><pre>a   b</pre></div>');
  const fmt = formatHtml('<div><p>Hello</p></div>', 2);
  assert.equal(fmt.ok, true);
  assert.match(fmt.output, /\n {2}<p>/);
});

test('CSS formatter and minifier handle comments and strings', () => {
  const css = '/* c */ .btn { content: "a  b"; color: red; }';
  const min = minifyCss(css);
  assert.equal(min.ok, true);
  assert.equal(min.output, '.btn{content:"a  b";color:red}');
  const fmt = formatCss(min.output, 2);
  assert.equal(fmt.ok, true);
  assert.match(fmt.output, /color: red;/);
});

test('HTML entity encode/decode round-trip and Unicode', () => {
  const raw = '<p>5 < 10 & "café" ©</p>';
  const enc = encodeHtmlEntities(raw, true);
  assert.equal(enc.ok, true);
  assert.match(enc.output, /&lt;p&gt;/);
  assert.match(enc.output, /&copy;/);
  const dec = decodeHtmlEntities(enc.output);
  assert.equal(dec.ok, true);
  assert.equal(dec.output, raw);
});

test('Word and character counter metrics', () => {
  const stats = countTextStats('Hello world.\n\nSecond paragraph here!');
  assert.equal(stats.words, 5);
  assert.equal(stats.paragraphs, 2);
  assert.equal(stats.sentences, 2);
  assert.equal(countTextStats('   ').words, 0);
});

test('Slug generator handles French accents and separators', () => {
  assert.equal(generateSlug("Guide d'optimisation : café & œuvre en 2026!"), 'guide-d-optimisation-cafe-and-oeuvre-en-2026');
  assert.equal(generateSlug('Hello World', { separator: '_', lowercase: true }), 'hello_world');
  assert.equal(generateSlug('   '), '');
});

test('Meta tag generator escapes HTML and flags risky URLs', () => {
  const out = generateMetaTags({
    title: 'My "Best" <Page>',
    description: 'Short',
    canonicalUrl: 'javascript:alert(1)',
    robots: 'index, follow',
    author: 'Tester',
    ogType: 'website',
    ogImage: '',
    twitterCard: 'summary_large_image',
    siteName: 'Site',
  });
  assert.match(out.html, /&quot;Best&quot;/);
  assert.doesNotMatch(out.html, /javascript:/);
  assert.ok(out.warnings.length >= 2);
});

test('Open Graph helper extracts domain and validates URLs', () => {
  assert.equal(extractDisplayDomain('https://www.example.com/blog'), 'example.com');
  assert.equal(extractDisplayDomain('javascript:void(0)'), 'example.com');
  const out = generateOpenGraphTags({
    title: 'Demo',
    description: 'Desc',
    url: 'https://example.com',
    imageUrl: '/relative.png',
    siteName: 'Demo',
    type: 'website',
  });
  assert.match(out.html, /og:title/);
  assert.ok(out.warnings.some((w) => w.includes('Relative')));
});

test('Robots.txt generator builds valid rules and warns on full disallow', () => {
  const out = generateRobotsTxt(
    [{ id: '1', userAgent: '*', allow: '/', disallow: '/' }],
    'https://example.com/sitemap.xml'
  );
  assert.match(out.content, /User-agent: \*/);
  assert.match(out.content, /Sitemap: https:\/\/example\.com\/sitemap\.xml/);
  assert.ok(out.warnings.some((w) => w.includes('entire site')));
});

test('XML sitemap generator validates URLs, deduplicates, and escapes XML', () => {
  const out = generateXmlSitemap(
    'https://example.com/?a=1&b=2, 2026-12-30\nhttps://example.com/?a=1&b=2\nftp://bad.example.com\njavascript:alert(1)',
    { defaultChangeFreq: 'monthly', defaultPriority: '0.8' }
  );
  assert.equal(out.ok, true);
  assert.equal(out.validCount, 1);
  assert.equal(out.invalidEntries.length, 2);
  assert.match(out.xml, /&amp;b=2/);
  assert.match(out.xml, /<lastmod>2026-12-30<\/lastmod>/);
});
