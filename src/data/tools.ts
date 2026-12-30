export type ToolCategory = 'seo' | 'developer' | 'converters' | 'text';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  id: string;
  slug: string;
  name: string;
  nameFr: string;
  shortDescription: string;
  shortDescriptionFr: string;
  category: ToolCategory;
  popular: boolean;
  keywords: string[];
  metaTitle: string;
  metaDescription: string;
  intro: string;
  whatItDoes: string[];
  howToUse: string[];
  practicalExample: string;
  commonMistakes: string[];
  limitations: string[];
  faqs: ToolFaq[];
  relatedIds: string[];
  nextWorkflowTarget?: {
    toolId: string;
    label: string;
  };
}

export const TOOLS: ToolDefinition[] = [
  {
    id: 'json-formatter',
    slug: 'json-formatter',
    name: 'JSON Formatter & Validator',
    nameFr: 'Formateur et validateur JSON',
    shortDescription: 'Format, minify, and validate JSON with line and column syntax errors.',
    shortDescriptionFr: 'Formatez, minifiez et validez du JSON avec erreurs ligne et colonne.',
    category: 'developer',
    popular: true,
    keywords: ['json', 'format', 'beautify', 'minify', 'validate', 'lint', 'parser'],
    metaTitle: 'JSON Formatter & Validator – Free Local Tool | WebMasterKit',
    metaDescription: 'Format, minify, and validate JSON locally in your browser with line and column error reporting. No uploads, free forever.',
    intro: 'Inspect raw API payloads and configuration files safely in your browser. Format nested JSON for readability, minify it for compact transport, or pinpoint syntax errors instantly.',
    whatItDoes: [
      'Pretty-prints valid JSON using 2 spaces, 4 spaces, or tabs.',
      'Minifies JSON by removing non-essential whitespace.',
      'Reports syntax error positions with estimated line and column numbers.',
      'Lets you copy or download the output as a .json file.',
    ],
    howToUse: [
      'Paste raw JSON into the input editor or click Load Example.',
      'Choose indentation and click Format, Minify, or Validate.',
      'Review any syntax error message below the action bar if parsing fails.',
      'Copy the result or download it directly to your device.',
    ],
    practicalExample: 'Turn a single-line API payload like {"ok":true,"items":[1,2]} into indented, reviewable JSON before committing fixture data to a repository.',
    commonMistakes: [
      'Leaving trailing commas after the last array item or object property.',
      'Using single quotes instead of double quotes around keys and strings.',
      'Including JavaScript comments (// or /* */) inside strict JSON files.',
    ],
    limitations: [
      'Uses standard JSON.parse; very large files (tens of megabytes) may slow down browser textareas.',
      'Does not preserve comments or custom numeric precision beyond IEEE 754 doubles.',
    ],
    faqs: [
      {
        question: 'Does this tool send my JSON to a server?',
        answer: 'No. Parsing, formatting, and validation run exclusively in your browser memory.',
      },
      {
        question: 'Why does JSON reject trailing commas?',
        answer: 'The RFC 8259 JSON specification strictly forbids trailing commas after the final element of an object or array.',
      },
    ],
    relatedIds: ['yaml-json-converter', 'csv-json-converter', 'base64-codec'],
    nextWorkflowTarget: { toolId: 'yaml-json-converter', label: 'YAML Converter' },
  },
  {
    id: 'yaml-json-converter',
    slug: 'yaml-json-converter',
    name: 'YAML ↔ JSON Converter',
    nameFr: 'Convertisseur YAML ↔ JSON',
    shortDescription: 'Convert nested structures bidirectionally between YAML and JSON.',
    shortDescriptionFr: 'Convertissez des structures imbriquées entre YAML et JSON.',
    category: 'converters',
    popular: true,
    keywords: ['yaml', 'json', 'convert', 'docker', 'github actions', 'config'],
    metaTitle: 'YAML to JSON & JSON to YAML Converter | WebMasterKit',
    metaDescription: 'Convert YAML to JSON and JSON to YAML accurately in your browser. Safe default schema parsing with clear line-level errors.',
    intro: 'Switch cleanly between human-readable YAML configurations and strict JSON payloads without sending infrastructure configs to remote servers.',
    whatItDoes: [
      'Converts YAML documents into formatted JSON.',
      'Converts JSON objects and arrays into clean indented YAML.',
      'Uses js-yaml safe default schema parsing to avoid executing arbitrary tags.',
      'Reports line and column numbers when YAML indentation or syntax fails.',
    ],
    howToUse: [
      'Select YAML → JSON or JSON → YAML mode.',
      'Paste your source document or load the sample configuration.',
      'Click Convert to inspect the output and download as .json or .yaml.',
    ],
    practicalExample: 'Convert a CI workflow YAML snippet into JSON to validate keys programmatically or import it into a JSON-based editor.',
    commonMistakes: [
      'Mixing tabs and spaces for YAML indentation.',
      'Leaving unquoted colons followed by spaces inside plain string values.',
      'Forgetting quotes around strings like "yes" or "no" when a literal string is intended.',
    ],
    limitations: [
      'YAML comments are not preserved during conversion to JSON because JSON does not support comments.',
      'Custom YAML tags outside the standard default schema are rejected for safety.',
    ],
    faqs: [
      {
        question: 'Is round-trip YAML → JSON → YAML lossless?',
        answer: 'Structured keys, strings, booleans, numbers, arrays, and nested objects are preserved; comments, anchors, and exact whitespace formatting are normalized.',
      },
    ],
    relatedIds: ['json-formatter', 'csv-json-converter', 'xml-sitemap-generator'],
  },
  {
    id: 'csv-json-converter',
    slug: 'csv-json-converter',
    name: 'CSV ↔ JSON Converter',
    nameFr: 'Convertisseur CSV ↔ JSON',
    shortDescription: 'Handle headers, quoted commas, and multiline fields cleanly.',
    shortDescriptionFr: 'Gérez en-têtes, virgules et retours à la ligne entre guillemets.',
    category: 'converters',
    popular: true,
    keywords: ['csv', 'json', 'spreadsheet', 'excel', 'convert', 'table', 'delimiter'],
    metaTitle: 'CSV to JSON & JSON to CSV Converter | WebMasterKit',
    metaDescription: 'Convert CSV to JSON and JSON arrays to CSV locally with proper RFC 4180 quoting, multiline cells, and header detection.',
    intro: 'Transform spreadsheet exports and API arrays reliably, even when cells contain commas, double quotes, or line breaks.',
    whatItDoes: [
      'Parses quoted fields, escaped quotes, and multiline CSV values via PapaParse.',
      'Auto-detects common delimiters or lets you choose comma, semicolon, or tab.',
      'Converts JSON arrays of objects back into properly escaped CSV files.',
      'Downloads output as .json or .csv with no file upload.',
    ],
    howToUse: [
      'Choose CSV → JSON or JSON → CSV.',
      'Configure whether the first row contains column headers.',
      'Paste data and click Convert to review row counts and download.',
    ],
    practicalExample: 'Export a European semicolon-delimited CSV, convert it to JSON, then send the JSON straight to the JSON Formatter to inspect nested keys.',
    commonMistakes: [
      'Passing a single JSON object instead of a JSON array when converting to CSV.',
      'Mismatched double quotes inside a spreadsheet cell.',
      'Leaving header detection enabled when the CSV starts directly with data rows.',
    ],
    limitations: [
      'Nested JSON objects inside array elements are stringified rather than flattened into extra columns.',
      'Extremely large multi-hundred-megabyte spreadsheets exceed comfortable browser memory.',
    ],
    faqs: [
      {
        question: 'Does it preserve French accents like é, è, ç?',
        answer: 'Yes. All text is handled in Unicode UTF-8 inside the browser.',
      },
    ],
    relatedIds: ['json-formatter', 'yaml-json-converter', 'word-counter'],
    nextWorkflowTarget: { toolId: 'json-formatter', label: 'JSON Formatter' },
  },
  {
    id: 'base64-codec',
    slug: 'base64-codec',
    name: 'Base64 Encoder & Decoder',
    nameFr: 'Encodeur et décodeur Base64',
    shortDescription: 'Encode and decode UTF-8 text safely without corrupting accents or emojis.',
    shortDescriptionFr: 'Encodez et décodez du texte UTF-8 sans altérer les accents ni les emojis.',
    category: 'developer',
    popular: true,
    keywords: ['base64', 'encode', 'decode', 'utf8', 'unicode', 'data'],
    metaTitle: 'UTF-8 Base64 Encoder & Decoder – Free Tool | WebMasterKit',
    metaDescription: 'Encode and decode Base64 strings with full UTF-8 support for French accents, Arabic text, and symbols. Runs locally in your browser.',
    intro: 'Standard JavaScript btoa() breaks on non-ASCII characters. This tool uses TextEncoder and TextDecoder so accented Latin, Arabic, and emoji text round-trips cleanly.',
    whatItDoes: [
      'Encodes UTF-8 strings accurately to Base64.',
      'Decodes standard and URL-safe Base64 strings with strict UTF-8 validation.',
      'Displays input and output byte counts.',
      'Lets you copy or download decoded text.',
    ],
    howToUse: [
      'Enter plain text or a Base64 string.',
      'Click Encode or Decode.',
      'Copy the output or hand it off to Regex Tester for pattern inspection.',
    ],
    practicalExample: 'Encode multilingual headers or configuration strings containing é, ç, or Arabic script safely before passing them through ASCII-only transport layers.',
    commonMistakes: [
      'Assuming Base64 provides encryption or security — it is only an encoding.',
      'Pasting broken strings missing characters or padding.',
    ],
    limitations: [
      'Designed for UTF-8 text payloads rather than arbitrary binary images or executables.',
      'Do not treat Base64 output as secret storage.',
    ],
    faqs: [
      {
        question: 'Is Base64 encryption?',
        answer: 'No. Anyone can decode Base64 instantly. Never use it to protect passwords or private API keys.',
      },
    ],
    relatedIds: ['url-codec', 'regex-tester', 'html-entities'],
    nextWorkflowTarget: { toolId: 'regex-tester', label: 'Regex Tester' },
  },
  {
    id: 'url-codec',
    slug: 'url-codec',
    name: 'URL Encoder & Decoder',
    nameFr: 'Encodeur et décodeur URL',
    shortDescription: 'Percent-encode or decode URL components and full Unicode links.',
    shortDescriptionFr: 'Encodez ou décodez des paramètres URL et liens Unicode.',
    category: 'developer',
    popular: true,
    keywords: ['url', 'encode', 'decode', 'percent', 'query', 'uri', 'unicode'],
    metaTitle: 'URL Encoder & Decoder (Unicode Safe) | WebMasterKit',
    metaDescription: 'Encode and decode URL query components or full URIs locally with clear errors for malformed percent-encoding.',
    intro: 'Safely encode query string parameters, spaces, and international Unicode characters without accidentally breaking URL delimiters.',
    whatItDoes: [
      'Supports both Component mode (encodeURIComponent) and Full URL mode (encodeURI).',
      'Encodes and decodes Unicode characters such as café or Arabic search terms.',
      'Explains malformed percent-encoding sequences clearly.',
    ],
    howToUse: [
      'Choose Component mode for query parameter values or Full URL mode for complete links.',
      'Paste your text or encoded link.',
      'Click Encode or Decode, then copy the result or send it to Base64 Encoder.',
    ],
    practicalExample: 'Encode a search query containing "&" and accented letters so it passes intact inside a ?q= parameter.',
    commonMistakes: [
      'Using Full URL mode on a single query value that intentionally contains "&" or "=".',
      'Decoding strings containing a lone "%" symbol that is not followed by two hex digits.',
    ],
    limitations: [
      'Does not automatically convert HTML-style "+" spaces unless explicitly replaced first.',
    ],
    faqs: [
      {
        question: 'Component vs Full URL mode: which should I pick?',
        answer: 'Use Component mode when encoding a single parameter value. Use Full URL mode when keeping https://, /, ?, and & intact.',
      },
    ],
    relatedIds: ['base64-codec', 'slug-generator', 'html-entities'],
    nextWorkflowTarget: { toolId: 'base64-codec', label: 'Base64 Encoder' },
  },
  {
    id: 'regex-tester',
    slug: 'regex-tester',
    name: 'Regex Tester',
    nameFr: 'Testeur Regex',
    shortDescription: 'Test patterns with flags, highlighted matches, capture groups, and safety guards.',
    shortDescriptionFr: 'Testez vos motifs avec drapeaux, surlignage, groupes et protection anti-blocage.',
    category: 'developer',
    popular: true,
    keywords: ['regex', 'regexp', 'pattern', 'match', 'groups', 'tester', 'flags'],
    metaTitle: 'Regex Tester & Match Highlighter | WebMasterKit',
    metaDescription: 'Test JavaScript regular expressions with flags, highlighted matches, capture groups, and backtracking protection in your browser.',
    intro: 'Debug JavaScript regular expressions interactively with live highlighted matches, numbered capture groups, named groups, and protection against runaway nested quantifiers.',
    whatItDoes: [
      'Evaluates JS regular expressions with toggleable g, i, m, s, u, and y flags.',
      'Highlights matches directly inside safe React text spans (no unsafe HTML injection).',
      'Lists every match index, numbered capture group, and named group.',
      'Blocks obvious nested-quantifier backtracking risks to prevent tab freezes.',
    ],
    howToUse: [
      'Enter a pattern (without surrounding slashes) and select flags.',
      'Paste test text or pick a built-in example (emails, URLs, ISO dates).',
      'Inspect highlighted matches and the capture group breakdown below.',
    ],
    practicalExample: 'Validate ISO dates using (\\d{4})-(\\d{2})-(\\d{2}) and verify year, month, and day capture groups.',
    commonMistakes: [
      'Including leading and trailing slashes (/) in the pattern input field.',
      'Forgetting the g (global) flag when expecting more than one match.',
      'Writing nested quantifiers like (a+)+ that cause catastrophic backtracking.',
    ],
    limitations: [
      'Uses JavaScript RegExp syntax; engine-specific features from PCRE or Python may differ.',
      'Input is capped at 25,000 characters and 500 matches for browser responsiveness.',
    ],
    faqs: [
      {
        question: 'Why did the tool block my pattern?',
        answer: 'Patterns containing nested quantifiers such as (a+)+ can freeze the browser thread on non-matching strings. Simplify the group before retrying.',
      },
    ],
    relatedIds: ['base64-codec', 'url-codec', 'json-formatter'],
  },
  {
    id: 'html-formatter',
    slug: 'html-formatter',
    name: 'HTML Formatter & Minifier',
    nameFr: 'Formateur et minificateur HTML',
    shortDescription: 'Beautify or minify HTML safely while preserving preformatted blocks.',
    shortDescriptionFr: 'Formatez ou minifiez du HTML tout en préservant les blocs pre/script/style.',
    category: 'developer',
    popular: false,
    keywords: ['html', 'format', 'beautify', 'minify', 'markup'],
    metaTitle: 'HTML Formatter & Minifier – Browser Tool | WebMasterKit',
    metaDescription: 'Beautify or minify HTML markup locally while keeping script, style, textarea, and preformatted blocks intact.',
    intro: 'Clean up messy HTML snippets into indented markup or compact whitespace safely before pasting into templates.',
    whatItDoes: [
      'Beautifies HTML tags with configurable 2- or 4-space indentation.',
      'Handles void elements like <img>, <meta>, and <br> accurately.',
      'Minifies whitespace and removes regular HTML comments while keeping conditional comments.',
      'Preserves <pre>, <textarea>, <script>, and <style> contents untouched.',
    ],
    howToUse: [
      'Paste HTML markup or click Load Example.',
      'Click Format to indent or Minify to compress.',
      'Copy or download the result as .html.',
    ],
    practicalExample: 'Minify static email or landing page markup and compare character savings instantly.',
    commonMistakes: [
      'Expecting a lightweight formatter to auto-repair severely broken, unclosed DOM trees.',
    ],
    limitations: [
      'This is a tokenizer-based formatter, not a full HTML5 spec validator.',
      'Always test minified production templates in target browsers.',
    ],
    faqs: [
      {
        question: 'Does minifying break code inside <pre> tags?',
        answer: 'No. Preformatted blocks, textareas, scripts, and styles are set aside and restored verbatim.',
      },
    ],
    relatedIds: ['css-formatter', 'html-entities', 'meta-tag-generator'],
  },
  {
    id: 'css-formatter',
    slug: 'css-formatter',
    name: 'CSS Formatter & Minifier',
    nameFr: 'Formateur et minificateur CSS',
    shortDescription: 'Format or minify stylesheets while respecting quoted strings and comments.',
    shortDescriptionFr: 'Formatez ou minifiez du CSS en préservant chaînes et commentaires.',
    category: 'developer',
    popular: false,
    keywords: ['css', 'format', 'beautify', 'minify', 'stylesheet'],
    metaTitle: 'CSS Formatter & Minifier – Free Online Tool | WebMasterKit',
    metaDescription: 'Beautify or minify CSS rules locally in your browser without altering strings, custom properties, or media queries.',
    intro: 'Reformat compressed stylesheets for debugging or strip unnecessary spaces and comments for lean static output.',
    whatItDoes: [
      'Expands compressed CSS into indented, readable blocks.',
      'Strips comments, redundant whitespace, and trailing semicolons before closing braces.',
      'Respects single- and double-quoted strings so content properties stay intact.',
    ],
    howToUse: [
      'Paste your CSS rules or load the sample snippet.',
      'Click Format or Minify.',
      'Copy or download the resulting .css file.',
    ],
    practicalExample: 'Inspect a minified third-party snippet cleanly before writing overrides.',
    commonMistakes: [
      'Pasting SCSS/Sass nesting syntax with mixins expecting full preprocessor compilation.',
    ],
    limitations: [
      'Does not perform vendor prefixing, dead-code elimination, or full AST optimization.',
    ],
    faqs: [
      {
        question: 'Are CSS custom properties (--var) supported?',
        answer: 'Yes. CSS variables and calc() expressions are kept intact.',
      },
    ],
    relatedIds: ['html-formatter', 'html-entities', 'json-formatter'],
  },
  {
    id: 'html-entities',
    slug: 'html-entities',
    name: 'HTML Entity Converter',
    nameFr: 'Convertisseur d’entités HTML',
    shortDescription: 'Encode and decode named, numeric, hex, and Unicode HTML entities.',
    shortDescriptionFr: 'Encodez et décodez les entités HTML nommées, numériques et Unicode.',
    category: 'developer',
    popular: false,
    keywords: ['html', 'entities', 'escape', 'unescape', 'unicode', 'encode', 'decode'],
    metaTitle: 'HTML Entity Encoder & Decoder | WebMasterKit',
    metaDescription: 'Convert special characters, symbols, and Unicode text to HTML entities and back directly in your browser.',
    intro: 'Safely escape HTML markup characters like <, >, &, and quotes for display inside code blocks, or decode numeric/named entities back to plain text.',
    whatItDoes: [
      'Encodes reserved HTML characters and common typographic symbols.',
      'Optionally encodes non-ASCII Unicode characters as numeric entities.',
      'Decodes named entities (&copy;, &eacute;), decimal (&#233;), and hex (&#xE9;) references.',
    ],
    howToUse: [
      'Paste text or encoded HTML entities.',
      'Toggle non-ASCII encoding if you need numeric entities for accented text.',
      'Click Encode or Decode, then copy the result.',
    ],
    practicalExample: 'Escape an HTML snippet before pasting it inside a blog tutorial <pre><code> element.',
    commonMistakes: [
      'Double-encoding strings that already contain &amp; or &lt;.',
      'Treating entity encoding alone as a replacement for proper framework escaping.',
    ],
    limitations: [
      'Supports the most common named HTML entities plus any valid numeric/hex Unicode code point.',
    ],
    faqs: [
      {
        question: 'Does this prevent XSS automatically?',
        answer: 'Escaping HTML text helps when inserting plain text, but always rely on your framework’s safe rendering bindings instead of raw HTML injection.',
      },
    ],
    relatedIds: ['html-formatter', 'url-codec', 'base64-codec'],
  },
  {
    id: 'word-counter',
    slug: 'word-counter',
    name: 'Word & Character Counter',
    nameFr: 'Compteur de mots et caractères',
    shortDescription: 'Live word, character, sentence, paragraph, and reading-time statistics.',
    shortDescriptionFr: 'Statistiques en direct : mots, caractères, phrases, paragraphes et temps de lecture.',
    category: 'text',
    popular: true,
    keywords: ['word', 'character', 'counter', 'reading time', 'sentences', 'paragraphs'],
    metaTitle: 'Word & Character Counter – Live Stats | WebMasterKit',
    metaDescription: 'Count words, characters with and without spaces, sentences, paragraphs, and estimated reading time in real time.',
    intro: 'Check article lengths, meta descriptions, social posts, and multilingual drafts instantly with Unicode-aware word counting.',
    whatItDoes: [
      'Counts words across English, French, Arabic, and mixed Unicode text.',
      'Tracks characters both including and excluding whitespace.',
      'Estimates sentences, paragraphs, and reading time at 200 words per minute.',
    ],
    howToUse: [
      'Start typing or paste text into the editor.',
      'All counts update automatically as you edit.',
      'Click Copy or Clear when finished.',
    ],
    practicalExample: 'Verify a landing page headline or meta description length before publishing.',
    commonMistakes: [
      'Comparing reading-time estimates against technical documentation where readers read more slowly.',
    ],
    limitations: [
      'Sentence detection splits on punctuation (., !, ?, ؟), so abbreviations like "e.g." can count as extra breaks.',
    ],
    faqs: [
      {
        question: 'Is my draft saved anywhere?',
        answer: 'No. Text stays purely in memory inside this browser tab and clears when you leave or click Clear.',
      },
    ],
    relatedIds: ['slug-generator', 'meta-tag-generator', 'html-entities'],
  },
  {
    id: 'slug-generator',
    slug: 'slug-generator',
    name: 'Slug Generator',
    nameFr: 'Générateur de slug URL',
    shortDescription: 'Create clean, accent-normalized URL slugs for English and French titles.',
    shortDescriptionFr: 'Créez des slugs URL propres gérant les accents français et anglais.',
    category: 'text',
    popular: true,
    keywords: ['slug', 'url', 'seo', 'permalink', 'accents', 'french', 'normalize'],
    metaTitle: 'URL Slug Generator (French & English Accents) | WebMasterKit',
    metaDescription: 'Convert article titles into clean, URL-friendly slugs with proper French accent normalization, custom separators, and length limits.',
    intro: 'Turn messy headlines into readable permalinks that strip punctuation and convert accented characters cleanly.',
    whatItDoes: [
      'Normalizes accented Latin characters (é, è, ê, à, ç, œ, æ, ß) properly.',
      'Supports hyphen (-) or underscore (_) separators.',
      'Offers lowercase toggle and optional maximum character length.',
      'Shows a live URL path preview.',
    ],
    howToUse: [
      'Type or paste an article or product title.',
      'Choose hyphen or underscore separator and optional max length.',
      'Copy the generated slug.',
    ],
    practicalExample: 'Convert "Guide d’optimisation : café & œuvre" into "guide-d-optimisation-cafe-and-oeuvre".',
    commonMistakes: [
      'Changing existing published URL slugs without setting up 301 redirects.',
      'Using underscores for SEO URLs when hyphens are usually preferred for word separation.',
    ],
    limitations: [
      'Transliteration focuses on Latin/European scripts; non-Latin scripts such as Arabic are stripped unless kept in Unicode URLs.',
    ],
    faqs: [
      {
        question: 'Hyphens or underscores?',
        answer: 'Hyphens are standard practice for readable web URLs because search engines treat them as word separators.',
      },
    ],
    relatedIds: ['word-counter', 'meta-tag-generator', 'url-codec'],
  },
  {
    id: 'meta-tag-generator',
    slug: 'meta-tag-generator',
    name: 'Meta Tag Generator',
    nameFr: 'Générateur de balises méta',
    shortDescription: 'Build clean HTML title, description, canonical, robots, OG, and Twitter tags.',
    shortDescriptionFr: 'Générez des balises HTML title, description, canonical, robots, OG et Twitter.',
    category: 'seo',
    popular: true,
    keywords: ['meta', 'tags', 'seo', 'title', 'description', 'canonical', 'robots', 'open graph'],
    metaTitle: 'Meta Tag Generator & SERP Preview | WebMasterKit',
    metaDescription: 'Generate valid HTML meta tags, canonical links, Open Graph, and Twitter Card markup with live snippet preview.',
    intro: 'Assemble clean, properly escaped HTML <head> metadata for landing pages, blogs, and web apps without guessing attribute syntax.',
    whatItDoes: [
      'Generates title, meta description, robots directive, canonical link, Open Graph, and Twitter/X card tags.',
      'Escapes quotes and special characters to prevent broken markup.',
      'Shows practical character-length feedback and a search-snippet preview.',
      'Lets you send your values directly to Open Graph Preview.',
    ],
    howToUse: [
      'Fill in your page title, description, canonical URL, and social image URL.',
      'Review any length or URL warnings.',
      'Copy the generated HTML or click Send to Open Graph Preview.',
    ],
    practicalExample: 'Prepare consistent SEO headers for every page in a static Astro, Vite, or Next.js site.',
    commonMistakes: [
      'Treating 60-character title or 160-character description guidelines as hard Google ranking rules.',
      'Using relative paths instead of full https:// URLs for canonical and og:image fields.',
    ],
    limitations: [
      'Search engines and social networks may rewrite titles or snippets depending on the query.',
      'This tool does not verify whether your remote canonical or image URL is reachable.',
    ],
    faqs: [
      {
        question: 'Do meta descriptions directly boost rankings?',
        answer: 'No. Search engines primarily use them to build snippet text, which helps users decide whether to click.',
      },
    ],
    relatedIds: ['open-graph-preview', 'robots-txt-generator', 'xml-sitemap-generator'],
    nextWorkflowTarget: { toolId: 'open-graph-preview', label: 'Open Graph Preview' },
  },
  {
    id: 'open-graph-preview',
    slug: 'open-graph-preview',
    name: 'Open Graph Preview',
    nameFr: 'Aperçu Open Graph',
    shortDescription: 'Preview social sharing cards and generate corresponding Open Graph tags.',
    shortDescriptionFr: 'Prévisualisez vos cartes de partage social et générez les balises Open Graph.',
    category: 'seo',
    popular: false,
    keywords: ['open graph', 'og', 'social', 'preview', 'share', 'card', 'twitter'],
    metaTitle: 'Open Graph Preview & Tag Builder | WebMasterKit',
    metaDescription: 'Preview how your title, description, URL, and image look in a social sharing card and copy clean Open Graph HTML tags.',
    intro: 'Inspect how your page metadata reads inside a social link card before deploying—entirely locally, with zero external scraping.',
    whatItDoes: [
      'Renders a clean social card preview from the fields you type.',
      'Generates ready-to-paste Open Graph HTML meta tags.',
      'Validates absolute http(s) URLs and flags relative image paths.',
      'Lets you continue smoothly to Robots.txt Generator.',
    ],
    howToUse: [
      'Enter your page title, description, page URL, and image URL (or use the local sample banner).',
      'Inspect the card truncation and domain label.',
      'Copy the generated Open Graph tags.',
    ],
    practicalExample: 'Check whether your blog title wraps awkwardly or clips inside a 16:9 social preview card.',
    commonMistakes: [
      'Assuming a local preview guarantees platforms like LinkedIn or X can fetch your image URL.',
      'Forgetting that social crawlers require public, absolute HTTPS image URLs.',
    ],
    limitations: [
      'No remote website metadata is fetched. If you enter an external image URL, accessibility and dimensions are not verified.',
      'Actual card styling differs across X, LinkedIn, Slack, Discord, and WhatsApp.',
    ],
    faqs: [
      {
        question: 'Did this tool fetch metadata from the URL I typed?',
        answer: 'No. Everything is previewed strictly from the fields you enter so nothing leaves your browser.',
      },
    ],
    relatedIds: ['meta-tag-generator', 'robots-txt-generator', 'xml-sitemap-generator'],
    nextWorkflowTarget: { toolId: 'robots-txt-generator', label: 'Robots.txt Generator' },
  },
  {
    id: 'robots-txt-generator',
    slug: 'robots-txt-generator',
    name: 'Robots.txt Generator',
    nameFr: 'Générateur Robots.txt',
    shortDescription: 'Build and validate robots.txt rules, allow/disallow directives, and sitemap lines.',
    shortDescriptionFr: 'Créez et validez des règles robots.txt avec Allow, Disallow et Sitemap.',
    category: 'seo',
    popular: false,
    keywords: ['robots', 'robots.txt', 'seo', 'crawler', 'sitemap', 'disallow'],
    metaTitle: 'Robots.txt Generator & Validator | WebMasterKit',
    metaDescription: 'Create a clean, validated robots.txt file with User-agent, Allow, Disallow, Crawl-delay, and Sitemap directives.',
    intro: 'Compose clear crawler guidelines for your site root and catch accidental syntax errors like blocking your entire website.',
    whatItDoes: [
      'Supports multiple User-agent rule groups.',
      'Handles Allow, Disallow, optional Crawl-delay, and Sitemap URL entries.',
      'Warns on missing leading slashes, invalid URLs, or site-wide Disallow: / blocks.',
      'Exports directly as robots.txt.',
    ],
    howToUse: [
      'Edit the default rule block or add another User-agent group.',
      'Add your full https:// sitemap.xml URL.',
      'Review validation warnings, then copy or download robots.txt.',
    ],
    practicalExample: 'Disallow /admin/ and /private/ paths while pointing compliant crawlers to your XML sitemap.',
    commonMistakes: [
      'Using robots.txt to hide confidential pages — robots.txt is publicly readable and is NOT a security mechanism.',
      'Accidentally leaving Disallow: / under User-agent: * on a production site.',
    ],
    limitations: [
      'Robots.txt guides polite crawlers only; malicious bots can ignore it.',
      'To prevent indexing a page that is linked externally, use authentication or a noindex directive instead.',
    ],
    faqs: [
      {
        question: 'Does robots.txt keep private data secure?',
        answer: 'No. Always protect sensitive routes with real server-side authentication and authorization.',
      },
    ],
    relatedIds: ['xml-sitemap-generator', 'meta-tag-generator', 'open-graph-preview'],
    nextWorkflowTarget: { toolId: 'xml-sitemap-generator', label: 'XML Sitemap Generator' },
  },
  {
    id: 'xml-sitemap-generator',
    slug: 'xml-sitemap-generator',
    name: 'XML Sitemap Generator',
    nameFr: 'Générateur de sitemap XML',
    shortDescription: 'Generate valid, escaped sitemap.xml files from your list of URLs.',
    shortDescriptionFr: 'Générez des fichiers sitemap.xml valides à partir de votre liste d’URLs.',
    category: 'seo',
    popular: true,
    keywords: ['sitemap', 'xml', 'seo', 'google search console', 'lastmod', 'urls'],
    metaTitle: 'XML Sitemap Generator – Free Download | WebMasterKit',
    metaDescription: 'Validate URLs, set lastmod dates, deduplicate entries, and download a standards-compliant sitemap.xml file.',
    intro: 'Turn your list of canonical site URLs into a properly XML-escaped sitemap.xml ready to place in your website root—without uncontrolled site crawling.',
    whatItDoes: [
      'Accepts one URL per line, optionally followed by a comma and YYYY-MM-DD lastmod date.',
      'Validates http:// and https:// URLs and reports invalid lines.',
      'Deduplicates repeated URLs and escapes XML characters like &.',
      'Downloads a valid sitemap.xml file directly.',
    ],
    howToUse: [
      'Paste your canonical URLs (one per line) or click Load Example.',
      'Optionally set default lastmod, changefreq, and priority.',
      'Inspect warnings and invalid entries, then copy or download sitemap.xml.',
    ],
    practicalExample: 'Paste all published static routes, validate them, and upload sitemap.xml to your static host root.',
    commonMistakes: [
      'Including HTTP, non-canonical, redirected, or noindexed URLs inside a sitemap.',
      'Assuming submitting a sitemap guarantees indexing or higher rankings.',
    ],
    limitations: [
      'Single XML sitemaps are capped at 50,000 URLs (and 50 MB uncompressed) by the sitemap protocol.',
      'Does not crawl external websites automatically.',
    ],
    faqs: [
      {
        question: 'Does submitting a sitemap guarantee Google will index every page?',
        answer: 'No. A sitemap helps search engines discover URLs, but indexing depends on quality, canonical signals, and crawl decisions.',
      },
    ],
    relatedIds: ['robots-txt-generator', 'meta-tag-generator', 'open-graph-preview'],
  },
];

export const TOOL_MAP: Record<string, ToolDefinition> = Object.fromEntries(
  TOOLS.map((tool) => [tool.id, tool])
);

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOL_MAP[id];
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.category === category);
}
