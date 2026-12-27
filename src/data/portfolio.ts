import { syncLegacySocialFields, type SocialLink } from '../lib/socials';
import { safeMediaSrc } from '../lib/sanitize';
import { DEFAULT_BLOG_POSTS } from './blog-seed';

export type { SocialLink };

export type ContainerColor = 'navy' | 'rust' | 'teal' | 'gold' | 'purple' | 'cobalt' | 'olive' | 'crimson';
export type ProjectStatus = 'In Development' | 'Running' | 'Maintaining' | 'Done' | 'Paused' | 'Archived';
export type PortStatus = 'past' | 'current' | 'planned';

export const PROJECT_STATUS_OPTIONS: ProjectStatus[] = [
  'Running',
  'In Development',
  'Maintaining',
  'Done',
  'Paused',
  'Archived',
];

export function getProjectStatusMeta(status: ProjectStatus): { tone: string; color: string } {
  switch (status) {
    case 'Running':
      return { tone: 'running', color: '#1C5A4C' };
    case 'In Development':
      return { tone: 'dev', color: '#8A3120' };
    case 'Maintaining':
      return { tone: 'maintaining', color: '#1D4466' };
    case 'Done':
      return { tone: 'done', color: '#5C4600' };
    case 'Paused':
      return { tone: 'paused', color: '#3E4951' };
    case 'Archived':
      return { tone: 'archived', color: '#4C555C' };
  }
}

export interface ContainerPalette {
  id: ContainerColor;
  label: string;
  bg: string;
  dark: string;
  ink: string;
}

export const CONTAINER_PALETTE: Record<ContainerColor, ContainerPalette> = {
  navy: { id: 'navy', label: 'Harbor Navy', bg: '#24527A', dark: '#14334F', ink: '#FFFFFF' },
  rust: { id: 'rust', label: 'Oxide Rust', bg: '#A6402B', dark: '#6E2A1C', ink: '#FFFFFF' },
  teal: { id: 'teal', label: 'Yard Teal', bg: '#2F6B5E', dark: '#1C443B', ink: '#FFFFFF' },
  gold: { id: 'gold', label: 'Crane Gold', bg: '#C99700', dark: '#8C6A00', ink: '#1B232B' },
  purple: { id: 'purple', label: 'Telemetry Plum', bg: '#6E4B7E', dark: '#45304F', ink: '#FFFFFF' },
  cobalt: { id: 'cobalt', label: 'Ocean Cobalt', bg: '#1E6091', dark: '#123C5C', ink: '#FFFFFF' },
  olive: { id: 'olive', label: 'Cargo Olive', bg: '#4F6D3A', dark: '#324624', ink: '#FFFFFF' },
  crimson: { id: 'crimson', label: 'Signal Crimson', bg: '#8F2D46', dark: '#5C1B2C', ink: '#FFFFFF' },
};

export const CONTAINER_COLORS: ContainerColor[] = ['navy', 'rust', 'teal', 'gold', 'purple', 'cobalt', 'olive', 'crimson'];

export interface Identity {
  name: string;
  role: string;
  location: string;
  email: string;
  yearsExperience: string;
  homePort: string;
  sealNumber: string;
  sealText: string;
  shipName: string;
  heroTagline: string;
  bio: string;
  contactIntro: string;
  resumeUrl?: string;
  resumeLabel?: string;
  resumeUpdatedAt?: string;
  avatar?: string;
  avatarUpdatedAt?: string;
  avatarPosX?: number;
  avatarPosY?: number;
  avatarZoom?: number;
  linkedin: { handle: string; url: string };
  github: { handle: string; url: string };
  youtube?: { handle: string; url: string };
  socials?: SocialLink[];
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  color?: ContainerColor;
  status?: 'ACTIVE' | 'SYNCING';
  tag?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate?: string;
  year: string;
  credentialId?: string;
  credentialUrl?: string;
  badge?: string;
}

export interface ImageFrame {
  x: number;
  y: number;
  zoom: number;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  startDate?: string;
  endDate?: string;
  period: string;
  isCurrent?: boolean;
  portStatus: PortStatus;
  bullets: string[];
  tags?: string[];
  companyLogo?: string;
  companyLogoFrame?: ImageFrame;
  companyUrl?: string;
  companyAbout?: string;
  location?: string;
  media?: ProjectMedia[];
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  startYear: string;
  endYear: string;
  startDate?: string;
  endDate?: string;
  period?: string;
  description?: string;
  logo?: string;
  logoFrame?: ImageFrame;
  badge?: string;
}

export interface ProjectMedia {
  src: string;
  caption?: string;
  posX?: number;
  posY?: number;
  zoom?: number;
}

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  color: ContainerColor;
  featuredInHero: boolean;
  containerCode: string;
  shortDesc: string;
  description: string;
  features: string[];
  tags: string[];
  link: string;
  websiteUrl?: string;
  icon?: string;
  iconFrame?: ImageFrame;
  thumbnail?: string;
  thumbnailFrame?: ImageFrame;
  media: ProjectMedia[];
  videoUrl?: string;
}

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  pubDate: string;
  updatedDate?: string;
  category: string;
  tags: string[];
  draft?: boolean;
  pinned?: boolean;
  coverImage?: string;
  coverFrame?: ImageFrame;
  containerCode?: string;
  projectRepo?: string;
  content: string;
  source?: 'repo' | 'cms';
}

export interface ActivityLogItem {
  id: string;
  text: string;
  when: string;
  color: ContainerColor;
}

export interface CaseStudy {
  id: string;
  code: string;
  title: string;
  domain: string;
  color: ContainerColor;
  summary: string;
  challenge: string;
  architecture: string;
  diagram?: string;
  impact: string[];
  tags: string[];
}

export type ShowcaseKind = 'Video Demo' | 'Tech Talk' | 'Mentoring' | 'Workshop';

export interface ShowcaseItem {
  id: string;
  title: string;
  kind: ShowcaseKind;
  color: ContainerColor;
  date?: string;
  summary: string;
  videoUrl?: string;
  poster?: string;
  linkUrl?: string;
  linkLabel?: string;
  tags: string[];
}

export interface InfraEntry {
  name: string;
  role: string;
  detail: string;
  url?: string;
}

export interface InfraGroup {
  id: string;
  title: string;
  color: ContainerColor;
  description?: string;
  items: InfraEntry[];
}

export type HighlightKind = 'Helm Chart' | 'GitHub Org' | 'Open Source' | 'Honor' | 'Award';

export interface OpenSourceHighlight {
  id: string;
  title: string;
  kind: HighlightKind;
  org: string;
  year: string;
  summary: string;
  url?: string;
  badge?: string;
}

export interface PortfolioData {
  identity: Identity;
  skills: Skill[];
  certifications: Certification[];
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: Project[];
  caseStudies: CaseStudy[];
  showcases: ShowcaseItem[];
  portInfra: InfraGroup[];
  highlights: OpenSourceHighlight[];
  blog: BlogPostItem[];
  recentActivity: ActivityLogItem[];
}

export function normalizeContainerColor(raw: unknown, fallback: ContainerColor = 'navy'): ContainerColor {
  const s = String(raw ?? '').trim().toLowerCase();
  if (
    s === 'navy' ||
    s === 'rust' ||
    s === 'teal' ||
    s === 'gold' ||
    s === 'purple' ||
    s === 'cobalt' ||
    s === 'olive' ||
    s === 'crimson'
  ) {
    return s;
  }
  if (s === 'blue') return 'navy';
  if (s === 'emerald' || s === 'green') return 'teal';
  if (s === 'orange' || s === 'red') return 'rust';
  if (s === 'yellow' || s === 'amber') return 'gold';
  return fallback;
}

