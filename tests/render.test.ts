import { describe, expect, it } from 'vitest';
import type { ExperienceItem, Project } from '../src/data/portfolio';
import {
  renderExperienceCards,
  renderExperienceModalContent,
  renderProjectCards,
  renderVoyageMap,
} from '../src/lib/render';

describe('Container Yard HTML renderers', () => {
  it('adds Present milestone after sailed roles and calculates --voyage-max properly', () => {
    const singleJob: ExperienceItem[] = [
      {
        id: 'viettel',
        role: 'DevOps Engineer',
        company: 'Viettel Solutions',
        period: '01/2024 ─ Present',
        isCurrent: true,
        portStatus: 'current',
        bullets: ['Operate K8s'],
      },
    ];

    const singleHtml = renderVoyageMap(singleJob, 'QUAN 03');
    expect(singleHtml).toContain('--voyage-max: 1.0000');
    expect(singleHtml).toContain('Viettel Solutions');
    expect(singleHtml).toContain('Present');
    expect(singleHtml).toContain('bollard present');
    expect(singleHtml).not.toContain('bollard next');

    const withPlanned: ExperienceItem[] = [
      ...singleJob,
      {
        id: 'future',
        role: 'Principal SRE',
        company: 'Next Stop',
        period: 'Upcoming',
        portStatus: 'planned',
        bullets: [],
      },
    ];
    const plannedHtml = renderVoyageMap(withPlanned, 'QUAN 03');
    expect(plannedHtml).toContain('--voyage-max: 0.5000');
    expect(plannedHtml.indexOf('Present')).toBeLessThan(plannedHtml.indexOf('Upcoming'));
  });

  it('renders interactive experience cards and sanitizes modal details safely', () => {
    const exp: ExperienceItem = {
      id: 'exp-viettel',
      role: 'DevOps Engineer',
      company: 'Viettel Solutions',
      location: 'Ho Chi Minh City',
      period: '01/2024 ─ Present',
      portStatus: 'current',
      companyLogo: 'https://cdn.example.com/logo.png',
      companyUrl: 'javascript:alert(1)',
      companyAbout: 'Telecom <script>alert(1)</script> infrastructure',
      bullets: ['Automated RKE2 upgrades'],
      tags: ['Kubernetes', 'Jenkins'],
      media: [
        { src: 'https://cdn.example.com/team.webp', caption: 'Cluster Ops' },
        { src: 'data:image/svg+xml,<svg onload=alert(1)>', caption: 'Bad' },
      ],
    };

    const cardsHtml = renderExperienceCards([exp]);
    expect(cardsHtml).toContain('data-open-experience="exp-viettel"');
    expect(cardsHtml).toContain('https://cdn.example.com/logo.png');
    expect(cardsHtml).toContain('View details');
    expect(cardsHtml).toContain('1 photo');

    const modalHtml = renderExperienceModalContent(exp, 1);
    expect(modalHtml).toContain('PORT 01');
    expect(modalHtml).toContain('Viettel Solutions');
    expect(modalHtml).toContain('Ho Chi Minh City');
    expect(modalHtml).toContain('Automated RKE2 upgrades');
    expect(modalHtml).toContain('https://cdn.example.com/team.webp');
    expect(modalHtml).not.toContain('javascript:alert');
    expect(modalHtml).not.toContain('<script>');
    expect(modalHtml).not.toContain('svg+xml');
  });

  it('renders bold project cards without GitHub links on cards', () => {
    const projects: Project[] = [
      {
        id: 'k9w',
        title: 'k9w',
        status: 'Running',
        color: 'gold',
        featuredInHero: true,
        containerCode: 'TQDU 994411 0',
        shortDesc: 'Kubernetes web workflow.',
        description: 'Detailed description',
        features: ['RBAC'],
        tags: ['Go', 'Kubernetes'],
        link: 'https://github.com/QuanBlue/k9w',
        websiteUrl: 'https://k9w.dev',
        media: [],
      },
    ];

    const html = renderProjectCards(projects);
    expect(html).toContain('TQDU 994411 0');
    expect(html).toContain('proj-status-pill is-running');
    expect(html).toContain('data-open-project="k9w"');
    expect(html).toContain('--ink: #1B232B');
    expect(html).not.toContain('proj-link');
    expect(html).not.toContain('github.com/QuanBlue/k9w');
    expect(html).not.toContain('k9w.dev');
  });
});
