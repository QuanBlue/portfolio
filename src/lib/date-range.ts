/**
 * Date & calendar range helpers for Experience, Education, and Blog posts.
 * English-only formatting supporting legacy period migration cleanly.
 */

const MONTH_MAP: Record<string, string> = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', sept: '09', september: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12',
};

const PRESENT_RE = /^(present|current|now|hiện tại|nay)$/i;

export function parseMonthToken(token?: string | null): string {
  const s = String(token ?? '').trim();
  if (!s) return '';

  let m = s.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (m) {
    const mo = Number(m[2]);
    if (mo >= 1 && mo <= 12) return `${m[1]}-${String(mo).padStart(2, '0')}`;
  }

  m = s.match(/^(\d{1,2})\/(\d{4})$/);
  if (m) {
    const mo = Number(m[1]);
    if (mo >= 1 && mo <= 12) return `${m[2]}-${String(mo).padStart(2, '0')}`;
  }

  m = s.match(/^([a-zA-Z]+)[\s,.-]+(\d{4})$/);
  if (m) {
    const mapped = MONTH_MAP[m[1].toLowerCase()];
    if (mapped) return `${m[2]}-${mapped}`;
  }

  m = s.match(/^((?:19|20)\d{2})$/);
  if (m) return `${m[1]}-01`;

  return '';
}

export function inferMonthRange(item?: {
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  portStatus?: string;
  period?: string;
} | null): { startDate: string; endDate: string; isCurrent: boolean } {
  if (!item) return { startDate: '', endDate: '', isCurrent: false };
  if (item.startDate !== undefined || item.endDate !== undefined) {
    const isCurrent = Boolean(item.isCurrent) || item.portStatus === 'current';
    return {
      startDate: parseMonthToken(item.startDate) || (item.startDate ?? ''),
      endDate: isCurrent ? '' : parseMonthToken(item.endDate) || (item.endDate ?? ''),
      isCurrent,
    };
  }
  const period = String(item.period ?? '').trim();
  if (!period) return { startDate: '', endDate: '', isCurrent: Boolean(item.isCurrent) };
  const parts = period.split(/\s*(?:─|—|–|-|\bto\b|\bđến\b)\s*/i).filter(Boolean);
  const startDate = parseMonthToken(parts[0] ?? '');
  const isCurrent = Boolean(item.isCurrent) || PRESENT_RE.test((parts[1] ?? '').trim());
  const endDate = isCurrent ? '' : parseMonthToken(parts[1] ?? '');
  return { startDate, endDate, isCurrent };
}

export function formatMonthDisplay(ym?: string | null): string {
  const s = String(ym ?? '').trim();
  const m = s.match(/^(\d{4})-(\d{2})$/);
  if (!m) return '';
  return `${m[2]}/${m[1]}`;
}

export function formatMonthRangePeriod(
  startDate?: string,
  endDate?: string,
  portStatus: 'past' | 'current' | 'planned' = 'past',
): string {
  if (portStatus === 'planned') return 'Upcoming';
  const start = formatMonthDisplay(startDate);
  if (portStatus === 'current') {
    return start ? `${start} — Present` : 'Present';
  }
  const end = formatMonthDisplay(endDate);
  if (start && end) return `${start} — ${end}`;
  return start || end || '';
}

const SHORT_MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonthNameYear(ym?: string | null): { label: string; year: number; month: number } | null {
  const s = String(ym ?? '').trim();
  const m = s.match(/^(\d{4})-(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  return {
    label: `${SHORT_MONTH_NAMES[month - 1]} ${year}`,
    year,
    month,
  };
}

function formatTotalMonthsDuration(totalMonths: number): string {
  if (!Number.isFinite(totalMonths) || totalMonths < 1) return '';
  const yrs = Math.floor(totalMonths / 12);
  const mos = totalMonths % 12;
  const parts: string[] = [];
  if (yrs > 0) parts.push(`${yrs} ${yrs === 1 ? 'yr' : 'yrs'}`);
  if (mos > 0) parts.push(`${mos} ${mos === 1 ? 'mo' : 'mos'}`);
  return parts.join(' ');
}

export function formatExperiencePeriodWithDuration(
  item: {
    startDate?: string;
    endDate?: string;
    isCurrent?: boolean;
    portStatus?: string;
    period?: string;
  },
  now: Date = new Date(),
): string {
  if (item.portStatus === 'planned') return item.period || 'Upcoming';
  const range = inferMonthRange(item);
  const start = formatMonthNameYear(range.startDate);
  if (!start) {
    return String(item.period || '').trim();
  }
  const isCurrent = Boolean(range.isCurrent) || item.portStatus === 'current';
  const end = isCurrent ? null : formatMonthNameYear(range.endDate);
  const endLabel = isCurrent ? 'Present' : end?.label || '';
  if (!endLabel) return start.label;

  const endYear = isCurrent ? now.getFullYear() : end!.year;
  const endMonth = isCurrent ? now.getMonth() + 1 : end!.month;
  const totalMonths = (endYear - start.year) * 12 + (endMonth - start.month) + 1;
  const duration = formatTotalMonthsDuration(totalMonths);
  return `${start.label} – ${endLabel}${duration ? ` · ${duration}` : ''}`;
}

export function formatDisplayDate(raw?: string | null): string {
  const s = String(raw ?? '').trim();
  if (!s) return '—';
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const yyyy = d.getUTCFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  return s;
}

export function formatShortCodeDate(raw?: string | null): string {
  const s = String(raw ?? '').trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `TQ ${iso[3]}${iso[2]}`;
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    return `TQ ${dd}${mm}`;
  }
  return 'TQ 0000';
}

export function normalizeDateInputValue(raw?: string | null): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return s;
  m = s.match(/^(\d{4})-(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}-01`;
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const d = Number(m[1]);
    const mo = Number(m[2]);
    if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12) {
      return `${m[3]}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  const ym = parseMonthToken(s);
  if (ym) return `${ym}-01`;
  return '';
}
