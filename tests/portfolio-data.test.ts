import { describe, expect, it } from 'vitest';
import {
  defaultPortfolioData,
  generateIsoContainerCode,
  mergePortfolioData,
  normalizeContainerColor,
  normalizePortfolioData,
  normalizeProjectStatus,
} from '../src/data/portfolio';
import { getHeroProjects } from '../src/lib/render';
import { parseSocialUrl } from '../src/lib/socials';

describe('portfolio data normalization & backward compatibility', () => {
  it('maps legacy theme colors and statuses cleanly', () => {
    expect(normalizeContainerColor('blue')).toBe('navy');
    expect(normalizeContainerColor('emerald')).toBe('teal');
    expect(normalizeContainerColor('orange')).toBe('rust');
    expect(normalizeContainerColor('yellow')).toBe('gold');
    expect(normalizeContainerColor('purple')).toBe('purple');

    expect(normalizeProjectStatus('ONLINE')).toBe('Running');
    expect(normalizeProjectStatus('MAINTENANCE')).toBe('Paused');
    expect(normalizeProjectStatus('In Development')).toBe('In Development');
  });

  it('normalizes legacy Supabase override payloads without losing data', () => {
    const legacy = {
      identity: {
        name: 'Quan Nguyen',
        role: 'SRE Lead',
        email: 'quan@example.com',
        location: 'HCMC',
        bio: 'Updated bio',
        github: { handle: '@QuanBlue', url: 'https://github.com/QuanBlue' },
        linkedin: { handle: 'in/quanblue', url: 'https://linkedin.com/in/quanblue' },
      },
      experience: [
        {
          id: 'exp-1',
          role: 'DevOps',
          company: 'Viettel',
          period: '07/2025 ─ Present',
          isCurrent: true,
          bullets: ['Kubernetes'],
        },
        {
          id: 'exp-2',
          role: 'SysAdmin',
          company: 'Legacy Co',
          period: '01/2024 ─ 06/2025',
          isCurrent: false,
          bullets: ['Linux'],
        },
      ],
      projects: [
        {
          id: 'p1',
          title: 'k9w',
          shortDesc: 'Web k9s',
          description: 'Full desc',
          tags: ['Go'],
          link: 'https://github.com/QuanBlue/k9w',
          color: 'orange' as any,
          status: 'ONLINE' as any,
        },
      ],
      education: [
        {
          id: 'edu-1',
          school: 'HCMUS',
          degree: 'B.Sc.',
          period: '2019 ─ 2023',
          description: 'GPA 3.64',
        },
      ],
      certifications: [
        {
          id: 'c1',
          name: 'CKA',
          issuer: 'CNCF',
          issueDate: '2024-06-15',
        },
      ],
    };

    const merged = mergePortfolioData(defaultPortfolioData, legacy as any);
    expect(merged.identity.name).toBe('Quan Nguyen');
    expect(merged.identity.shipName).toBe(defaultPortfolioData.identity.shipName);
    expect(merged.experience[0].portStatus).toBe('current');
    expect(merged.experience[0].companyLogo).toBeUndefined();
    expect(merged.experience[0].media).toEqual([]);
    expect(merged.experience[1].portStatus).toBe('past');

    const enriched = normalizePortfolioData({
      experience: [
        {
          id: 'exp-rich',
          role: 'DevOps',
          company: 'Acme',
          period: '01/2024 ─ Present',
          portStatus: 'current',
          location: 'HCMC',
          companyLogo: 'https://cdn.example.com/a.png',
          companyUrl: 'https://acme.example.com',
          companyAbout: 'Cloud infra team',
          bullets: ['SRE'],
          media: [{ src: 'https://cdn.example.com/1.png', caption: 'Lab' }],
        },
      ],
    });
    expect(enriched.experience[0].location).toBe('HCMC');
    expect(enriched.experience[0].companyLogo).toBe('https://cdn.example.com/a.png');
    expect(enriched.experience[0].companyUrl).toBe('https://acme.example.com');
    expect(enriched.experience[0].companyAbout).toBe('Cloud infra team');
    expect(enriched.experience[0].media).toEqual([{ src: 'https://cdn.example.com/1.png', caption: 'Lab' }]);
    expect(merged.projects[0].color).toBe('rust');
    expect(merged.projects[0].status).toBe('Running');
    expect(merged.projects[0].featuredInHero).toBe(true);
    expect(merged.education[0].startYear).toBe('2019');
    expect(merged.education[0].endYear).toBe('2023');
    expect(merged.certifications[0].year).toBe('2024');
  });

  it('caps hero pinned projects at maximum 3 and falls back gracefully', () => {
    const norm = normalizePortfolioData({
      projects: [
        { id: '1', title: 'A', featuredInHero: true, color: 'navy', status: 'Running', containerCode: 'T1', shortDesc: '', description: '', features: [], tags: [], link: '', media: [] },
        { id: '2', title: 'B', featuredInHero: true, color: 'rust', status: 'Running', containerCode: 'T2', shortDesc: '', description: '', features: [], tags: [], link: '', media: [] },
        { id: '3', title: 'C', featuredInHero: true, color: 'teal', status: 'Running', containerCode: 'T3', shortDesc: '', description: '', features: [], tags: [], link: '', media: [] },
        { id: '4', title: 'D', featuredInHero: true, color: 'gold', status: 'Running', containerCode: 'T4', shortDesc: '', description: '', features: [], tags: [], link: '', media: [] },
      ],
    });
    const hero = getHeroProjects(norm.projects);
    expect(hero).toHaveLength(3);
    expect(hero.map((p) => p.id)).toEqual(['1', '2', '3']);
  });

  it('generates deterministic ISO container codes', () => {
    expect(generateIsoContainerCode('TQDU', 'k9w')).toBe(generateIsoContainerCode('TQDU', 'k9w'));
    expect(generateIsoContainerCode('TQBU', 'why-i-built-k9w')).toMatch(/^TQBU [0-9A-F]{6}$/);
  });

  it('sanitizes blog slugs against path traversal and handles malformed percent-encoding in socials', () => {
    const norm = normalizePortfolioData({
      blog: [{ id: 'x', slug: '../../etc/passwd', title: 'Bad', description: '', pubDate: '2026-01-01', category: 'K8s', tags: [], content: '' }],
    });
    expect(norm.blog[0].slug).not.toContain('/');
    expect(norm.blog[0].slug).not.toContain('..');
    expect(() => parseSocialUrl('https://github.com/%E0%A4%A')).not.toThrow();
  });
});
