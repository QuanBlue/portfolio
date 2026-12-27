/** Pure helpers deciding which portfolio sections hold unpublished Admin edits. */
import { normalizePortfolioData, type PortfolioData } from '../data/portfolio';

export type PortfolioKey = keyof PortfolioData;

/** Top-level keys whose normalized content differs. The activity log alone never counts as an edit. */
export function diffPortfolioKeys(base: PortfolioData, current: PortfolioData): PortfolioKey[] {
  const a = normalizePortfolioData(base);
  const b = normalizePortfolioData(current);
  return (Object.keys(b) as PortfolioKey[]).filter(
    (k) => k !== 'recentActivity' && JSON.stringify(a[k]) !== JSON.stringify(b[k]),
  );
}

/** Snapshot of only the edited sections, so untouched sections keep following the live data. */
export function buildDraft(current: PortfolioData, keys: PortfolioKey[]): Partial<PortfolioData> | null {
  if (keys.length === 0) return null;
  const picked = Object.fromEntries([...keys, 'recentActivity' as const].map((k) => [k, current[k]]));
  return structuredClone(picked) as Partial<PortfolioData>;
}
