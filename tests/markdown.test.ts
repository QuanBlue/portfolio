import { describe, expect, it } from 'vitest';
import { extractMarkdownHeadings, renderMarkdown } from '../src/lib/markdown';

describe('Container Yard Markdown renderer & XSS safety', () => {
  it('renders H2 as Hold N, code fences as Cargo Manifest, and warning callouts as Placards', () => {
    const md = [
      '## First Hold',
      '',
      'Some **bold** and `inline` text.',
      '',
      '```yaml title="vpa.yaml"',
      'apiVersion: autoscaling.k8s.io/v1',
      '```',
      '',
      '> [!warning] Keep HPA and VPA separate.',
      '',
      '## Second Hold',
    ].join('\n');

    const html = renderMarkdown(md);
    expect(html).toContain('<span class="no">Hold 1</span>');
    expect(html).toContain('<span class="no">Hold 2</span>');
    expect(html).toContain('Cargo Manifest: vpa.yaml');
    expect(html).toContain('<span>YAML</span>');
    expect(html).toContain('class="placard"');
    expect(html).toContain('Operational warning:');

    const headings = extractMarkdownHeadings(md);
    expect(headings).toHaveLength(2);
    expect(headings[0].holdNumber).toBe(1);
    expect(headings[1].holdNumber).toBe(2);
  });

  it('neutralizes inline scripts, SVG images, and javascript links', () => {
    const xss = [
      '<script>alert(1)</script>',
      '[click](javascript:alert(2))',
      '![bad](data:image/svg+xml;base64,PHN2Zz4=)',
      'Literal @@TOK_0@@ token test',
    ].join('\n\n');

    const html = renderMarkdown(xss);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('data:image/svg+xml');
  });
});
