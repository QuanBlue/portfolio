import { describe, expect, it } from 'vitest';
import { defaultPortfolioData, mergePortfolioData, normalizePortfolioData } from '../src/data/portfolio';
import { buildDraft, diffPortfolioKeys } from '../src/lib/admin-draft';
import { formatStarCount, parseGitHubRepo } from '../src/lib/github-stars';
import { renderHeroSocials, renderProjectCards } from '../src/lib/render';
import { setOtherSocialLinks, setSocialLink } from '../src/lib/socials';

const fresh = () => normalizePortfolioData(structuredClone(defaultPortfolioData));

describe('admin drafts', () => {
  it('stores only edited sections and restores them over newer live data', () => {
    const base = fresh();
    const edited = fresh();
    edited.projects[0].title = 'Edited';
    const keys = diffPortfolioKeys(base, edited);
    expect(keys).toEqual(['projects']);
    const draft = buildDraft(edited, keys);
    expect(Object.keys(draft!).sort()).toEqual(['projects', 'recentActivity']);

    const live = fresh();
    live.identity.name = 'Changed elsewhere';
    const restored = mergePortfolioData(live, draft);
    expect(restored.projects[0].title).toBe('Edited');
    expect(restored.identity.name).toBe('Changed elsewhere');
  });

  it('has no draft for untouched data or activity-only changes', () => {
    const edited = fresh();
    edited.recentActivity = [{ id: 'a', text: 'x', when: 'now', color: 'navy' }];
    expect(diffPortfolioKeys(fresh(), edited)).toEqual([]);
    expect(buildDraft(edited, [])).toBeNull();
  });
});

describe('GitHub stars', () => {
  it('recognizes repositories only', () => {
    expect(parseGitHubRepo('https://github.com/QuanBlue/k9w')).toBe('QuanBlue/k9w');
    expect(parseGitHubRepo('https://github.com/QuanBlue/k9w.git')).toBe('QuanBlue/k9w');
    expect(parseGitHubRepo('https://github.com/QuanBlue/k9w/tree/main')).toBe('QuanBlue/k9w');
    for (const url of ['https://github.com/QuanBlue', 'https://github.com/orgs/x/repositories', 'https://gitlab.com/a/b', '', 'nope']) {
      expect(parseGitHubRepo(url)).toBeNull();
    }
  });
  it('formats counts and keeps the badge hidden until a count is loaded', () => {
    expect([0, 999, 1234, 125000].map(formatStarCount)).toEqual(['0', '999', '1.2k', '125k']);
    const p = { ...fresh().projects[0], link: 'https://github.com/QuanBlue/k9w' };
    expect(renderProjectCards([p])).toMatch(/data-gh-stars="QuanBlue\/k9w" hidden/);
    expect(renderProjectCards([{ ...p, link: 'https://github.com/QuanBlue' }])).not.toContain('data-gh-stars');
  });
});

describe('social links', () => {
  it('adds, replaces and removes a platform without duplicates', () => {
    const id = fresh().identity;
    expect(setSocialLink(id, 'facebook', 'https://facebook.com/a')).toBe(true);
    expect(setSocialLink(id, 'facebook', 'https://facebook.com/b')).toBe(true);
    expect(id.socials!.filter((s) => s.platform === 'facebook').map((s) => s.url)).toEqual(['https://facebook.com/b']);
    expect(id.socials!.some((s) => s.platform === 'github')).toBe(true);
    expect(renderHeroSocials(id)).toContain('is-facebook');
    expect(setSocialLink(id, 'facebook', 'https://face')).toBe(false);
    expect(id.socials!.some((s) => s.platform === 'facebook')).toBe(false);
  });
  it('replaces other links and reports rejected ones', () => {
    const id = fresh().identity;
    setOtherSocialLinks(id, ['github'], ['https://t.me/a', 'https://github.com/x', '']);
    expect(id.socials!.map((s) => s.platform)).toEqual(['github', 'telegram']);
    expect(setOtherSocialLinks(id, ['github'], ['https://github.com/x'])).toEqual(['https://github.com/x']);
  });
});