const CARGO_SPREAD_ORDER: ContainerColor[] = ['navy', 'teal', 'rust', 'gold', 'purple', 'cobalt', 'olive', 'crimson'];

/**
 * Resolves display colors for each Cargo skill item.
 * Honors explicit per-tool color variety, while automatically spreading contrasting
 * container paint colors when a category (or the entire manifest) uses a single uniform color.
 */
export function resolveCargoSkillColors(skills: Skill[]): ContainerColor[] {
  const resolved = new Array<ContainerColor>(skills.length);
  const groups = new Map<string, number[]>();

  skills.forEach((s, idx) => {
    const cat = String(s.category || 'Infrastructure').trim();
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat)!.push(idx);
  });

  const explicitColors = skills.map((s) => (s.color ? normalizeContainerColor(s.color) : null));
  const nonNullExplicit = explicitColors.filter((c): c is ContainerColor => Boolean(c));
  const globalAllUniform = nonNullExplicit.length > 0 && new Set(nonNullExplicit).size === 1;

  let groupIdx = 0;
  for (const [, indices] of groups.entries()) {
    const groupColors = indices.map((i) => explicitColors[i]);
    const definedGroupColors = groupColors.filter((c): c is ContainerColor => Boolean(c));
    const categoryUniform =
      indices.length >= 2 &&
      (definedGroupColors.length === 0 || new Set(definedGroupColors).size === 1) &&
      definedGroupColors.length <= indices.length;

    if (categoryUniform) {
      const firstColor = definedGroupColors[0] ?? null;
      const anchorIdx = firstColor
        ? Math.max(0, CARGO_SPREAD_ORDER.indexOf(firstColor))
        : (groupIdx * 2) % CARGO_SPREAD_ORDER.length;
      const groupShift = groupIdx > 0 && (!firstColor || globalAllUniform) ? groupIdx * 2 : 0;

      indices.forEach((skillIdx, localIdx) => {
        resolved[skillIdx] =
          CARGO_SPREAD_ORDER[(anchorIdx + localIdx + groupShift) % CARGO_SPREAD_ORDER.length];
      });
    } else if (indices.length === 1) {
      const skillIdx = indices[0];
      const explicit = explicitColors[skillIdx];
      if (globalAllUniform && groups.size >= 2) {
        const anchorIdx = explicit ? Math.max(0, CARGO_SPREAD_ORDER.indexOf(explicit)) : 0;
        resolved[skillIdx] = CARGO_SPREAD_ORDER[(anchorIdx + groupIdx) % CARGO_SPREAD_ORDER.length];
      } else {
        resolved[skillIdx] = explicit ?? CARGO_SPREAD_ORDER[groupIdx % CARGO_SPREAD_ORDER.length];
      }
    } else {
      indices.forEach((skillIdx, localIdx) => {
        const explicit = explicitColors[skillIdx];
        resolved[skillIdx] =
          explicit ?? CARGO_SPREAD_ORDER[(groupIdx * 2 + localIdx) % CARGO_SPREAD_ORDER.length];
      });
    }
    groupIdx++;
  }

  return resolved;
}

export function normalizeProjectStatus(raw: unknown): ProjectStatus {
  const s = String(raw ?? '').trim().toLowerCase();
  if (s === 'running' || s === 'online' || s === 'live' || s === 'đang chạy') return 'Running';
  if (s === 'maintaining' || s === 'active maintenance' || s === 'đang bảo trì') return 'Maintaining';
  if (s === 'done' || s === 'completed' || s === 'finished' || s === 'hoàn thành') return 'Done';
  if (s === 'archived' || s === 'archive' || s === 'deprecated' || s === 'lưu trữ') return 'Archived';
  if (s === 'paused' || s === 'maintenance' || s === 'tạm dừng') return 'Paused';
  if (s === 'in development' || s === 'dev' || s === 'đang phát triển') return 'In Development';
  return 'Running';
}

function clampFiniteNumber(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function normalizeImageFrame(raw?: Partial<ImageFrame> | null): ImageFrame | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  return {
    x: Math.round(clampFiniteNumber(raw.x, 0, 100, 50)),
    y: Math.round(clampFiniteNumber(raw.y, 0, 100, 50)),
    zoom: Number(clampFiniteNumber(raw.zoom, 1, 2.5, 1).toFixed(2)),
  };
}

export function getImageFrameStyle(
  frame?: Partial<ImageFrame> | null,
  fit: 'cover' | 'contain' = 'cover',
): string {
  const x = clampFiniteNumber(frame?.x, 0, 100, 50);
  const y = clampFiniteNumber(frame?.y, 0, 100, 50);
  const zoom = clampFiniteNumber(frame?.zoom, 1, 2.5, 1);
  if (fit === 'contain') {
    if (x === 50 && y === 50 && zoom === 1) {
      return 'object-fit: contain; object-position: 50% 50%;';
    }
    const tx = Number(((50 - x) * 0.8).toFixed(2));
    const ty = Number(((50 - y) * 0.8).toFixed(2));
    return `object-fit: contain; object-position: 50% 50%; transform: translate(${tx}%, ${ty}%) scale(${zoom}); transform-origin: 50% 50%;`;
  }
  return `object-fit: cover; object-position: ${x}% ${y}%; transform: scale(${zoom}); transform-origin: ${x}% ${y}%;`;
}

export function getAvatarImageStyle(identity?: Partial<Identity> | null): string {
  const x = clampFiniteNumber(identity?.avatarPosX, 0, 100, 50);
  const y = clampFiniteNumber(identity?.avatarPosY, 0, 100, 50);
  const zoom = clampFiniteNumber(identity?.avatarZoom, 1, 2.5, 1);
  return `object-position: ${x}% ${y}%; transform: scale(${zoom}); transform-origin: ${x}% ${y}%;`;
}

export function generateIsoContainerCode(prefix: 'TQDU' | 'TQGU' | 'TQBU', seed: string, checkDigit?: number): string {
  let hash = 0;
  const clean = String(seed || 'container');
  for (let i = 0; i < clean.length; i++) {
    hash = ((hash << 5) - hash + clean.charCodeAt(i)) | 0;
  }
  const abs = Math.abs(hash);
  if (prefix === 'TQBU') {
    const hex = (abs >>> 0).toString(16).toUpperCase().padStart(6, '0').slice(0, 6);
    return `TQBU ${hex}`;
  }
  const num = String((abs % 899999) + 100000);
  const digit = checkDigit ?? (abs % 9) + 1;
  return `${prefix} ${num} ${digit}`;
}

export function resolveAvatarUrl(data?: Partial<PortfolioData> | null): string {
  const raw = String(data?.identity?.avatar ?? '').trim();
  const safe = safeMediaSrc(raw);
  if (!safe) return '';
  const rev = data?.identity?.avatarUpdatedAt ? String(data.identity.avatarUpdatedAt).trim() : '';
  if (!rev || /^data:/i.test(safe)) return safe;
  const sep = safe.includes('?') ? '&' : '?';
  return `${safe}${sep}v=${encodeURIComponent(rev)}`;
}

const DEFAULT_CATEGORY_COLORS: Record<string, ContainerColor> = {
  orchestration: 'navy',
  'cloud & infrastructure': 'navy',
  packaging: 'teal',
  'ci/cd': 'rust',
  'ci/cd & automation': 'rust',
  observability: 'purple',
  'observability & monitoring': 'purple',
  data: 'gold',
  'linux & networking': 'teal',
};

export function resolveCategoryColor(category: string, index = 0): ContainerColor {
  const key = String(category || '').trim().toLowerCase();
  if (DEFAULT_CATEGORY_COLORS[key]) return DEFAULT_CATEGORY_COLORS[key];
  return CONTAINER_COLORS[index % CONTAINER_COLORS.length];
}

