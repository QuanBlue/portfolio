import { describe, expect, it } from 'vitest';
import {
  formatMonthDisplay,
  formatMonthRangePeriod,
  inferMonthRange,
  normalizeDateInputValue,
  parseMonthToken,
} from '../src/lib/date-range';
import {
  parseSocialUrl,
  resolveIdentitySocials,
  syncLegacySocialFields,
} from '../src/lib/socials';
import {
  parseVideoEmbed,
  renderCerts,
  renderCvSheetHtml,
  renderEditorialHeroSocials,
  renderEducation,
  renderExperience,
  renderProjects,
} from '../src/lib/render';
import {
  renderForkfolioCertificationsHtml,
  renderForkfolioEducationHtml,
  renderForkfolioExperienceHtml,
  renderForkfolioProjectsHtml,
} from '../src/components/forkfolio/forkfolio-renderers';
import {
  renderAsciiCertificationsHtml,
  renderAsciiEducationHtml,
  renderAsciiExperienceHtml,
  renderAsciiProjectsHtml,
} from '../src/components/ascii/ascii-renderers';
import {
  renderKnightCertifications,
  renderKnightEducation,
  renderKnightExperience,
  renderKnightProjects,
} from '../src/themes/core/render-knight';
import { defaultPortfolioData } from '../src/data/portfolio';

describe('Date Range & Calendar Helpers', () => {
  it('parses month/year strings across EN, VI, numeric, and ISO formats', () => {
    expect(parseMonthToken('2024-01')).toBe('2024-01');
    expect(parseMonthToken('01/2024')).toBe('2024-01');
    expect(parseMonthToken('Dec 2023')).toBe('2023-12');
    expect(parseMonthToken('Sep 2019')).toBe('2019-09');
    expect(parseMonthToken('November 2023')).toBe('2023-11');
    expect(parseMonthToken('Tháng 7 2025')).toBe('2025-07');
    expect(parseMonthToken('2019')).toBe('2019-01');
    expect(parseMonthToken('Capstone Thesis')).toBe('');
  });

  it('infers month ranges and Present state from legacy period strings', () => {
    expect(inferMonthRange({ period: '01/2024 - Present', isCurrent: true })).toEqual({
      startDate: '2024-01',
      endDate: '',
      isCurrent: true,
    });
    expect(inferMonthRange({ period: 'Dec 2023 – Present' })).toEqual({
      startDate: '2023-12',
      endDate: '',
      isCurrent: true,
    });
    expect(inferMonthRange({ period: 'Sep 2019 – Nov 2023' })).toEqual({
      startDate: '2019-09',
      endDate: '2023-11',
      isCurrent: false,
    });
    expect(inferMonthRange({ period: 'Capstone Thesis' })).toEqual({
      startDate: '',
      endDate: '',
      isCurrent: false,
    });
  });

  it('formats EN/VI display period strings and normalizes date picker values', () => {
    expect(formatMonthDisplay('2024-01')).toBe('01/2024');
    expect(formatMonthRangePeriod('2024-01', '', true)).toEqual({
      period: '01/2024 ─ Present',
      period_vi: '01/2024 ─ Hiện tại',
    });
    expect(formatMonthRangePeriod('2019-09', '2023-11', false)).toEqual({
      period: '09/2019 ─ 11/2023',
      period_vi: '09/2019 ─ 11/2023',
    });
    expect(normalizeDateInputValue('2024-05-12')).toBe('2024-05-12');
    expect(normalizeDateInputValue('05/2024')).toBe('2024-05-01');
    expect(normalizeDateInputValue('12/05/2024')).toBe('2024-05-12');
    expect(normalizeDateInputValue('2024')).toBe('2024-01-01');
  });
});

