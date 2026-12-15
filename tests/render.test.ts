import { describe, expect, it } from 'vitest';
import {
  defaultPortfolioData,
  type CaseStudy,
  type EducationItem,
  type ExperienceItem,
  type InfraGroup,
  type OpenSourceHighlight,
  type Project,
  type ShowcaseItem,
} from '../src/data/portfolio';
import {
  computeVoyageProgress,
  renderCargoManifest,
  renderCaseStudyCards,
  renderCaseStudyModalContent,
  renderCertificationPlate,
  renderConveyorBelt,
  renderCrewAvatar,
  renderCrewSeal,
  renderEducationTags,
  renderExperienceCards,
  renderExperienceModalContent,
  renderHeroContainerStack,
  renderHeroResumeCta,
  renderHeroSocials,
  renderHighlightsShelf,
  renderProjectCards,
  renderProjectModalContent,
  renderShowcaseCards,
  renderUsesGroups,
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

    const singleHtml = renderVoyageMap(singleJob);
    expect(singleHtml).toContain('--voyage-max: 1.0000');
    expect(singleHtml).toContain('MV THANHQUAN');
    expect(singleHtml).toContain('Viettel Solutions');
    expect(singleHtml).toContain('Present');
    expect(singleHtml).toContain('bollard present');
    expect(singleHtml).not.toContain('bollard next');
    expect(singleHtml).toContain('voyage-sky');
    expect(singleHtml).toContain('voyage-orbit');
    expect(singleHtml).toContain('voyage-twilight');
    expect(singleHtml).toContain('voyage-clouds');
    expect(singleHtml).toContain('celestial-sun');
    expect(singleHtml).toContain('voyage-sun-core');
    expect(singleHtml).toContain('celestial-moon');
    expect(singleHtml).toContain('voyage-moon-mask');
    expect(singleHtml).toContain('voyage-stars');
    expect(singleHtml).toContain('voyage-harbor');
    expect(singleHtml).toContain('voyage-harbor-svg');
    expect(singleHtml).toContain('harbor-beacon');
    const sunBlock = singleHtml.split('class="celestial-sun"')[1].split('class="celestial-moon"')[0];
    expect(sunBlock).not.toContain('<line');
    expect(singleHtml.indexOf('voyage-sky')).toBeLessThan(singleHtml.indexOf('voyage-harbor'));
    expect(singleHtml.indexOf('voyage-harbor')).toBeLessThan(singleHtml.indexOf('class="ship"'));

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

  it('computes symmetric bidirectional voyage progress purely from viewport height', () => {
    expect(computeVoyageProgress(652, 248, 900)).toBe(0);
    expect(computeVoyageProgress(720, 248, 900)).toBe(0);
    expect(computeVoyageProgress(64, 248, 900)).toBe(1);
    expect(computeVoyageProgress(0, 248, 900)).toBe(1);
    expect(computeVoyageProgress(358, 248, 900)).toBeCloseTo(0.5, 4);

    // Works proportionally on phone (390x844, h=226), tablet (768x1024), and short viewport (640x320)
    expect(computeVoyageProgress(618, 226, 844)).toBe(0);
    expect(computeVoyageProgress(64, 226, 844)).toBe(1);
    expect(computeVoyageProgress(341, 226, 844)).toBeCloseTo(0.5, 4);

    expect(computeVoyageProgress(190, 226, 320)).toBeGreaterThanOrEqual(0);
    expect(computeVoyageProgress(20, 226, 320)).toBe(1);
  });

  it('renders featured hero stack alongside declarative Cargo-Whale bay without dashed drop slot', () => {
    const html = renderHeroContainerStack(defaultPortfolioData.projects);
    expect(html).toContain('hero-hoist-row');
    expect(html).toContain('Blog');
    expect(html).toContain('hero-k8s-bay');
    expect(html).toContain('crane-payload');
    expect(html).toContain('crane-payload-svg');
    expect(html).toContain('WHL-01');
    expect(html).toContain('kpt-bogie');
    expect(html).toContain('kpt-body');
    expect(html).not.toContain('k8s-drop-slot');
    expect(html).not.toContain('class="k8s-box');
  });

  it('renders interactive experience cards and sanitizes modal details safely', () => {
    const exp: ExperienceItem = {
      id: 'exp-viettel',
      role: 'DevOps Engineer',
      company: 'Viettel Solutions',
      location: 'Ho Chi Minh City',
      startDate: '2024-01',
      endDate: '',
      period: '01/2024 ─ Present',
      portStatus: 'current',
      companyLogo: 'https://cdn.example.com/logo.png',
      companyUrl: 'javascript:alert(1)',
      companyAbout: 'Telecom <script>alert(1)</script> infrastructure',
      bullets: ['Automated RKE2 upgrades'],
      tags: ['Kubernetes', 'Jenkins', 'Ansible', 'Helm', 'VictoriaMetrics'],
      media: [
        { src: 'https://cdn.example.com/team.webp', caption: 'Cluster Ops' },
        { src: 'data:image/svg+xml,<svg onload=alert(1)>', caption: 'Bad' },
      ],
    };

    const cardsHtml = renderExperienceCards([exp]);
    expect(cardsHtml).toContain('data-open-experience="exp-viettel"');
    expect(cardsHtml).toContain('https://cdn.example.com/logo.png');
    expect(cardsHtml).toContain('jobcard-title">DevOps Engineer');
    expect(cardsHtml).toContain('jobcard-company">Viettel Solutions');
    expect(cardsHtml).toContain('jobcard-status-pill is-present');
    expect(cardsHtml).toContain('Jan 2024 – Present');
    expect(cardsHtml).toContain('jobcard-skills-summary');
    expect(cardsHtml).toContain('Kubernetes, Jenkins and +3 skills');
    expect(cardsHtml).toContain('View details');
    expect(cardsHtml).toContain('1 photo');

    const modalHtml = renderExperienceModalContent(exp, 1);
    expect(modalHtml).toContain('PORT 01');
    expect(modalHtml).toContain('exp-modal-hero');
    expect(modalHtml).toContain('exp-modal-facts');
    expect(modalHtml).toContain('exp-modal-body');
    expect(modalHtml).toContain('exp-about-bar');
    expect(modalHtml).toContain('exp-bullet-row');
    expect(modalHtml).toContain('exp-tech-pill');
    expect(modalHtml).toContain('Jan 2024 – Present');
    expect(modalHtml).not.toContain('exp-meta-grid');
    expect(modalHtml).not.toContain('exp-modal-placard');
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

  it('renders Facebook-style project cards and places compact links under gallery in project modal', () => {
    const richProj: Project = {
      id: 'wikihub',
      title: 'WikiHub',
      status: 'Maintaining',
      color: 'teal',
      featuredInHero: true,
      containerCode: 'TQDU 111586 4',
      shortDesc: 'Knowledge platform.',
      description: 'Detailed WikiHub description',
      features: ['Spaces', 'RBAC'],
      tags: ['Python', 'Next.js'],
      link: 'https://github.com/QuanBlue/wikihub',
      websiteUrl: 'wikihub.thanhquan.dev',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      icon: 'https://cdn.example.com/wikihub-icon.png',
      thumbnail: 'https://cdn.example.com/wikihub-thumb.png',
      media: [
        { src: 'https://cdn.example.com/1.png', caption: 'Shot 1' },
        { src: 'https://cdn.example.com/2.png', caption: 'Shot 2' },
        { src: 'https://cdn.example.com/3.png', caption: 'Shot 3' },
      ],
    };

    const cardHtml = renderProjectCards([richProj]);
    expect(cardHtml).toContain('proj-status-pill is-maintaining');
    expect(cardHtml).toContain('proj-cover-btn');
    expect(cardHtml).toContain('proj-avatar');
    expect(cardHtml).toContain('proj-title-btn');
    expect(cardHtml).toContain('proj-profile-row');
    expect(cardHtml).toContain('proj-details-below');
    expect(cardHtml).toContain('https://cdn.example.com/wikihub-icon.png');
    expect(cardHtml).toContain('https://cdn.example.com/wikihub-thumb.png');

    const modalHtml = renderProjectModalContent(richProj);
    const [mleftPart, minfoPart] = modalHtml.split('<div class="minfo">');
    expect(modalHtml).toContain('mhatch');
    expect(modalHtml).toContain('mhatch-lip');
    expect(modalHtml).not.toContain('mdoor-front');
    expect(mleftPart).toContain('mgal-strip');
    expect(mleftPart).toContain('mgal-nav is-prev');
    expect(mleftPart).toContain('mgal-nav is-next');
    expect(mleftPart).toContain('data-modal-prev');
    expect(mleftPart).toContain('data-modal-next');
    expect(mleftPart).toContain('data-modal-zoom');
    expect(mleftPart).toContain('mlinks-compact');
    expect(mleftPart).toContain('https://wikihub.thanhquan.dev/');
    expect(mleftPart).toContain('https://github.com/QuanBlue/wikihub');
    expect(mleftPart).toContain('Demo (YouTube)');
    expect(minfoPart).not.toContain('mlinks-compact');

    const heroModalHtml = renderProjectModalContent(richProj, 'container-doors');
    expect(heroModalHtml).toContain('mdoor ml');
    expect(heroModalHtml).toContain('mdoor mr');
    expect(heroModalHtml).toContain('mdoor-front');
    expect(heroModalHtml).toContain('mdoor-back');
    expect(heroModalHtml).toContain('mdoor-rods');
    expect(heroModalHtml).toContain('mdoor-hinges');
    expect(heroModalHtml).toContain('mdoor-seal');
    expect(heroModalHtml).not.toContain('mhatch');
  });

  it('pads conveyor belt into two balanced >=24 item halves for seamless infinite loop', () => {
    const html = renderConveyorBelt([
      { id: 'k8s', name: 'Kubernetes', category: 'Orchestration', color: 'navy' },
      { id: 'dkr', name: 'Docker', category: 'Packaging', color: 'rust' },
    ]);
    const groups = html.split('<div class="belt-group"');
    expect(groups).toHaveLength(3);
    const firstHalfCount = (groups[1].match(/class="mini"/g) || []).length;
    const secondHalfCount = (groups[2].match(/class="mini"/g) || []).length;
    expect(firstHalfCount).toBeGreaterThanOrEqual(24);
    expect(secondHalfCount).toBe(firstHalfCount);
  });

  it('renders diverse Cargo Loaded Aboard and conveyor colors even for uniform navy legacy category', () => {
    const legacySkills = [
      { id: 'k8s', name: 'Kubernetes', category: 'Infrastructure', color: 'navy' as const },
      { id: 'dkr', name: 'Docker', category: 'Infrastructure', color: 'navy' as const },
      { id: 'ans', name: 'Ansible', category: 'Infrastructure', color: 'navy' as const },
      { id: 'prom', name: 'Prometheus', category: 'Infrastructure', color: 'navy' as const },
      { id: 'lin', name: 'Linux/Ubuntu', category: 'Infrastructure', color: 'navy' as const },
    ];
    const manifestHtml = renderCargoManifest(legacySkills);
    const bgMatches = [...manifestHtml.matchAll(/background-color:\s*(#[0-9A-F]{6})/gi)].map((m) => m[1]);
    expect(new Set(bgMatches).size).toBe(5);

    const beltHtml = renderConveyorBelt(legacySkills);
    const beltBgs = [...beltHtml.matchAll(/background-color:\s*(#[0-9A-F]{6})/gi)].map((m) => m[1]);
    expect(new Set(beltBgs).size).toBe(5);
  });

  it('hides certification plate when empty and renders readable education cards with logo and description', () => {
    expect(renderCertificationPlate([])).toBe('');
    expect(
      renderCertificationPlate([{ id: 'c1', name: 'CKA', issuer: 'CNCF', year: '2025' }]),
    ).toContain('Certification Plate');

    const edu: EducationItem[] = [
      {
        id: 'edu-1',
        school: 'VNUHCM - University of Science',
        degree: 'M.Sc. Computer Science',
        startDate: '2023-09',
        endDate: '',
        startYear: '2023',
        endYear: '',
        logo: 'https://cdn.example.com/hcmus.png',
        description: 'Focus on distributed infrastructure.',
      },
    ];
    const eduHtml = renderEducationTags(edu);
    expect(eduHtml).toContain('edu-card');
    expect(eduHtml).toContain('edu-diploma-frame');
    expect(eduHtml).toContain('edu-seal-badge');
    expect(eduHtml).toContain('Postgraduate Diploma');
    expect(eduHtml).toContain('https://cdn.example.com/hcmus.png');
    expect(eduHtml).toContain('09/2023 — Present');
    expect(eduHtml).toContain('From 09/2023');
    expect(eduHtml).toContain('Focus on distributed infrastructure.');

    const dupEdu: EducationItem[] = [
      {
        id: 'edu-dup',
        school: 'HCMUS',
        degree: "Bachelor's degree, Information Technology · Major: Computer Networking · GPA: 3.64/4.0",
        startYear: '2019',
        endYear: '2023',
        description: 'Major: Computer Networking · GPA: 3.64/4.0',
      },
    ];
    const dupHtml = renderEducationTags(dupEdu);
    expect(dupHtml).toContain('Bachelor&#39;s Diploma');
    expect(dupHtml.match(/Major: Computer Networking/g)?.length).toBe(1);
  });

  it('wraps Crew ID avatar in 4:5 clipping frame and renders hover icons for social links', () => {
    const avatarHtml = renderCrewAvatar({
      ...defaultPortfolioData,
      identity: {
        ...defaultPortfolioData.identity,
        avatar: 'https://cdn.example.com/avatar.jpg',
        avatarPosX: 40,
        avatarPosY: 20,
        avatarZoom: 1.75,
      },
    });
    expect(avatarHtml).toContain('id-avatar-frame');
    expect(avatarHtml).toContain('transform: scale(1.75)');

    const socialsHtml = renderHeroSocials(defaultPortfolioData.identity);
    expect(socialsHtml).toContain('social-hover-link is-github');
    expect(socialsHtml).toContain('social-hover-link is-linkedin');
    expect(socialsHtml).toContain('social-hover-link is-youtube');
    expect(socialsHtml).toContain('social-hover-ico');

    const sealHtml = renderCrewSeal({ ...defaultPortfolioData.identity, sealNumber: '3+', sealText: 'K8S · OPS' });
    expect(sealHtml).toContain('<g class="seal-ring">');
    expect(sealHtml).toContain('<text class="seal-num"');
    const ringBlock = sealHtml.split('<g class="seal-ring">')[1].split('</g>')[0];
    expect(ringBlock).toContain('<textPath href="#sealPath">K8S · OPS');
    expect(ringBlock).not.toContain('3+');
  });

  it('renders Resume CTA only when safe, escapes Blueprints/Deck/Highlights//uses safely, and avoids eager iframes', () => {
    expect(renderHeroResumeCta({ ...defaultPortfolioData.identity, resumeUrl: '' })).toBe('');
    expect(renderHeroResumeCta({ ...defaultPortfolioData.identity, resumeUrl: 'javascript:alert(1)' })).toBe('');
    const okResume = renderHeroResumeCta({
      ...defaultPortfolioData.identity,
      resumeUrl: 'https://cdn.example.com/Quan_CV.pdf',
      resumeLabel: 'Download CV',
    });
    expect(okResume).toContain('https://cdn.example.com/Quan_CV.pdf');
    expect(okResume).toContain('Download CV');

    const study: CaseStudy = {
      id: 'bp-x',
      code: 'BP-99',
      title: 'Zero-Downtime <script>alert(1)</script> Upgrade',
      domain: 'Kubernetes',
      color: 'teal',
      summary: 'Rollout plan',
      challenge: 'Avoid outage',
      architecture: 'Blue/green RKE2 nodes',
      diagram: '[LB] -> [NodePool A]',
      impact: ['Zero dropped requests'],
      tags: ['RKE2'],
    };
    const bpCards = renderCaseStudyCards([study]);
    expect(bpCards).toContain('data-open-blueprint="bp-x"');
    expect(bpCards).not.toContain('<script>');
    const bpModal = renderCaseStudyModalContent(study);
    expect(bpModal).toContain('bp-diagram');
    expect(bpModal).toContain('[LB] -&gt; [NodePool A]');
    expect(bpModal).toContain('Zero dropped requests');

    const sc: ShowcaseItem[] = [
      {
        id: 'sc-1',
        title: 'k9w walkthrough',
        kind: 'Video Demo',
        color: 'rust',
        summary: 'CLI speed in browser',
        videoUrl: 'https://www.youtube.com/watch?v=oOZ9MWAU1zQ',
        tags: ['k9w'],
      },
    ];
    const deckHtml = renderShowcaseCards(sc);
    expect(deckHtml).toContain('data-play-video="https://www.youtube-nocookie.com/embed/oOZ9MWAU1zQ?rel=0"');
    expect(deckHtml).not.toContain('<iframe');

    const hls: OpenSourceHighlight[] = [
      {
        id: 'hl-1',
        title: 'k9w Helm Chart',
        kind: 'Helm Chart',
        org: 'Artifact Hub',
        year: '2026',
        summary: 'Published chart',
        url: 'https://artifacthub.io/packages/helm/k9w/k9w',
      },
    ];
    expect(renderHighlightsShelf(hls)).toContain('https://artifacthub.io/packages/helm/k9w/k9w');

    const groups: InfraGroup[] = [
      {
        id: 'g-1',
        title: 'Cluster Core',
        color: 'navy',
        items: [{ name: 'RKE2', role: 'K8s', detail: 'Multi-zone HA', url: 'javascript:alert(1)' }],
      },
    ];
    const usesHtml = renderUsesGroups(groups);
    expect(usesHtml).toContain('Cluster Core');
    expect(usesHtml).toContain('RKE2');
    expect(usesHtml).not.toContain('javascript:alert');
  });
});