export const defaultPortfolioData: PortfolioData = {
  identity: {
    name: 'Nguyễn Thanh Quân',
    role: 'DevOps Engineer',
    location: 'Ho Chi Minh City, Vietnam',
    email: 'quannguyenthanh558@gmail.com',
    yearsExperience: '3 years',
    homePort: 'thanhquan.dev',
    sealNumber: '3+',
    sealText: 'KUBERNETES · DEVSECOPS · OBSERVABILITY',
    shipName: 'MV THANHQUAN',
    heroTagline:
      'DevOps engineer with 3 years of experience operating high-availability Kubernetes clusters, unified Jenkins CI/CD pipelines, and full-stack observability. Anything I have to do by hand a second time, I automate or build a tool for it.',
    bio: 'DevOps Engineer at Viettel Solutions Corporation with a solid foundation in Linux, networking, and security — passionate about building, managing, and protecting resilient infrastructure and multi-zone Kubernetes platforms (RKE2 & k3s) across DC/DR architectures.\n\nDay to day, I standardize Jenkins & Helm/Kustomize CI/CD pipelines, build full-stack observability (Prometheus, VictoriaMetrics, Grafana, Loki Distributed, Alloy, OpenTelemetry, Jaeger/Tempo), enforce DevSecOps baselines (Ansible OS hardening, Kubescape runtime auditing, SonarQube, SBOM/license scanning), and explore modern data-platform and AI/GPU workloads.\n\nAfter hours, I build self-hosted developer tools and document production lessons on my blog.',
    contactIntro:
      'Want to discuss an article, ask about a tool, or talk shop about Kubernetes? Reach out through any of these channels.',
    resumeUrl: '',
    resumeLabel: 'Resume PDF',
    avatar: '',
    github: {
      handle: '@QuanBlue',
      url: 'https://github.com/QuanBlue',
    },
    linkedin: {
      handle: 'in/quanblue',
      url: 'https://linkedin.com/in/quanblue',
    },
    youtube: {
      handle: '@quanblueee',
      url: 'https://www.youtube.com/@quanblueee',
    },
  },
  skills: [
    { id: 'k8s', name: 'Kubernetes', category: 'Orchestration & Infra', color: 'navy', status: 'ACTIVE' },
    { id: 'rke2', name: 'RKE2', category: 'Orchestration & Infra', color: 'cobalt', status: 'ACTIVE' },
    { id: 'k3s', name: 'k3s', category: 'Orchestration & Infra', color: 'teal', status: 'ACTIVE' },
    { id: 'docker', name: 'Docker', category: 'Orchestration & Infra', color: 'rust', status: 'ACTIVE' },
    { id: 'haproxy-keepalived', name: 'HAProxy / Keepalived', category: 'Orchestration & Infra', color: 'gold', status: 'ACTIVE' },
    { id: 'longhorn', name: 'Longhorn', category: 'Orchestration & Infra', color: 'olive', status: 'ACTIVE' },
    { id: 'microservices', name: 'Microservices', category: 'Orchestration & Infra', color: 'purple', status: 'ACTIVE' },
    { id: 'linux-networking', name: 'Linux & Networking', category: 'Orchestration & Infra', color: 'crimson', status: 'ACTIVE' },
    { id: 'jenkins', name: 'Jenkins', category: 'CI/CD & Automation', color: 'rust', status: 'ACTIVE' },
    { id: 'ansible', name: 'Ansible', category: 'CI/CD & Automation', color: 'gold', status: 'ACTIVE' },
    { id: 'helm', name: 'Helm', category: 'CI/CD & Automation', color: 'teal', status: 'ACTIVE' },
    { id: 'kustomize', name: 'Kustomize', category: 'CI/CD & Automation', color: 'cobalt', status: 'ACTIVE' },
    { id: 'harbor', name: 'Harbor', category: 'CI/CD & Automation', color: 'navy', status: 'ACTIVE' },
    { id: 'sonarqube', name: 'SonarQube', category: 'CI/CD & Automation', color: 'purple', status: 'ACTIVE' },
    { id: 'prometheus', name: 'Prometheus', category: 'Observability', color: 'rust', status: 'ACTIVE' },
    { id: 'victoriametrics', name: 'VictoriaMetrics', category: 'Observability', color: 'purple', status: 'ACTIVE' },
    { id: 'grafana', name: 'Grafana', category: 'Observability', color: 'gold', status: 'ACTIVE' },
    { id: 'loki-distributed', name: 'Loki Distributed', category: 'Observability', color: 'teal', status: 'ACTIVE' },
    { id: 'grafana-alloy', name: 'Grafana Alloy', category: 'Observability', color: 'cobalt', status: 'ACTIVE' },
    { id: 'otel-jaeger', name: 'OpenTelemetry / Jaeger', category: 'Observability', color: 'crimson', status: 'ACTIVE' },
    { id: 'kubescape', name: 'Kubescape', category: 'Security & SRE', color: 'crimson', status: 'ACTIVE' },
    { id: 'velero', name: 'Velero', category: 'Security & SRE', color: 'teal', status: 'ACTIVE' },
    { id: 'teleport', name: 'Teleport', category: 'Security & SRE', color: 'navy', status: 'ACTIVE' },
    { id: 'linux-hardening', name: 'Linux Hardening', category: 'Security & SRE', color: 'olive', status: 'ACTIVE' },
    { id: 'sbom-scanning', name: 'SBOM Scanning', category: 'Security & SRE', color: 'purple', status: 'ACTIVE' },
    { id: 'mariadb-maxscale', name: 'MariaDB / MaxScale', category: 'Data & AI Stack', color: 'cobalt', status: 'ACTIVE' },
    { id: 'redis', name: 'Redis', category: 'Data & AI Stack', color: 'rust', status: 'ACTIVE' },
    { id: 'kafka-rabbitmq', name: 'Kafka / RabbitMQ', category: 'Data & AI Stack', color: 'gold', status: 'ACTIVE' },
    { id: 'doris', name: 'Apache Doris', category: 'Data & AI Stack', color: 'purple', status: 'ACTIVE' },
    { id: 'minio-s3', name: 'MinIO / S3', category: 'Data & AI Stack', color: 'teal', status: 'ACTIVE' },
    { id: 'nvidia-triton', name: 'NVIDIA GPU / Triton', category: 'Data & AI Stack', color: 'olive', status: 'ACTIVE' },
  ],
  experience: [
    {
      id: 'viettel-devops',
      role: 'DevOps Engineer',
      company: 'Viettel Solutions Corporation',
      location: 'District 10, Ho Chi Minh City, Vietnam',
      companyLogo: '',
      companyAbout:
        'Operating and hardening enterprise SaaS, retail/POS, data analytics, and AI inference infrastructure across hybrid cloud, on-premise DC/DR, and multi-region Kubernetes environments.',
      startDate: '2024-01',
      endDate: '',
      period: '01/2024 — Present',
      isCurrent: true,
      portStatus: 'current',
      bullets: [
        'Architected and operated High-Availability Kubernetes clusters (RKE2 & k3s) across multi-zone, international, and DC/DR topologies with HAProxy, Keepalived, Kube-vip, Longhorn storage, and NVIDIA GPU nodes for AI inference workloads (Triton).',
        'Built and scaled end-to-end observability platforms with Prometheus, VictoriaMetrics, Grafana, Loki Distributed (S3-backed), Grafana Alloy/Promtail, and OpenTelemetry tracing (Jaeger/Tempo), plus automated Telegram alerting and Prometheus runbooks.',
        'Standardized unified multi-environment Jenkins CI/CD pipelines, Helm charts, and Kustomize overlays across Java, Flutter mobile, web, and data/report stacks with SonarQube quality gates, code coverage, dynamic Git-hash tagging, and SBOM/license compliance scanning.',
        'Automated Ubuntu OS baseline security hardening and persistent networking with Ansible, deployed Kubescape runtime intrusion/exec auditing, integrated Teleport bastion & SOC telemetry, enforced TLS 1.2+, and automated Kubernetes/domain certificate renewals.',
        'Led production cutovers, capacity sizing, Velero cluster DR backups, and incident root-cause analysis across high-throughput data services (MariaDB/MaxScale slow-query & connection tuning, MongoDB, PostgreSQL, Redis, Kafka, RabbitMQ, Apache Doris, Airflow/Spark/Ray, MinIO).',
        'Mentored DevOps interns and junior engineers, delivered CI/CD and infrastructure onboarding curricula, and authored production operational handover documentation (LLD, MOP cutover plans, and incident response playbooks).',
      ],
      tags: [
        'Kubernetes',
        'RKE2 / k3s',
        'Jenkins',
        'Ansible',
        'Helm',
        'Prometheus',
        'VictoriaMetrics',
        'Loki',
        'OpenTelemetry',
        'Kubescape',
        'Velero',
        'MariaDB / Doris',
      ],
      media: [],
    },
  ],
  education: [
    {
      id: 'hcmus-ms-cs',
      school: 'VNUHCM - University of Science',
      degree: 'Master of Science - MS, Computer Science',
      startYear: '2023',
      endYear: '',
      startDate: '2023-12',
      endDate: '',
      period: 'Dec 2023 – Present',
      badge: 'M.Sc.',
    },
    {
      id: 'hcmus-it',
      school: 'VNUHCM - University of Science',
      degree: "Bachelor's degree, Information Technology",
      startYear: '2019',
      endYear: '2023',
      startDate: '2019-09',
      endDate: '2023-11',
      period: 'Sep 2019 – Nov 2023',
      description: 'Major: Computer Networking and Information Security\nGrade: 3.64/4.0',
      badge: 'B.Sc.',
    },
  ],
  certifications: [],
  projects: [
    {
      id: 'infraplot',
      title: 'InfraPlot',
      status: 'Running',
      color: 'purple',
      featuredInHero: true,
      containerCode: 'TQDU 202612 7',
      shortDesc:
        'Self-hosted server inventory, VPC/IPAM tracker & live auto-generated topology maps — single Rust + React binary with full AES-256-GCM PostgreSQL encryption.',
      description:
        'A self-hosted infrastructure inventory and architecture mapping platform built with Rust (Axum + SQLx), React 19, and PostgreSQL so teams can manage servers, cloud networks, domains, and office assets in one encrypted workspace.',
      features: [
        'Auto-generated interactive Server & VPC topology maps synced directly with live inventory and custom server groups',
        'Full application-layer AES-256-GCM at-rest PostgreSQL encryption across 128 columns with HKDF blind indexes & key rotation',
        'Unified management for Projects, Servers, Cloud & Network (VPC, Peering, Security Groups, Firewall), Domains/SSL, Office IPAM, and Assets',
        'TOTP 2FA, per-project RBAC, append-only audit logs, nightly encrypted backups, and Excel/CSV import-export',
      ],
      tags: ['Rust', 'Axum', 'React', 'PostgreSQL', 'AES-256-GCM', 'Docker'],
      link: 'https://github.com/QuanBlue/infraplot',
      websiteUrl: 'https://infraplot.thanhquan.dev',
      thumbnail: '/infraplot-thumbnail.png',
      media: [],
      videoUrl: '',
    },
    {
      id: 'k9w',
      title: 'k9w',
      status: 'In Development',
      color: 'rust',
      featuredInHero: true,
      containerCode: 'TQDU 202612 1',
      shortDesc:
        'A keyboard-first web UI for Kubernetes in the spirit of k9s: single Go + SolidJS binary, lightweight, with local 2FA accounts and Helm/Kustomize deployment.',
      description:
        'A web interface for Kubernetes modeled after k9s. I built it because heavier browser dashboards consume too much memory while desktop UIs break terminal muscle memory.',
      features: [
        'Navigate and manage cluster resources directly in the browser with k9s shortcuts (j/k, /, :, XRay)',
        'Single static Go + SolidJS binary (~16 MB distroless image) with minimal RAM footprint',
        'Local user accounts with TOTP / Passkey 2FA and strict Kubernetes RBAC enforcement',
        'Deployable via Kustomize manifests or the official Artifact Hub Helm chart',
      ],
      tags: ['Kubernetes', 'Go', 'SolidJS', 'Helm', 'Kustomize'],
      link: 'https://github.com/QuanBlue/k9w',
      websiteUrl: 'https://k9w.dev',
      media: [],
      videoUrl: '',
    },
    {
      id: 'wikihub',
      title: 'wikihub',
      status: 'Running',
      color: 'teal',
      featuredInHero: true,
      containerCode: 'TQDU 202604 3',
      shortDesc:
        'Self-hosted engineering knowledge platform replacing Confluence & Notion — Confluence migration, immutable visual diffs, RBAC, and Docker/Helm deployment.',
      description:
        'An Apache-2.0 self-hosted knowledge management platform built with FastAPI, Next.js, PostgreSQL, and MinIO so engineering documentation remains under your own infrastructure.',
      features: [
        'Direct Confluence XML/HTML space migration and lock-free Markdown/Word/PDF exports',
        'Immutable page revision snapshots with side-by-side visual diffs and ONLYOFFICE editing',
        'Granular Space/Page RBAC, Argon2id hashing, TOTP 2FA, and optional BYO-endpoint AI search',
      ],
      tags: ['FastAPI', 'Next.js', 'PostgreSQL', 'Helm', 'GitHub Pages'],
      link: 'https://github.com/QuanBlue/wiki-hub',
      websiteUrl: 'https://quanblue.github.io/wiki-hub/',
      media: [],
      videoUrl: '',
    },
    {
      id: 'mariadb2doris',
      title: 'mariadb2doris',
      status: 'Running',
      color: 'navy',
      featuredInHero: false,
      containerCode: 'TQGU 401128 5',
      shortDesc:
        'Operational scripts and connector templates for CDC pipelines: capturing MariaDB binlog changes via Debezium and Kafka Connect into Apache Doris.',
      description:
        'A production-tested toolkit for running near-real-time Change Data Capture (CDC) pipelines from MariaDB through Debezium and Kafka Connect into Apache Doris.',
      features: [
        'Zero-downtime binlog streaming from MariaDB to Apache Doris analytical tables',
        'Pre-tuned Debezium & Kafka Connect sink templates with offset recovery helpers',
        'Operational scripts for connector health checks, lag inspection, and safe restarts',
      ],
      tags: ['MariaDB', 'Debezium', 'Kafka Connect', 'Apache Doris'],
      link: 'https://github.com/QuanBlue/mariadb2doris',
      websiteUrl: '',
      media: [],
      videoUrl: '',
    },
    {
      id: 'ansible-airgap-k8s',
      title: 'ansible-airgap-k8s',
      status: 'Running',
      color: 'gold',
      featuredInHero: false,
      containerCode: 'TQDU 202409 7',
      shortDesc:
        'Ansible automation framework for deploying High-Availability Kubernetes clusters in completely air-gapped networks without internet access.',
      description:
        'An Ansible automation framework built to deploy, harden, and maintain High-Availability Kubernetes clusters inside isolated banking, defense, and telecom networks.',
      features: [
        'Offline package, container image registry, and binary bundle synchronization',
        'HA control-plane setup backed by HAProxy + Keepalived VIP failover',
        'Idempotent playbook roles for node hardening, CNI setup, and cluster upgrades',
      ],
      tags: ['Ansible', 'Kubernetes', 'Ubuntu', 'HAProxy', 'Keepalived'],
      link: 'https://github.com/QuanBlue/ansible-airgap-k8s',
      websiteUrl: '',
      media: [],
      videoUrl: '',
    },
  ],
  caseStudies: [
    {
      id: 'bp-ha-rke2-dr',
      code: 'BP-01',
      title: 'Multi-Zone HA Kubernetes (RKE2) & DC/DR Platform',
      domain: 'Cluster Architecture',
      color: 'navy',
      summary:
        'Resilient RKE2 & k3s platform spanning primary DC and DR zones with VIP failover, Longhorn replication, and Velero snapshot recovery.',
      challenge:
        'Enterprise SaaS, retail/POS, and AI inference workloads needed predictable failover across on-premise data centers without external managed cloud control planes.',
      architecture:
        'Built redundant load-balancing edges with HAProxy + Keepalived and Kube-vip VIPs fronting multi-master RKE2 clusters, paired with replicated Longhorn volumes, S3-backed Velero backups, and isolated NVIDIA Triton GPU node pools.',
      diagram:
        '[Clients] --> [HAProxy + Keepalived VIP]\n                   |\n        +----------+----------+\n        v                     v\n [RKE2 Primary DC]      [RKE2 DR Zone]\n  |- Control Plane x3    |- Warm Standby Nodes\n  |- App & Data Workers  |- Velero Restore Target\n  |- NVIDIA Triton GPU   +- MinIO / S3 Snapshots',
      impact: [
        'Repeatable cluster provisioning & node expansion powered by idempotent Ansible playbooks',
        'Tested Velero + MinIO S3 backup/restore workflows for etcd and persistent volumes',
        'Dedicated GPU inference scheduling isolated from transactional MariaDB, Redis, and Kafka tiers',
      ],
      tags: ['RKE2', 'k3s', 'HAProxy', 'Keepalived', 'Longhorn', 'Velero', 'NVIDIA Triton'],
    },
    {
      id: 'bp-observability-pipeline',
      code: 'BP-02',
      title: 'Unified Full-Stack Observability & Alerting Stack',
      domain: 'Observability · SRE',
      color: 'purple',
      summary:
        'Consolidated cluster metrics, distributed logs, and OpenTelemetry traces into Grafana dashboards with actionable Telegram & runbook alerts.',
      challenge:
        'Diagnostics across microservices, MariaDB/MaxScale, Kafka, and Apache Doris previously required jumping across isolated node logs and per-service scripts.',
      architecture:
        'Deployed VictoriaMetrics and Prometheus scrapers alongside S3-backed Loki Distributed fed by Grafana Alloy/Promtail agents, plus OpenTelemetry collectors forwarding traces to Jaeger/Tempo with Alertmanager Telegram routing.',
      diagram:
        '[Workloads & Nodes] ---> [Grafana Alloy / OTel Collector]\n                             |            |            |\n                             v            v            v\n                     [VictoriaMetrics]  [Loki]    [Jaeger / Tempo]\n                             \\            |            /\n                              +-----> [Grafana] <-----+\n                                          |\n                              [Alertmanager -> Telegram]',
      impact: [
        'Correlated metrics, container logs, and distributed traces across dev, UAT, and production',
        'Automated Telegram incident alerts linked directly to remediation runbooks',
        'Long-term S3 log retention decoupled from stateful compute nodes via Loki Distributed',
      ],
      tags: ['VictoriaMetrics', 'Prometheus', 'Loki Distributed', 'Grafana Alloy', 'OpenTelemetry', 'Jaeger'],
    },
    {
      id: 'bp-devsecops-cicd',
      code: 'BP-03',
      title: 'Standardized Jenkins, Helm & DevSecOps Delivery Pipeline',
      domain: 'CI/CD & Security',
      color: 'rust',
      summary:
        'Unified multi-environment delivery pipeline with SonarQube quality gates, Harbor registry, SBOM checks, and Kubescape runtime auditing.',
      challenge:
        'Java backend services, Flutter mobile apps, web frontends, and data/report services needed consistent build governance and security checks before hitting production.',
      architecture:
        'Designed parameterized Jenkins shared pipelines building Git-hash tagged artifacts into Harbor, gated by SonarQube quality & coverage checks and SBOM/license scans, then deployed through shared Helm charts and Kustomize overlays on hardened Ansible hosts.',
      diagram:
        '[Git Commit] -> [Jenkins Pipeline] -> [SonarQube + SBOM Scan]\n                                                |\n                                                v\n[Hardened RKE2 Host] <- [Helm / Kustomize] <- [Harbor Registry]\n         |\n         +--> [Kubescape Exec Audit + Teleport Bastion + TLS 1.2+]',
      impact: [
        'Consistent release promotion flow across dev, staging, UAT, and production environments',
        'Automated Ubuntu baseline hardening and persistent network configs via Ansible',
        'Runtime container exec auditing (Kubescape), Teleport bastion access, and TLS cert lifecycle checks',
      ],
      tags: ['Jenkins', 'Helm', 'Kustomize', 'Harbor', 'SonarQube', 'Kubescape', 'Ansible'],
    },
  ],
  showcases: [
    {
      id: 'demo-k9w-browser',
      title: 'k9w — Keyboard-First Kubernetes Workflow in the Browser',
      kind: 'Video Demo',
      color: 'rust',
      date: '2026',
      summary:
        'Walkthrough of navigating pods, deployments, logs, Helm revisions, XRay views, and read-only RBAC controls inside a single static Go + SolidJS binary.',
      videoUrl: 'https://www.youtube.com/watch?v=oOZ9MWAU1zQ',
      linkUrl: 'https://k9w.dev',
      linkLabel: 'Visit k9w.dev',
      tags: ['k9w', 'Kubernetes', 'Go', 'SolidJS'],
    },
    {
      id: 'demo-jurassic-adventure',
      title: 'Jurassic Adventure — 2D Unity & C# Gameplay Showcase',
      kind: 'Video Demo',
      color: 'teal',
      date: '2023',
      summary:
        'Recorded gameplay walkthrough of the multi-stage 2D action platformer built at VNUHCM-US with custom ShaderLab effects, enemy AI, and boss fights.',
      videoUrl: 'https://youtu.be/HihHOLtROmY',
      linkUrl: 'https://github.com/HCMUS-Project-Org/Jurassic-Adventure-game',
      linkLabel: 'View on GitHub',
      tags: ['Unity', 'C#', 'ShaderLab', 'HCMUS-Project-Org'],
    },
    {
      id: 'talk-devops-mentoring',
      title: 'DevOps Onboarding, CI/CD & Kubernetes Curriculum',
      kind: 'Mentoring',
      color: 'gold',
      date: '2024 — Present',
      summary:
        'Authored structured onboarding labs and operational runbooks (LLD, MOP cutover checklists, Helm/Jenkins workflows, and observability triage) for DevOps interns and junior engineers.',
      linkUrl: 'https://www.youtube.com/@quanblueee',
      linkLabel: 'YouTube @quanblueee',
      tags: ['Mentoring', 'Kubernetes', 'Observability', 'CI/CD'],
    },
  ],
  portInfra: [
    {
      id: 'infra-selfhosted',
      title: 'Self-Hosted & Open-Source Apps',
      color: 'teal',
      description: 'Tools I build, maintain, and operate across personal and team environments.',
      items: [
        {
          name: 'k9w',
          role: 'Cluster Web UI',
          detail: 'Single static Go + SolidJS binary (~16 MB distroless image) delivering k9s shortcuts safely in the browser with TOTP/Passkeys and Kubernetes RBAC.',
          url: 'https://k9w.dev',
        },
        {
          name: 'WikiHub',
          role: 'Knowledge Platform',
          detail: 'FastAPI + Next.js + PostgreSQL + MinIO self-hosted Confluence & Notion alternative deployable via Docker Compose or Helm.',
          url: 'https://github.com/QuanBlue/wiki-hub',
        },
        {
          name: 'thanhquan.dev',
          role: 'Portfolio & Blog',
          detail: 'Static Astro site + Container Yard UI backed by Supabase Auth (GitHub SSO + TOTP MFA) & PostgreSQL CMS.',
          url: 'https://thanhquan.dev',
        },
      ],
    },
    {
      id: 'infra-clusters',
      title: 'Cluster, Packaging & Automation Core',
      color: 'navy',
      description: 'Core platform components used to provision, load-balance, and ship workloads.',
      items: [
        {
          name: 'RKE2 & k3s',
          role: 'Orchestration',
          detail: 'Multi-zone HA control planes, edge clusters, Kube-vip / HAProxy + Keepalived VIP failover, and Longhorn distributed block storage.',
        },
        {
          name: 'Jenkins, Helm & Kustomize',
          role: 'Delivery',
          detail: 'Unified multi-environment pipelines with Harbor container registry, SonarQube quality gates, and SBOM/license scanning.',
        },
        {
          name: 'Ansible & Ubuntu LTS',
          role: 'Host Baseline',
          detail: 'Idempotent OS security hardening, persistent Netplan/interface templates, and automated certificate lifecycle renewals.',
        },
      ],
    },
    {
      id: 'infra-observability',
      title: 'Observability, Data & Runtime Security',
      color: 'purple',
      description: 'Daily telemetry, stateful services, and defense-in-depth operational guardrails.',
      items: [
        {
          name: 'VictoriaMetrics & Prometheus',
          role: 'Metrics & Alerts',
          detail: 'High-retention time-series scraping paired with Alertmanager rules and automated Telegram incident dispatches.',
        },
        {
          name: 'Loki Distributed, Alloy & OTel',
          role: 'Logs & Tracing',
          detail: 'S3-backed centralized log pipelines via Grafana Alloy and distributed tracing into Jaeger / Tempo.',
        },
        {
          name: 'Kubescape, Velero & Teleport',
          role: 'Security & DR',
          detail: 'Runtime container exec auditing, clustered backup/restore drills, and audited bastion access alongside MariaDB/MaxScale, Redis, Kafka, Apache Doris, and NVIDIA Triton.',
        },
      ],
    },
  ],
  highlights: [
    {
      id: 'hl-k9w-helm',
      title: 'k9w Official Helm Chart',
      kind: 'Helm Chart',
      org: 'Artifact Hub',
      year: '2026',
      badge: 'HELM',
      summary: 'Published Kubernetes Helm chart for deploying the single-binary k9w cluster workspace with read-only RBAC defaults.',
      url: 'https://artifacthub.io/packages/helm/k9w/k9w',
    },
    {
      id: 'hl-wikihub-helm',
      title: 'WikiHub Official Helm Chart',
      kind: 'Helm Chart',
      org: 'Artifact Hub',
      year: '2026',
      badge: 'HELM',
      summary: 'Production Kubernetes deployment chart bundling WikiHub backend, frontend, PostgreSQL, and MinIO S3 storage.',
      url: 'https://artifacthub.io/packages/helm/wiki-hub/wiki-hub',
    },
    {
      id: 'hl-hcmus-org',
      title: 'HCMUS-Project-Org (19 Public Repositories)',
      kind: 'GitHub Org',
      org: 'GitHub',
      year: '2023',
      badge: 'OSS',
      summary: 'Founded & maintained open-source VNUHCM-US organization covering OpenFlow SDN, gRPC services, cryptography, and Unity games.',
      url: 'https://github.com/HCMUS-Project-Org',
    },
  ],
  blog: DEFAULT_BLOG_POSTS,
  recentActivity: [
    { id: 'act-1', text: 'Published "Why I Built k9w: Keyboard-First Kubernetes in the Browser"', when: '09/12/2026', color: 'navy' },
    { id: 'act-2', text: 'Updated k9w status to In Development', when: '08/12/2026', color: 'rust' },
    { id: 'act-3', text: 'Published "Why I Built WikiHub: Replacing Confluence & Notion"', when: '08/12/2026', color: 'teal' },
    { id: 'act-4', text: 'Added VictoriaMetrics to Observability cargo manifest', when: '01/12/2026', color: 'purple' },
  ],
};