describe('Unified Social URL Auto-Detection & Handle Extraction', () => {
  it('auto-detects popular developer, social, and work networks with icons and handles', () => {
    expect(parseSocialUrl('https://github.com/QuanBlue')).toMatchObject({
      platform: 'github',
      label: 'GitHub',
      handle: '@QuanBlue',
      icon: 'fa-brands fa-github',
      verified: 'valid',
    });
    expect(parseSocialUrl('https://github.com/HCMUS-Project-Org')).toMatchObject({
      platform: 'github',
      handle: '@HCMUS-Project-Org',
      verified: 'valid',
    });
    expect(parseSocialUrl('https://www.linkedin.com/in/quanblue/')).toMatchObject({
      platform: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/quanblue',
      icon: 'fa-brands fa-linkedin',
      verified: 'valid',
    });
    expect(parseSocialUrl('https://www.youtube.com/@quanblueee')).toMatchObject({
      platform: 'youtube',
      handle: '@quanblueee',
      icon: 'fa-brands fa-youtube',
      verified: 'valid',
    });
    expect(parseSocialUrl('gitlab.com/quanblue')).toMatchObject({
      platform: 'gitlab',
      url: 'https://gitlab.com/quanblue',
      handle: '@quanblue',
      icon: 'fa-brands fa-gitlab',
      verified: 'valid',
    });
    expect(parseSocialUrl('https://x.com/quanblue_dev')).toMatchObject({
      platform: 'x',
      label: 'X (Twitter)',
      handle: '@quanblue_dev',
      icon: 'fa-brands fa-twitter',
    });
    expect(parseSocialUrl('https://t.me/quanblue')).toMatchObject({
      platform: 'telegram',
      handle: '@quanblue',
      icon: 'fa-brands fa-telegram',
    });
    expect(parseSocialUrl('https://facebook.com/quanblue')).toMatchObject({
      platform: 'facebook',
      handle: '@quanblue',
      icon: 'fa-brands fa-facebook',
    });
    expect(parseSocialUrl('https://viblo.asia/u/quanblue')).toMatchObject({
      platform: 'viblo',
      handle: '@quanblue',
    });
    expect(parseSocialUrl('https://leetcode.com/u/quanblue')).toMatchObject({
      platform: 'leetcode',
      handle: '@quanblue',
    });
    expect(parseSocialUrl('https://hub.docker.com/u/quanblue')).toMatchObject({
      platform: 'dockerhub',
      handle: '@quanblue',
      icon: 'fa-brands fa-docker',
    });
    expect(parseSocialUrl('https://bento.me/quanblue')).toMatchObject({
      platform: 'bento',
      handle: '@quanblue',
    });
    expect(parseSocialUrl('https://zalo.me/0832010601')).toMatchObject({
      platform: 'zalo',
      handle: 'zalo/0832010601',
    });
    expect(parseSocialUrl('https://thanhquan.dev')).toMatchObject({
      platform: 'website',
      handle: 'thanhquan.dev',
      icon: 'fa-solid fa-globe',
      verified: 'valid',
    });
  });

  it('rejects incomplete or unsafe URLs and syncs legacy social fields', () => {
    expect(parseSocialUrl('https://github.com/').verified).toBe('invalid');
    expect(parseSocialUrl('https://linkedin.com/').verified).toBe('invalid');
    expect(parseSocialUrl('javascript:alert(1)').verified).toBe('invalid');

    const ident = {
      ...defaultPortfolioData.identity,
      socials: [
        { id: '1', ...parseSocialUrl('https://github.com/QuanBlue') },
        { id: '2', ...parseSocialUrl('https://linkedin.com/in/quanblue') },
        { id: '3', ...parseSocialUrl('https://t.me/quanblue') },
      ],
    };
    syncLegacySocialFields(ident);
    expect(ident.github).toEqual({ handle: '@QuanBlue', url: 'https://github.com/QuanBlue' });
    expect(ident.linkedin).toEqual({ handle: 'in/quanblue', url: 'https://linkedin.com/in/quanblue' });
    expect(resolveIdentitySocials(ident)).toHaveLength(3);
  });
});

