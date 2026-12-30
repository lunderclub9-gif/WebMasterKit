export interface WorkflowDefinition {
  id: string;
  title: string;
  titleFr: string;
  description: string;
  steps: {
    toolId: string;
    label: string;
    purpose: string;
  }[];
}

export const WORKFLOWS: WorkflowDefinition[] = [
  {
    id: 'data-conversion',
    title: '01. Data Conversion Pipeline',
    titleFr: '01. Pipeline de conversion de données',
    description:
      'Turn spreadsheet exports into validated, cleanly formatted JSON or YAML configuration files ready for your project.',
    steps: [
      {
        toolId: 'csv-json-converter',
        label: 'CSV ↔ JSON',
        purpose: 'Convert raw CSV rows with quoted fields into structured JSON arrays.',
      },
      {
        toolId: 'json-formatter',
        label: 'JSON Formatter',
        purpose: 'Indent, minify, and validate syntax errors with line and column positions.',
      },
      {
        toolId: 'yaml-json-converter',
        label: 'YAML ↔ JSON',
        purpose: 'Export validated JSON into readable YAML configuration syntax.',
      },
    ],
  },
  {
    id: 'seo-preparation',
    title: '02. Website SEO Preparation',
    titleFr: '02. Préparation SEO d’un site web',
    description:
      'Draft consistent page metadata, inspect social preview cards, configure crawler directives, and export a clean XML sitemap.',
    steps: [
      {
        toolId: 'meta-tag-generator',
        label: 'Meta Tags',
        purpose: 'Generate title, description, canonical, robots, and social tags.',
      },
      {
        toolId: 'open-graph-preview',
        label: 'OG Preview',
        purpose: 'Verify truncation and copy clean Open Graph tags.',
      },
      {
        toolId: 'robots-txt-generator',
        label: 'Robots.txt',
        purpose: 'Define Allow/Disallow directives and link your sitemap URL.',
      },
      {
        toolId: 'xml-sitemap-generator',
        label: 'XML Sitemap',
        purpose: 'Validate canonical URLs and download sitemap.xml.',
      },
    ],
  },
  {
    id: 'text-processing',
    title: '03. Developer Text Processing',
    titleFr: '03. Traitement de texte développeur',
    description:
      'Safely encode query components, convert UTF-8 text to Base64, and inspect resulting patterns with capture groups.',
    steps: [
      {
        toolId: 'url-codec',
        label: 'URL Encoder',
        purpose: 'Percent-encode Unicode query values cleanly.',
      },
      {
        toolId: 'base64-codec',
        label: 'Base64 Codec',
        purpose: 'Encode or decode UTF-8 text safely without corrupting accents.',
      },
      {
        toolId: 'regex-tester',
        label: 'Regex Tester',
        purpose: 'Match patterns, inspect capture groups, and verify edge cases.',
      },
    ],
  },
];