function parseYearFromText(val?: string): string {
  const m = String(val ?? '').match(/((?:19|20)\d{2})/);
  return m ? m[1] : '';
}

function normalizeIdentity(base: Identity, incoming?: Partial<Identity>): Identity {
  const raw = { ...base, ...(incoming ?? {}) } as Identity & {
    heroTagline?: string;
    yearsExperience?: string;
    homePort?: string;
    sealNumber?: string;
    sealText?: string;
    shipName?: string;
    contactIntro?: string;
  };

  if (Array.isArray(raw.socials)) {
    syncLegacySocialFields(raw);
  }

  const rawShip = String(raw.shipName || '').trim();
  const shipName = !rawShip || /^quan\s*0?3$/i.test(rawShip) ? base.shipName : rawShip;

  return {
    name: String(raw.name || base.name),
    role: String(raw.role || base.role),
    location: String(raw.location || base.location),
    email: String(raw.email || base.email),
    yearsExperience: String(raw.yearsExperience || base.yearsExperience),
    homePort: String(raw.homePort || base.homePort),
    sealNumber: String(raw.sealNumber || base.sealNumber),
    sealText: String(raw.sealText || base.sealText),
    shipName,
    heroTagline: String(raw.heroTagline || base.heroTagline),
    bio: String(raw.bio || base.bio),
    contactIntro: String(raw.contactIntro || base.contactIntro),
    resumeUrl: String(raw.resumeUrl ?? base.resumeUrl ?? '').trim() || undefined,
    resumeLabel: String(raw.resumeLabel ?? base.resumeLabel ?? '').trim() || undefined,
    resumeUpdatedAt: raw.resumeUpdatedAt ? String(raw.resumeUpdatedAt) : undefined,
    avatar: String(raw.avatar || ''),
    avatarUpdatedAt: raw.avatarUpdatedAt ? String(raw.avatarUpdatedAt) : undefined,
    avatarPosX: clampFiniteNumber(raw.avatarPosX, 0, 100, 50),
    avatarPosY: clampFiniteNumber(raw.avatarPosY, 0, 100, 50),
    avatarZoom: clampFiniteNumber(raw.avatarZoom, 1, 2.5, 1),
    github: raw.github ?? base.github,
    linkedin: raw.linkedin ?? base.linkedin,
    youtube: raw.youtube ?? base.youtube,
    socials: Array.isArray(raw.socials) ? raw.socials : undefined,
  };
}