describe('Demo Video Embeds & Enhanced Renderers Across All Themes', () => {
  it('parses YouTube, Vimeo, Loom, and MP4/WebM demo videos safely', () => {
    expect(parseVideoEmbed('https://www.youtube.com/watch?v=oOZ9MWAU1zQ')).toMatchObject({
      kind: 'iframe',
      provider: 'YouTube',
      embedUrl: 'https://www.youtube.com/embed/oOZ9MWAU1zQ?rel=0',
    });
    expect(parseVideoEmbed('https://youtu.be/HihHOLtROmY')).toMatchObject({
      kind: 'iframe',
      provider: 'YouTube',
      embedUrl: 'https://www.youtube.com/embed/HihHOLtROmY?rel=0',
    });
    expect(parseVideoEmbed('https://cdn.example.com/demo.mp4')).toMatchObject({
      kind: 'video',
      provider: 'Video',
    });
    expect(parseVideoEmbed('javascript:alert(1)')).toBeNull();
    expect(parseVideoEmbed('')).toBeNull();
  });

  it('renders video demo triggers, logos, workplace/school photos, expiryDate, and multi-socials', () => {
    const projectWithVideo = {
      ...defaultPortfolioData.projects[0],
      videoUrl: 'https://www.youtube.com/watch?v=oOZ9MWAU1zQ',
      media: [{ src: 'https://cdn.example.com/cover.png', caption: 'Cover' }],
    };
    expect(renderProjects([projectWithVideo])).toContain('data-project-video=');
    expect(renderProjects([projectWithVideo])).toContain('▶ Video');
    expect(renderForkfolioProjectsHtml([projectWithVideo], 'QuanBlue')).toContain('data-project-video=');
    expect(renderAsciiProjectsHtml([projectWithVideo], 'QuanBlue')).toContain('data-project-video=');
    expect(
      renderKnightProjects([
        {
          id: 'k9w',
          index: '01 / 01',
          title: 'k9w',
          description: 'k8s',
          link: 'https://github.com/QuanBlue/k9w',
          language: 'Go',
          stars: 0,
          mark: 'KW',
          glyphs: '{}',
          pattern: 0,
          isFlip: false,
          coverData: '{}',
          videoUrl: 'https://www.youtube.com/watch?v=oOZ9MWAU1zQ',
        },
      ]),
    ).toContain('data-project-video="k9w"');

    const expWithMedia = [
      {
        ...defaultPortfolioData.experience[0],
        companyLogo: 'https://cdn.example.com/viettel.png',
        workplacePhotos: [{ src: 'https://cdn.example.com/office.jpg', caption: 'Office' }],
      },
    ];
    expect(renderExperience(expWithMedia)).toContain('viettel.png');
    expect(renderExperience(expWithMedia)).toContain('data-exp-photo="0:0"');
    expect(renderForkfolioExperienceHtml(expWithMedia)).toContain('viettel.png');
    expect(renderAsciiExperienceHtml(expWithMedia)).toContain('data-exp-photo="0:0"');
    expect(renderKnightExperience(expWithMedia)).toContain('viettel.png');

    const eduWithMedia = [
      {
        ...defaultPortfolioData.education![0],
        schoolLogo: 'https://cdn.example.com/hcmus.png',
        schoolPhotos: [{ src: 'https://cdn.example.com/campus.jpg', caption: 'Campus' }],
      },
    ];
    expect(renderEducation(eduWithMedia)).toContain('hcmus.png');
    expect(renderEducation(eduWithMedia)).toContain('data-edu-photo="0:0"');
    expect(renderForkfolioEducationHtml(eduWithMedia)).toContain('hcmus.png');
    expect(renderAsciiEducationHtml(eduWithMedia)).toContain('data-edu-photo="0:0"');
    expect(renderKnightEducation(eduWithMedia, [])).toContain('hcmus.png');

    const certs = [{ ...defaultPortfolioData.certifications[0], issueDate: '2024-05-01', expiryDate: '2027-05-01' }];
    expect(renderCerts(certs)).toContain('2024-05-01 → 2027-05-01');
    expect(renderForkfolioCertificationsHtml(certs)).toContain('2024-05-01 → 2027-05-01');
    expect(renderAsciiCertificationsHtml(certs)).toContain('2024-05-01 → 2027-05-01');
    expect(renderKnightCertifications(certs)).toContain('2024-05-01 → 2027-05-01');

    const multiSocialIdentity = {
      ...defaultPortfolioData.identity,
      socials: [
        { id: '1', ...parseSocialUrl('https://github.com/QuanBlue') },
        { id: '2', ...parseSocialUrl('https://t.me/quanblue') },
      ],
    };
    const heroHtml = renderEditorialHeroSocials(multiSocialIdentity);
    expect(heroHtml).toContain('fa-brands fa-telegram');
    expect(renderCvSheetHtml({ ...defaultPortfolioData, identity: multiSocialIdentity })).toContain('TELEGRAM');
  });

  it('uses uncropped aspect-[2/1] + object-contain on project cover frames across Editorial, Forkfolio, and ASCII themes', () => {
    const sampleProjects = [
      {
        ...defaultPortfolioData.projects[0],
        id: 'p1',
        media: [{ src: 'https://cdn.example.com/banner1.png', caption: 'Featured' }],
      },
      {
        ...defaultPortfolioData.projects[0],
        id: 'p2',
        media: [{ src: 'https://cdn.example.com/banner2.png', caption: 'Standard' }],
      },
    ];
    const editorialHtml = renderProjects(sampleProjects);
    expect(editorialHtml).toContain('aspect-[2/1]');
    expect(editorialHtml).toContain('object-contain');
    expect(editorialHtml).not.toContain('object-cover');

    const forkfolioHtml = renderForkfolioProjectsHtml(sampleProjects, 'QuanBlue');
    expect(forkfolioHtml).toContain('aspect-[2/1]');
    expect(forkfolioHtml).toContain('object-contain');
    expect(forkfolioHtml).not.toContain('object-cover');

    const asciiHtml = renderAsciiProjectsHtml(sampleProjects, 'QuanBlue');
    expect(asciiHtml).toContain('aspect-[2/1]');
    expect(asciiHtml).toContain('object-contain');
    expect(asciiHtml).not.toContain('object-cover');
  });
});
