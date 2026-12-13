import { esc, safeHref, safeMediaSrc } from './sanitize';

export interface MarkdownHeading {
  depth: number;
  slug: string;
  text: string;
  holdNumber?: number;
}

export function slugifyHeading(text: string): string {
  return (
    String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || 'section'
  );
}

function formatSimpleEmphasis(rawEscaped: string): string {
  return rawEscaped
    .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');
}

function inlineFormat(rawInput: string): string {
  // Strip NUL bytes so sentinel tokens cannot be forged by input
  let text = String(rawInput || '').replace(/\u0000/g, '');
  const tokens: string[] = [];
  const pushToken = (html: string): string => {
    const idx = tokens.length;
    tokens.push(html);
    return `\u0000TOK_${idx}\u0000`;
  };

  // 1. Extract inline code spans first
  text = text.replace(/`([^`\n]+)`/g, (_m, code) => pushToken(`<code>${esc(code)}</code>`));

  // 2. Extract images ![alt](url)
  text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_m, alt, url) => {
    const src = safeMediaSrc(url);
    if (!src) return '';
    return pushToken(`<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" class="prose-img" />`);
  });

  // 3. Extract links [label](url)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_m, label, url) => {
    const href = safeHref(url, '#');
    const isExt = /^https?:\/\//i.test(href);
    const extAttrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
    // Allow inline code or bold/italic inside link text (note: code tokens may already exist inside label)
    const formattedLabel = formatSimpleEmphasis(esc(label));
    return pushToken(`<a href="${esc(href)}"${extAttrs}>${formattedLabel}</a>`);
  });

  // 4. Escape remaining raw HTML and apply bold/italic
  text = formatSimpleEmphasis(esc(text));

  // 5. Restore tokens in a single pass (one level restores link labels containing code spans safely)
  const restore = (s: string) => s.replace(/\u0000TOK_(\d+)\u0000/g, (_m, i) => tokens[Number(i)] || '');
  return restore(restore(text));
}