function normalizeMediaItem(raw: unknown): ProjectMedia | null {
  const m = (raw ?? {}) as Partial<ProjectMedia>;
  const src = String(m.src || '').trim();
  if (!src) return null;
  const out: ProjectMedia = {
    src,
    caption: m.caption ? String(m.caption) : undefined,
  };
  if (typeof m.posX === 'number' && Number.isFinite(m.posX)) {
    out.posX = Math.round(clampFiniteNumber(m.posX, 0, 100, 50));
  }
  if (typeof m.posY === 'number' && Number.isFinite(m.posY)) {
    out.posY = Math.round(clampFiniteNumber(m.posY, 0, 100, 50));
  }
  if (typeof m.zoom === 'number' && Number.isFinite(m.zoom)) {
    out.zoom = Number(clampFiniteNumber(m.zoom, 1, 2.5, 1).toFixed(2));
  }
  return out;
}

function normalizeExperienceList(list: unknown[], fallback: ExperienceItem[]): ExperienceItem[] {
  if (!Array.isArray(list)) return fallback;
  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<ExperienceItem>;
    let portStatus: PortStatus = 'past';
    if (item.portStatus === 'past' || item.portStatus === 'current' || item.portStatus === 'planned') {
      portStatus = item.portStatus;
    } else if (item.isCurrent) {
      portStatus = 'current';
    } else if (/upcoming|sắp tới|planned|next/i.test(`${item.period ?? ''} ${item.role ?? ''}`)) {
      portStatus = 'planned';
    }
    const rawMedia = Array.isArray(item.media) ? item.media : [];
    const media: ProjectMedia[] = rawMedia
      .map(normalizeMediaItem)
      .filter((m): m is ProjectMedia => Boolean(m));

    return {
      id: String(item.id || `exp-${i + 1}`),
      role: String(item.role || 'Engineer'),
      company: String(item.company || ''),
      startDate: item.startDate ? String(item.startDate) : undefined,
      endDate: item.endDate ? String(item.endDate) : undefined,
      period: String(item.period || (portStatus === 'current' ? 'Present' : portStatus === 'planned' ? 'Upcoming' : '')),
      isCurrent: portStatus === 'current',
      portStatus,
      bullets: Array.isArray(item.bullets) ? item.bullets.map((b) => String(b)).filter(Boolean) : [],
      tags: Array.isArray(item.tags) ? item.tags.map((t) => String(t)).filter(Boolean) : [],
      companyLogo: item.companyLogo ? String(item.companyLogo) : undefined,
      companyLogoFrame: normalizeImageFrame(item.companyLogoFrame),
      companyUrl: item.companyUrl ? String(item.companyUrl) : undefined,
      companyAbout: item.companyAbout ? String(item.companyAbout) : undefined,
      location: item.location ? String(item.location) : undefined,
      media: media.length > 0 ? media : [],
    };
  });
}

