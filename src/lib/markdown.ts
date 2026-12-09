import { esc, safeUrl } from './render';

export interface MarkdownHeading {
  depth: number;
  slug: string;
  text: string;
}

export function slugifyHeading(text: string): string {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-') || 'section';
}

function inlineFormat(raw: string): string {
  // Extract inline code spans first so formatting rules never mangle code
  const codeSpans: string[] = [];
  let text = String(raw || '').replace(/`([^`]+)`/g, (_m, code) => {
    const idx = codeSpans.length;
    codeSpans.push(
      `<code class="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 font-mono text-[0.88em] text-emerald-700 dark:text-emerald-300">${esc(code)}</code>`,
    );
    return `@@CODE_SPAN_${idx}@@`;
  });

  // Escape raw HTML
  text = esc(text);

  // Images ![alt](url)
  text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_m, alt, url) => {
    const href = safeUrl(url);
    if (href === '#') return '';
    return `<img src="${esc(href)}" alt="${esc(alt)}" loading="lazy" class="rounded-xl border border-zinc-200 dark:border-zinc-800 max-w-full my-4" />`;
  });

  // Links [label](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, url) => {
    const href = safeUrl(url);
    const isExt = /^https?:\/\//i.test(href);
    const extAttrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${esc(href)}"${extAttrs} class="text-emerald-600 dark:text-emerald-400 underline underline-offset-4 hover:opacity-80">${label}</a>`;
  });

  // Bold & italic
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-[var(--heading)]">$1</strong>');
  text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // Restore code spans
  return text.replace(/@@CODE_SPAN_(\d+)@@/g, (_m, i) => codeSpans[Number(i)] || '');
}

/**
 * Extracts H2-H4 headings from Markdown (skipping fenced code blocks).
 */
export function extractMarkdownHeadings(markdown: string): MarkdownHeading[] {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const out: MarkdownHeading[] = [];
  const used = new Map<string, number>();
  let inFence = false;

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
    out.push({ depth, slug, text });
  }
  return out;
}

/**
 * Safe pure-TS Markdown to semantic HTML renderer.
 * Used at build time for live Supabase blog overrides and dynamically in /blog/view.
 */
export function renderMarkdown(markdown: string): string {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const htmlParts: string[] = [];
  const usedSlugs = new Map<string, number>();

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      const langHeader = lang
        ? `<div class="px-3 py-1 border-b border-zinc-800 text-[10px] font-mono uppercase tracking-wider text-zinc-400">${esc(lang)}</div>`
        : '';
      htmlParts.push(
        `<pre class="my-4 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100 overflow-x-auto">${langHeader}<code class="block p-4 font-mono text-xs sm:text-[13px] leading-relaxed">${esc(codeLines.join('\n'))}</code></pre>`,
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      htmlParts.push('<hr class="my-6 border-zinc-200 dark:border-zinc-800" />');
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
      const cls =
        level === 1
          ? 'text-2xl font-bold font-mono text-[var(--heading)] mt-6 mb-3'
          : level === 2
            ? 'text-xl font-bold font-mono text-[var(--heading)] mt-8 mb-3 pb-1.5 border-b border-zinc-200 dark:border-zinc-800 scroll-mt-24'
            : 'text-base font-bold text-[var(--heading)] mt-5 mb-2 scroll-mt-24';
      htmlParts.push(`<h${level} id="${esc(slug)}" class="${cls}">${inlineFormat(hMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      htmlParts.push(
        `<blockquote class="my-4 pl-4 border-l-2 border-emerald-500 text-zinc-600 dark:text-zinc-300 italic">${inlineFormat(quoteLines.join(' '))}</blockquote>`,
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
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(parseRow(lines[i]));
        i++;
      }
      htmlParts.push(
        `<div class="my-4 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800"><table class="w-full text-left text-xs sm:text-sm border-collapse"><thead class="bg-zinc-100 dark:bg-zinc-900 font-mono text-[var(--heading)]"><tr>${headers.map((h) => `<th class="px-3 py-2 border-b border-zinc-200 dark:border-zinc-800">${inlineFormat(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr class="border-b border-zinc-200 dark:border-zinc-800 last:border-b-0">${r.map((c) => `<td class="px-3 py-2 text-[var(--text-body)]">${inlineFormat(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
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
      htmlParts.push(
        `<ul class="my-3 space-y-1.5 list-disc list-inside text-[var(--text-body)]">${items.map((it) => `<li>${inlineFormat(it)}</li>`).join('')}</ul>`,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      htmlParts.push(
        `<ol class="my-3 space-y-1.5 list-decimal list-inside text-[var(--text-body)]">${items.map((it) => `<li>${inlineFormat(it)}</li>`).join('')}</ol>`,
      );
      continue;
    }

    // Paragraph (consume consecutive non-block lines)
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
    htmlParts.push(`<p class="my-3 leading-relaxed text-[var(--text-body)]">${inlineFormat(para.join(' '))}</p>`);
  }

  return htmlParts.join('\n');
}