function highlightCodeLine(line: string, lang: string): string {
  const l = lang.toLowerCase();
  const trimmed = line.trim();
  if (!trimmed) return '';

  // Comments
  if ((l === 'sh' || l === 'bash' || l === 'shell' || l === 'yaml' || l === 'yml' || l === 'toml') && trimmed.startsWith('#')) {
    return `<span class="tok-cmt">${esc(line)}</span>`;
  }

  // YAML key: value highlighting
  if (l === 'yaml' || l === 'yml') {
    const m = /^(\s*(?:-\s+)?)([A-Za-z0-9_.-]+)(:)(\s*)(.*)$/.exec(line);
    if (m) {
      const val = m[5];
      const valHtml = /^["'].*["']$/.test(val.trim())
        ? `<span class="tok-str">${esc(val)}</span>`
        : esc(val);
      return `${esc(m[1])}<span class="tok-key">${esc(m[2])}</span>${esc(m[3])}${esc(m[4])}${valHtml}`;
    }
  }

  return esc(line);
}

function parseFenceHeader(rawHeader: string): { lang: string; title: string } {
  const s = rawHeader.trim();
  if (!s) return { lang: 'TEXT', title: '' };
  const parts = s.split(/\s+/);
  const lang = parts[0] || 'text';
  const rest = parts.slice(1).join(' ');
  const titleMatch = /title=["']([^"']+)["']/.exec(rest);
  const title = titleMatch ? titleMatch[1] : rest;
  return { lang, title };
}

/**
 * Extracts H2-H4 headings from Markdown (skipping fenced code blocks).
 */
export function extractMarkdownHeadings(markdown: string): MarkdownHeading[] {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const out: MarkdownHeading[] = [];
  const used = new Map<string, number>();
  let inFence = false;
  let holdCounter = 0;

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{2,4})\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const depth = m[1].length;
    const text = m[2].replace(/\*\*/g, '').replace(/`/g, '').trim();
    const baseSlug = slugifyHeading(text);
    const count = used.get(baseSlug) || 0;
    used.set(baseSlug, count + 1);
    const slug = count === 0 ? baseSlug : `${baseSlug}-${count}`;
    if (depth === 2) holdCounter++;
    out.push({ depth, slug, text, holdNumber: depth === 2 ? holdCounter : undefined });
  }
  return out;
}

/**
 * Safe pure-TS Markdown to Container Yard semantic HTML renderer.
 * Renders H2 as `Hold N`, fenced code as `Cargo Manifest`, and blockquotes as `Placard` callouts.
 */
export function renderMarkdown(markdown: string): string {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const htmlParts: string[] = [];
  const usedSlugs = new Map<string, number>();
  let holdCounter = 0;

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block -> Cargo Manifest
    if (trimmed.startsWith('```')) {
      const { lang, title } = parseFenceHeader(trimmed.slice(3));
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      const captionLeft = title ? `Cargo Manifest: ${esc(title)}` : 'Cargo Manifest';
      const captionRight = esc(lang.toUpperCase());
      const highlighted = codeLines.map((ln) => highlightCodeLine(ln, lang)).join('\n');
      htmlParts.push(
        `<figure class="manifest"><figcaption class="mh"><span>${captionLeft}</span><span>${captionRight}</span></figcaption><pre><code>${highlighted}</code></pre></figure>`,
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      htmlParts.push('<hr class="yard-hr" />');
      i++;
      continue;
    }

    // Headings
    const hMatch = /^(#{1,4})\s+(.+?)\s*$/.exec(trimmed);
    if (hMatch) {
      const level = hMatch[1].length;
      const cleanText = hMatch[2].replace(/\*\*/g, '').replace(/`/g, '').trim();
      const baseSlug = slugifyHeading(cleanText);
      const c = usedSlugs.get(baseSlug) || 0;
      usedSlugs.set(baseSlug, c + 1);
      const slug = c === 0 ? baseSlug : `${baseSlug}-${c}`;
      if (level === 2) {
        holdCounter++;
        htmlParts.push(
          `<h2 id="${esc(slug)}" class="hold"><span class="no">Hold ${holdCounter}</span><span class="hold-title">${inlineFormat(hMatch[2])}</span></h2>`,
        );
      } else {
        htmlParts.push(`<h${level} id="${esc(slug)}" class="subhold">${inlineFormat(hMatch[2])}</h${level}>`);
      }
      i++;
      continue;
    }

    // Blockquote / Warning Placard
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      let joined = quoteLines.join(' ').trim();
      let prefixStrong = '';
      const alertMatch = /^\[!(warning|note|caution|cảnh báo|important)\]\s*/i.exec(joined);
      if (alertMatch) {
        joined = joined.slice(alertMatch[0].length).trim();
        prefixStrong = '<strong>Operational warning:</strong> ';
      }
      htmlParts.push(
        `<aside class="placard"><span class="diamond" aria-hidden="true"><span>!</span></span><p>${prefixStrong}${inlineFormat(joined)}</p></aside>`,
      );
      continue;
    }

    // Markdown table
    if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(parseRow(lines[i]));
        i++;
      }
      htmlParts.push(
        `<div class="prose-table-wrap"><table class="prose-table"><thead><tr>${headers.map((h) => `<th>${inlineFormat(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inlineFormat(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      );
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
        i++;
      }
      htmlParts.push(`<ul class="prose-list">${items.map((it) => `<li>${inlineFormat(it)}</li>`).join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      htmlParts.push(`<ol class="prose-list">${items.map((it) => `<li>${inlineFormat(it)}</li>`).join('')}</ol>`);
      continue;
    }

    // Paragraph
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim())
    ) {
      para.push(lines[i].trim());
      i++;
    }
    htmlParts.push(`<p>${inlineFormat(para.join(' '))}</p>`);
  }

  return htmlParts.join('\n');
}