function normalizeEducationList(list: unknown[], fallback: EducationItem[]): EducationItem[] {
  if (!Array.isArray(list)) return fallback;
  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<EducationItem>;
    const startYear = String(item.startYear || parseYearFromText(item.startDate) || parseYearFromText(item.period?.split(/[-─–]/)[0]) || '');
    const endYear = String(item.endYear || parseYearFromText(item.endDate) || parseYearFromText(item.period?.split(/[-─–]/)[1]) || '');

    return {
      id: String(item.id || `edu-${i + 1}`),
      school: String(item.school || 'University'),
      degree: String(item.degree || 'Degree'),
      startYear,
      endYear,
      startDate: item.startDate ? String(item.startDate) : undefined,
      endDate: item.endDate ? String(item.endDate) : undefined,
      period: String(item.period || (startYear && endYear ? `${startYear} ─ ${endYear}` : startYear || endYear || '')),
      description: item.description ? String(item.description) : undefined,
      logo: item.logo ? String(item.logo) : undefined,
      logoFrame: normalizeImageFrame(item.logoFrame),
      badge: item.badge ? String(item.badge) : undefined,
    };
  });
}

function normalizeCertList(list: unknown[], fallback: Certification[]): Certification[] {
  if (!Array.isArray(list)) return fallback;
  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<Certification>;
    const year = String(item.year || parseYearFromText(item.issueDate) || '');
    return {
      id: String(item.id || `cert-${i + 1}`),
      name: String(item.name || 'Certification'),
      issuer: String(item.issuer || ''),
      issueDate: item.issueDate ? String(item.issueDate) : undefined,
      year,
      credentialId: item.credentialId ? String(item.credentialId) : undefined,
      credentialUrl: item.credentialUrl ? String(item.credentialUrl) : undefined,
      badge: item.badge ? String(item.badge) : undefined,
    };
  });
}

