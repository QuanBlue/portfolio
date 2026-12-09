/**
 * Date & calendar range helpers for Experience, Education, and Certifications.
 * Supports migrating legacy free-form period text (e.g. "01/2024 - Present", "Dec 2023 – Nov 2024")
 * to structured YYYY-MM / YYYY-MM-DD calendar values while preserving non-date labels.
 */

const MONTH_MAP: Record<string, string> = {
  jan: '01',
  january: '01',
  feb: '02',
  february: '02',
  mar: '03',
  march: '03',
  apr: '04',
  april: '04',
  may: '05',
  jun: '06',
  june: '06',
  jul: '07',
  july: '07',
  aug: '08',
  august: '08',
  sep: '09',
  sept: '09',
  september: '09',
  oct: '10',
  october: '10',
  nov: '11',
  november: '11',
  dec: '12',
  december: '12',
};

const PRESENT_RE = /^(present|current|now|hiện tại|nay)$/i;

/**
 * Parses a single month/year token into HTML `<input type="month">` format (`YYYY-MM`).
 * Returns `''` for non-date tokens like `"Capstone Thesis"`.
 */
export function parseMonthToken(token?: string | null): string {
  const s = String(token ?? '').trim();
  if (!s) return '';

  // YYYY-MM or YYYY-MM-DD
  let m = s.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (m) {
    const mo = Number(m[2]);
    if (mo >= 1 && mo <= 12) return `${m[1]}-${String(mo).padStart(2, '0')}`;
  }

  // MM/YYYY or M/YYYY
  m = s.match(/^(\d{1,2})\/(\d{4})$/);
  if (m) {
    const mo = Number(m[1]);
    if (mo >= 1 && mo <= 12) return `${m[2]}-${String(mo).padStart(2, '0')}`;
  }

  // Vietnamese: "Tháng 7 2025", "Tháng 12/2023", "T7/2025", "Th 01, 2024"
  m = s.match(/^(?:tháng|thg|th|t)\s*\.?\s*(\d{1,2})[\s,/-]+(\d{4})$/i);
  if (m) {
    const mo = Number(m[1]);
    if (mo >= 1 && mo <= 12) return `${m[2]}-${String(mo).padStart(2, '0')}`;
  }

  // English month name + year: "Jan 2024", "Dec, 2023", "September 2019"
  m = s.match(/^([a-zA-Z]+)[\s,.-]+(\d{4})$/);
  if (m) {
    const mapped = MONTH_MAP[m[1].toLowerCase()];
    if (mapped) return `${m[2]}-${mapped}`;
  }

  // Bare 4-digit year: "2019" -> "2019-01"
  m = s.match(/^((?:19|20)\d{2})$/);
  if (m) {
    return `${m[1]}-01`;
  }

  return '';
}

/**
 * Infers structured `{ startDate, endDate, isCurrent }` from an Experience or Education item.
 */
export function inferMonthRange(item?: {
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  period?: string;
} | null): { startDate: string; endDate: string; isCurrent: boolean } {
  if (!item) return { startDate: '', endDate: '', isCurrent: false };

  if (item.startDate !== undefined || item.endDate !== undefined) {
    const isCurrent = Boolean(item.isCurrent);
    return {
      startDate: parseMonthToken(item.startDate) || (item.startDate ?? ''),
      endDate: isCurrent ? '' : parseMonthToken(item.endDate) || (item.endDate ?? ''),
      isCurrent,
    };
  }

  const period = String(item.period ?? '').trim();
  if (!period) {
    return { startDate: '', endDate: '', isCurrent: Boolean(item.isCurrent) };
  }

  const parts = period.split(/\s*(?:─|—|–|-|\bto\b|\bđến\b)\s*/i).filter(Boolean);
  const left = parts[0] ?? '';
  const right = parts[1] ?? '';
  const startDate = parseMonthToken(left);
  const isCurrent = Boolean(item.isCurrent) || PRESENT_RE.test(right.trim());
  const endDate = isCurrent ? '' : parseMonthToken(right);

  return { startDate, endDate, isCurrent };
}

/** Formats `YYYY-MM` into `MM/YYYY`. */
export function formatMonthDisplay(ym?: string | null): string {
  const s = String(ym ?? '').trim();
  const m = s.match(/^(\d{4})-(\d{2})$/);
  if (!m) return '';
  return `${m[2]}/${m[1]}`;
}

/** Builds synchronized English and Vietnamese period display strings from calendar fields. */
export function formatMonthRangePeriod(
  startDate?: string,
  endDate?: string,
  isCurrent?: boolean,
): { period: string; period_vi: string } {
  const start = formatMonthDisplay(startDate);
  if (isCurrent) {
    return {
      period: start ? `${start} ─ Present` : 'Present',
      period_vi: start ? `${start} ─ Hiện tại` : 'Hiện tại',
    };
  }
  const end = formatMonthDisplay(endDate);
  if (start && end) {
    const label = `${start} ─ ${end}`;
    return { period: label, period_vi: label };
  }
  const single = start || end;
  return { period: single, period_vi: single };
}

/**
 * Normalizes stored date values (e.g. "2024", "2024-05", "12/05/2024", "2024-05-12")
 * into HTML `<input type="date">` (`YYYY-MM-DD`) format.
 */
export function normalizeDateInputValue(raw?: string | null): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';

  // YYYY-MM-DD
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return s;

  // YYYY-MM -> YYYY-MM-01
  m = s.match(/^(\d{4})-(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}-01`;

  // DD/MM/YYYY
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const d = Number(m[1]);
    const mo = Number(m[2]);
    if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12) {
      return `${m[3]}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }

  // MM/YYYY -> YYYY-MM-01
  m = s.match(/^(\d{1,2})\/(\d{4})$/);
  if (m) {
    const mo = Number(m[1]);
    if (mo >= 1 && mo <= 12) {
      return `${m[2]}-${String(mo).padStart(2, '0')}-01`;
    }
  }

  // English month year -> YYYY-MM-01
  const ym = parseMonthToken(s);
  if (ym) return `${ym}-01`;

  return '';
}
