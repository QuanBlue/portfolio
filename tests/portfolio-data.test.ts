import { describe, expect, it } from 'vitest';
import {
  PROJECT_STATUS_OPTIONS,
  defaultPortfolioData,
  generateIsoContainerCode,
  getAvatarImageStyle,
  getImageFrameStyle,
  getProjectStatusMeta,
  mergePortfolioData,
  normalizeContainerColor,
  normalizeImageFrame,
  normalizePortfolioData,
  normalizeProjectStatus,
  resolveCargoSkillColors,
} from '../src/data/portfolio';
import { formatExperiencePeriodWithDuration } from '../src/lib/date-range';
import { getHeroProjects } from '../src/lib/render';
import { parseSocialUrl } from '../src/lib/socials';

describe('portfolio data normalization & backward compatibility', () => {
  it('maps legacy theme colors and statuses cleanly', () => {
    expect(normalizeContainerColor('blue')).toBe('navy');
    expect(normalizeContainerColor('emerald')).toBe('teal');
    expect(normalizeContainerColor('orange')).toBe('rust');
    expect(normalizeContainerColor('yellow')).toBe('gold');
    expect(normalizeContainerColor('purple')).toBe('purple');
    expect(normalizeContainerColor('cobalt')).toBe('cobalt');
    expect(normalizeContainerColor('olive')).toBe('olive');
    expect(normalizeContainerColor('crimson')).toBe('crimson');

    expect(normalizeProjectStatus('ONLINE')).toBe('Running');
    expect(normalizeProjectStatus('MAINTENANCE')).toBe('Paused');
    expect(normalizeProjectStatus('In Development')).toBe('In Development');
    expect(normalizeProjectStatus('maintaining')).toBe('Maintaining');
    expect(normalizeProjectStatus('completed')).toBe('Done');
    expect(normalizeProjectStatus('archive')).toBe('Archived');

    expect(PROJECT_STATUS_OPTIONS).toEqual([
      'Running',
      'In Development',
      'Maintaining',
      'Done',
      'Paused',
      'Archived',
    ]);
    expect(getProjectStatusMeta('Maintaining').tone).toBe('maintaining');
    expect(getProjectStatusMeta('Done').tone).toBe('done');
    expect(getProjectStatusMeta('Archived').tone).toBe('archived');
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
          website: 'k9w.dev',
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

  it('upgrades legacy QUAN 03 shipName, clamps avatar framing, and preserves education/project media fields', () => {
    const upgraded = normalizePortfolioData({
      identity: {
        ...defaultPortfolioData.identity,
        shipName: 'QUAN 03',
        avatarPosX: 140,
        avatarPosY: -12,
        avatarZoom: 4.5,
      },
      education: [
        {
          id: 'edu-rich',
          school: 'HCMUS',
          degree: 'M.Sc. Computer Science',
          startDate: '2023-09',
          endDate: '2025-11',
          startYear: '2023',
          endYear: '2025',
          logo: 'https://cdn.example.com/hcmus.png',
          description: 'Distributed systems focus',
        },
      ],
      projects: [
        {
          id: 'p-rich',
          title: 'WikiHub',
          status: 'Maintaining',
          color: 'teal',
          featuredInHero: true,
          containerCode: 'TQDU 111586 4',
          shortDesc: 'Docs hub',
          description: 'Full docs hub',
          features: [],
          tags: ['Python'],
          link: 'https://github.com/QuanBlue/wikihub',
          icon: 'https://cdn.example.com/icon.png',
          thumbnail: 'https://cdn.example.com/thumb.png',
          media: [],
        },
      ],
    });

    expect(upgraded.identity.shipName).toBe('MV THANHQUAN');
    expect(upgraded.identity.avatarPosX).toBe(100);
    expect(upgraded.identity.avatarPosY).toBe(0);
    expect(upgraded.identity.avatarZoom).toBe(2.5);
    expect(getAvatarImageStyle(upgraded.identity)).toBe(
      'object-position: 100% 0%; transform: scale(2.5); transform-origin: 100% 0%;',
    );

    const customShip = normalizePortfolioData({
      identity: {
        ...defaultPortfolioData.identity,
        shipName: 'MV PACIFIC',
      },
    });
    expect(customShip.identity.shipName).toBe('MV PACIFIC');

    expect(upgraded.education[0].startDate).toBe('2023-09');
    expect(upgraded.education[0].endDate).toBe('2025-11');
    expect(upgraded.education[0].logo).toBe('https://cdn.example.com/hcmus.png');
    expect(upgraded.education[0].description).toBe('Distributed systems focus');
    expect(upgraded.projects[0].status).toBe('Maintaining');
    expect(upgraded.projects[0].icon).toBe('https://cdn.example.com/icon.png');
    expect(upgraded.projects[0].thumbnail).toBe('https://cdn.example.com/thumb.png');
  });

  it('normalizes and formats universal ImageFrame across experience, education, project, media, and blog', () => {
    expect(normalizeImageFrame(null)).toBeUndefined();
    expect(normalizeImageFrame({ x: 140, y: -15, zoom: 4.5 })).toEqual({ x: 100, y: 0, zoom: 2.5 });
    expect(getImageFrameStyle({ x: 40, y: 30, zoom: 1.5 }, 'cover')).toBe(
      'object-fit: cover; object-position: 40% 30%; transform: scale(1.5); transform-origin: 40% 30%;',
    );
    expect(getImageFrameStyle({ x: 50, y: 50, zoom: 1 }, 'contain')).toBe(
      'object-fit: contain; object-position: 50% 50%;',
    );
    expect(getImageFrameStyle({ x: 25, y: 75, zoom: 1.4 }, 'contain')).toBe(
      'object-fit: contain; object-position: 50% 50%; transform: translate(20%, -20%) scale(1.4); transform-origin: 50% 50%;',
    );

    const framed = normalizePortfolioData({
      experience: [
        {
          id: 'exp-f',
          role: 'SRE',
          company: 'Viettel',
          period: '01/2024 ─ Present',
          portStatus: 'current',
          bullets: [],
          companyLogo: 'https://cdn.example.com/v.png',
          companyLogoFrame: { x: 45, y: 40, zoom: 1.25 },
          media: [{ src: 'https://cdn.example.com/p.png', posX: 20, posY: 80, zoom: 1.4 }],
        },
      ],
      education: [
        {
          id: 'edu-f',
          school: 'HCMUS',
          degree: 'M.Sc.',
          startYear: '2023',
          endYear: '2025',
          logo: 'https://cdn.example.com/hcmus.png',
          logoFrame: { x: 60, y: 30, zoom: 1.3 },
        },
      ],
      projects: [
        {
          id: 'proj-f',
          title: 'k9w',
          status: 'Running',
          color: 'purple',
          featuredInHero: true,
          containerCode: 'TQGU 720543 9',
          shortDesc: '',
          description: '',
          features: [],
          tags: [],
          link: '',
          icon: 'https://cdn.example.com/i.png',
          iconFrame: { x: 55, y: 45, zoom: 1.2 },
          thumbnail: 'https://cdn.example.com/t.png',
          thumbnailFrame: { x: 30, y: 60, zoom: 1.6 },
          media: [{ src: 'https://cdn.example.com/s1.png', posX: 10, posY: 20, zoom: 1.8 }],
        },
      ],
      blog: [
        {
          id: 'b-f',
          slug: 'framed-post',
          title: 'Framed Post',
          description: '',
          pubDate: '2026-01-01',
          category: 'Kubernetes',
          tags: [],
          coverImage: 'https://cdn.example.com/c.png',
          coverFrame: { x: 35, y: 25, zoom: 1.5 },
          content: '',
        },
      ],
    });

    expect(framed.experience[0].companyLogoFrame).toEqual({ x: 45, y: 40, zoom: 1.25 });
    expect(framed.experience[0].media?.[0]).toEqual({
      src: 'https://cdn.example.com/p.png',
      caption: undefined,
      posX: 20,
      posY: 80,
      zoom: 1.4,
    });
    expect(framed.education[0].logoFrame).toEqual({ x: 60, y: 30, zoom: 1.3 });
    expect(framed.projects[0].iconFrame).toEqual({ x: 55, y: 45, zoom: 1.2 });
    expect(framed.projects[0].thumbnailFrame).toEqual({ x: 30, y: 60, zoom: 1.6 });
    expect(framed.projects[0].media[0].zoom).toBe(1.8);
    expect(framed.blog[0].coverFrame).toEqual({ x: 35, y: 25, zoom: 1.5 });
  });

  it('sanitizes blog slugs against path traversal and handles malformed percent-encoding in socials', () => {
    const norm = normalizePortfolioData({
      blog: [{ id: 'x', slug: '../../etc/passwd', title: 'Bad', description: '', pubDate: '2026-01-01', category: 'K8s', tags: [], content: '' }],
    });
    expect(norm.blog[0].slug).not.toContain('/');
    expect(norm.blog[0].slug).not.toContain('..');
    expect(() => parseSocialUrl('https://github.com/%E0%A4%A')).not.toThrow();
  });

  it('auto-diversifies uniform skill categories while preserving explicit per-tool color variety', () => {
    const uniformColors = resolveCargoSkillColors([
      { id: '1', name: 'Kubernetes', category: 'Infrastructure', color: 'navy' },
      { id: '2', name: 'Docker', category: 'Infrastructure', color: 'navy' },
      { id: '3', name: 'Ansible', category: 'Infrastructure', color: 'navy' },
      { id: '4', name: 'Prometheus', category: 'Infrastructure', color: 'navy' },
      { id: '5', name: 'Linux/Ubuntu', category: 'Infrastructure', color: 'navy' },
    ]);
    expect(new Set(uniformColors).size).toBe(5);
    expect(uniformColors[0]).toBe('navy');

    const explicitVariety = resolveCargoSkillColors([
      { id: 'a', name: 'Go', category: 'Backend', color: 'cobalt' },
      { id: 'b', name: 'Python', category: 'Backend', color: 'crimson' },
    ]);
    expect(explicitVariety).toEqual(['cobalt', 'crimson']);
  });

  it('formats LinkedIn-style experience period strings with inclusive duration', () => {
    expect(
      formatExperiencePeriodWithDuration(
        { startDate: '2024-01', endDate: '', portStatus: 'current', isCurrent: true, period: '01/2024 — Present' },
        new Date(2026, 11, 14),
      ),
    ).toBe('Jan 2024 – Present · 3 yrs');

    expect(
      formatExperiencePeriodWithDuration(
        { startDate: '2024-01', endDate: '2025-06', portStatus: 'past', isCurrent: false, period: '01/2024 — 06/2025' },
        new Date(2026, 11, 14),
      ),
    ).toBe('Jan 2024 – Jun 2025 · 1 yr 6 mos');
  });

  it('syncs verified LinkedIn defaults and falls back cleanly on legacy payloads missing expansion arrays', () => {
    expect(defaultPortfolioData.certifications).toEqual([]);
    expect(defaultPortfolioData.experience[0].company).toBe('Viettel Solutions Corporation');
    expect(defaultPortfolioData.experience[0].location).toBe('District 10, Ho Chi Minh City, Vietnam');
    expect(defaultPortfolioData.education).toHaveLength(2);
    expect(defaultPortfolioData.education[0].badge).toBe('M.Sc.');
    expect(defaultPortfolioData.education[1].badge).toBe('B.Sc.');

    const legacyWithoutNewFields = {
      identity: { ...defaultPortfolioData.identity, resumeUrl: 'https://cdn.example.com/cv.pdf' },
    };
    const merged = mergePortfolioData(defaultPortfolioData, legacyWithoutNewFields);
    expect(merged.identity.resumeUrl).toBe('https://cdn.example.com/cv.pdf');
    expect(merged.caseStudies.length).toBe(3);
    expect(merged.showcases.length).toBe(3);
    expect(merged.portInfra.length).toBe(3);
    expect(merged.highlights.length).toBe(3);
  });
});