function normalizeSkillList(list: unknown[], fallback: Skill[]): Skill[] {
  if (!Array.isArray(list)) return fallback;
  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<Skill>;
    const cat = String(item.category || 'Infrastructure');
    return {
      id: String(item.id || `skill-${i + 1}`),
      name: String(item.name || 'Tool'),
      category: cat,
      color: item.color ? normalizeContainerColor(item.color) : resolveCategoryColor(cat, i),
      status: item.status === 'SYNCING' ? 'SYNCING' : 'ACTIVE',
      tag: item.tag ? String(item.tag) : undefined,
    };
  });
}

function normalizeProjectList(list: unknown[], fallback: Project[]): Project[] {
  if (!Array.isArray(list)) return fallback;
  const fallbackPalette: ContainerColor[] = ['rust', 'teal', 'navy', 'gold', 'purple'];
  const anyExplicitHero = list.some((p) => typeof (p as Partial<Project>)?.featuredInHero === 'boolean');
  let autoPinned = 0;

  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<Project>;
    const id = String(item.id || `proj-${i + 1}`);
    const featured = typeof item.featuredInHero === 'boolean'
      ? item.featuredInHero && autoPinned < 3
      : !anyExplicitHero && i < 3;
    if (featured) autoPinned++;

    const media: ProjectMedia[] = Array.isArray(item.media)
      ? item.media.map(normalizeMediaItem).filter((m): m is ProjectMedia => Boolean(m))
      : [];

    const features = Array.isArray(item.features)
      ? item.features.map((f) => String(f)).filter(Boolean)
      : [];

    const rawItem = item as Record<string, unknown>;
    const rawWebsite =
      item.websiteUrl ?? rawItem.website ?? rawItem.liveUrl ?? rawItem.demoUrl ?? rawItem.homepage ?? '';

    return {
      id,
      title: String(item.title || 'Project'),
      status: normalizeProjectStatus(item.status),
      color: normalizeContainerColor(item.color, fallbackPalette[i % fallbackPalette.length]),
      featuredInHero: featured,
      containerCode: String(item.containerCode || generateIsoContainerCode(i % 2 === 0 ? 'TQDU' : 'TQGU', id)),
      shortDesc: String(item.shortDesc || ''),
      description: String(item.description || item.shortDesc || ''),
      features,
      tags: Array.isArray(item.tags) ? item.tags.map((t) => String(t)).filter(Boolean) : [],
      link: String(item.link || ''),
      websiteUrl: String(rawWebsite || '').trim() || undefined,
      icon: item.icon ? String(item.icon) : undefined,
      iconFrame: normalizeImageFrame(item.iconFrame),
      thumbnail: item.thumbnail ? String(item.thumbnail) : undefined,
      thumbnailFrame: normalizeImageFrame(item.thumbnailFrame),
      media,
      videoUrl: item.videoUrl ? String(item.videoUrl) : undefined,
    };
  });
}

function normalizeBlogList(list: unknown[], fallback: BlogPostItem[]): BlogPostItem[] {
  if (!Array.isArray(list)) return fallback;
  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<BlogPostItem>;
    const rawSlug = String(item.slug || item.id || `post-${i + 1}`).trim();
    const slug =
      rawSlug
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '') || `post-${i + 1}`;
    return {
      id: String(item.id || slug),
      slug,
      title: String(item.title || 'Untitled Post'),
      description: String(item.description || ''),
      pubDate: String(item.pubDate || new Date().toISOString().slice(0, 10)),
      updatedDate: item.updatedDate ? String(item.updatedDate) : undefined,
      category: String(item.category || 'Kubernetes'),
      tags: Array.isArray(item.tags) ? item.tags.map((t) => String(t)).filter(Boolean) : [],
      draft: Boolean(item.draft),
      pinned: Boolean(item.pinned),
      coverImage: item.coverImage ? String(item.coverImage) : undefined,
      coverFrame: normalizeImageFrame(item.coverFrame),
      containerCode: item.containerCode ? String(item.containerCode) : generateIsoContainerCode('TQBU', slug),
      projectRepo: item.projectRepo ? String(item.projectRepo) : undefined,
      content: String(item.content || ''),
      source: item.source === 'repo' ? 'repo' : 'cms',
    };
  });
}

