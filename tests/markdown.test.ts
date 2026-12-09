import { describe, expect, it } from 'vitest';
import { extractMarkdownHeadings, renderMarkdown } from '../src/lib/markdown';

describe('Safe Markdown Renderer & TOC Extractor', () => {
  it('renders headings, code blocks, lists, links, and escapes unsafe HTML', () => {
    const md = [
      '## Architecture',
      '',
      'Uses **FastAPI** + `Next.js` and [WikiHub](https://github.com/QuanBlue/wiki-hub).',
      '',
      '```bash',
      'docker compose up -d',
      '```',
      '',
      '- RBAC access control',
      '- Immutable revisions',
      '',
      '<script>alert(1)</script>',
    ].join('\n');

    const headings = extractMarkdownHeadings(md);
    expect(headings).toEqual([{ depth: 2, slug: 'architecture', text: 'Architecture' }]);

    const html = renderMarkdown(md);
    expect(html).toContain('<h2 id="architecture"');
    expect(html).toContain('docker compose up -d');
    expect(html).toContain('<li>RBAC access control</li>');
    expect(html).toContain('href="https://github.com/QuanBlue/wiki-hub"');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});