function normalizeCaseStudyList(list: unknown[], fallback: CaseStudy[]): CaseStudy[] {
  if (!Array.isArray(list)) return fallback;
  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<CaseStudy>;
    return {
      id: String(item.id || `bp-${i + 1}`),
      code: String(item.code || `BP-${String(i + 1).padStart(2, '0')}`),
      title: String(item.title || 'Architecture Blueprint'),
      domain: String(item.domain || 'Infrastructure'),
      color: normalizeContainerColor(item.color, CONTAINER_COLORS[i % CONTAINER_COLORS.length]),
      summary: String(item.summary || ''),
      challenge: String(item.challenge || ''),
      architecture: String(item.architecture || ''),
      diagram: item.diagram ? String(item.diagram) : undefined,
      impact: Array.isArray(item.impact) ? item.impact.map((x) => String(x)).filter(Boolean) : [],
      tags: Array.isArray(item.tags) ? item.tags.map((t) => String(t)).filter(Boolean) : [],
    };
  });
}

function normalizeShowcaseKind(raw: unknown): ShowcaseKind {
  const s = String(raw ?? '').trim().toLowerCase();
  if (s === 'tech talk' || s === 'talk') return 'Tech Talk';
  if (s === 'mentoring' || s === 'training') return 'Mentoring';
  if (s === 'workshop') return 'Workshop';
  return 'Video Demo';
}

function normalizeShowcaseList(list: unknown[], fallback: ShowcaseItem[]): ShowcaseItem[] {
  if (!Array.isArray(list)) return fallback;
  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<ShowcaseItem>;
    return {
      id: String(item.id || `deck-${i + 1}`),
      title: String(item.title || 'Showcase Item'),
      kind: normalizeShowcaseKind(item.kind),
      color: normalizeContainerColor(item.color, CONTAINER_COLORS[i % CONTAINER_COLORS.length]),
      date: item.date ? String(item.date) : undefined,
      summary: String(item.summary || ''),
      videoUrl: item.videoUrl ? String(item.videoUrl).trim() : undefined,
      poster: item.poster ? String(item.poster).trim() : undefined,
      linkUrl: item.linkUrl ? String(item.linkUrl).trim() : undefined,
      linkLabel: item.linkLabel ? String(item.linkLabel).trim() : undefined,
      tags: Array.isArray(item.tags) ? item.tags.map((t) => String(t)).filter(Boolean) : [],
    };
  });
}

function normalizePortInfraList(list: unknown[], fallback: InfraGroup[]): InfraGroup[] {
  if (!Array.isArray(list)) return fallback;
  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<InfraGroup>;
    const items: InfraEntry[] = Array.isArray(item.items)
      ? item.items
          .map((e): InfraEntry | null => {
            const entry = (e ?? {}) as Partial<InfraEntry>;
            const name = String(entry.name || '').trim();
            if (!name) return null;
            return {
              name,
              role: String(entry.role || 'Tool'),
              detail: String(entry.detail || ''),
              url: entry.url ? String(entry.url).trim() : undefined,
            };
          })
          .filter((x): x is InfraEntry => Boolean(x))
      : [];
    return {
      id: String(item.id || `infra-${i + 1}`),
      title: String(item.title || 'Infrastructure Group'),
      color: normalizeContainerColor(item.color, CONTAINER_COLORS[i % CONTAINER_COLORS.length]),
      description: item.description ? String(item.description) : undefined,
      items,
    };
  });
}

function normalizeHighlightKind(raw: unknown): HighlightKind {
  const s = String(raw ?? '').trim().toLowerCase();
  if (s === 'helm chart' || s === 'helm') return 'Helm Chart';
  if (s === 'github org' || s === 'org') return 'GitHub Org';
  if (s === 'honor') return 'Honor';
  if (s === 'award') return 'Award';
  return 'Open Source';
}

function normalizeHighlightList(list: unknown[], fallback: OpenSourceHighlight[]): OpenSourceHighlight[] {
  if (!Array.isArray(list)) return fallback;
  return list.map((raw, i) => {
    const item = (raw ?? {}) as Partial<OpenSourceHighlight>;
    return {
      id: String(item.id || `hl-${i + 1}`),
      title: String(item.title || 'Open-Source Highlight'),
      kind: normalizeHighlightKind(item.kind),
      org: String(item.org || ''),
      year: String(item.year || ''),
      summary: String(item.summary || ''),
      url: item.url ? String(item.url).trim() : undefined,
      badge: item.badge ? String(item.badge).trim() : undefined,
    };
  });
}

export function normalizePortfolioData(raw?: Partial<PortfolioData> | null): PortfolioData {
  const src = raw ?? {};
  return {
    identity: normalizeIdentity(defaultPortfolioData.identity, src.identity),
    skills: normalizeSkillList(src.skills as unknown[], defaultPortfolioData.skills),
    experience: normalizeExperienceList(src.experience as unknown[], defaultPortfolioData.experience),
    education: normalizeEducationList(src.education as unknown[], defaultPortfolioData.education),
    certifications: normalizeCertList(src.certifications as unknown[], defaultPortfolioData.certifications),
    projects: normalizeProjectList(src.projects as unknown[], defaultPortfolioData.projects),
    caseStudies: normalizeCaseStudyList(src.caseStudies as unknown[], defaultPortfolioData.caseStudies),
    showcases: normalizeShowcaseList(src.showcases as unknown[], defaultPortfolioData.showcases),
    portInfra: normalizePortInfraList(src.portInfra as unknown[], defaultPortfolioData.portInfra),
    highlights: normalizeHighlightList(src.highlights as unknown[], defaultPortfolioData.highlights),
    blog: normalizeBlogList(src.blog as unknown[], defaultPortfolioData.blog),
    recentActivity: Array.isArray(src.recentActivity)
      ? src.recentActivity.slice(0, 12).map((a, idx) => ({
          id: String(a?.id || `act-${idx}`),
          text: String(a?.text || ''),
          when: String(a?.when || ''),
          color: normalizeContainerColor(a?.color, 'navy'),
        }))
      : defaultPortfolioData.recentActivity,
  };
}

const buildOverrides = import.meta.glob<Partial<PortfolioData>>('./content.json', {
  eager: true,
  import: 'default',
});

export function mergePortfolioData(
  base: PortfolioData,
  override?: Partial<PortfolioData> | null,
): PortfolioData {
  if (!override) return normalizePortfolioData(base);
  const pickList = <T>(ov: T[] | undefined, bs: T[]): T[] => (Array.isArray(ov) ? ov : bs);
  return normalizePortfolioData({
    identity: { ...base.identity, ...(override.identity ?? {}) },
    skills: pickList(override.skills, base.skills),
    experience: pickList(override.experience, base.experience),
    education: pickList(override.education, base.education),
    certifications: pickList(override.certifications, base.certifications),
    projects: pickList(override.projects, base.projects),
    caseStudies: pickList(override.caseStudies, base.caseStudies),
    showcases: pickList(override.showcases, base.showcases),
    portInfra: pickList(override.portInfra, base.portInfra),
    highlights: pickList(override.highlights, base.highlights),
    blog: pickList(override.blog, base.blog),
    recentActivity: pickList(override.recentActivity, base.recentActivity),
  });
}

export const portfolioData: PortfolioData = mergePortfolioData(
  defaultPortfolioData,
  Object.values(buildOverrides)[0] ?? null,
);
