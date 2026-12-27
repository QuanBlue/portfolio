/**
 * Shared pure HTML renderers for all Container Yard v3 public components.
 * Used identically during Astro SSG build and browser live-data hydration.
 * Every user-controlled string is escaped with `esc` and sanitized via `safeHref` / `safeMediaSrc`.
 */
import {
  CONTAINER_PALETTE,
  generateIsoContainerCode,
  getAvatarImageStyle,
  getImageFrameStyle,
  getProjectStatusMeta,
  resolveAvatarUrl,
  resolveCargoSkillColors,
  type BlogPostItem,
  type CaseStudy,
  type Certification,
  type ContainerColor,
  type EducationItem,
  type ExperienceItem,
  type Identity,
  type ImageFrame,
  type InfraGroup,
  type OpenSourceHighlight,
  type PortfolioData,
  type Project,
  type ShowcaseItem,
  type Skill,
} from '../data/portfolio';
import {
  formatDisplayDate,
  formatExperiencePeriodWithDuration,
  formatMonthDisplay,
  formatShortCodeDate,
} from './date-range';
import { formatReadingTimeLabel, getBlogPostUrl, resolveTopicMeta } from './blog-hybrid';
import { esc, safeHref, safeMediaSrc, safeVideoEmbed } from './sanitize';
import { parseGitHubRepo } from './github-stars';
import { resolveIdentitySocials } from './socials';

const STAR_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.5 2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9Z"/></svg>';

export function getHeroProjects(projects: Project[]): Project[] {
  const pinned = projects.filter((p) => p.featuredInHero).slice(0, 3);
  if (pinned.length > 0) return pinned;
  return projects.slice(0, 3);
}

function renderSocialIconSvg(platform: string): string {
  const key = String(platform || '').toLowerCase();
  if (key === 'github') {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>';
  }
  if (key === 'linkedin') {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>';
  }
  if (key === 'youtube') {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.52 3.55 12 3.55 12 3.55s-7.52 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.86.5 9.38.5 9.38.5s7.52 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z"/></svg>';
  }
  if (key === 'facebook') {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12z"/></svg>';
  }
  if (key === 'instagram') {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg>';
  }
  if (key === 'tiktok') {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 2h-3.7v13.6a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9a6.7 6.7 0 1 0 5.7 6.6V8.7a8.2 8.2 0 0 0 4.8 1.5V6.5a4.8 4.8 0 0 1-4.8-4.5z"/></svg>';
  }
  if (key === 'email') {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>';
  }
  return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
}

function renderSocialHoverAnchor(href: string, label: string, platform: string, external = true): string {
  const slug = String(platform || 'website').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a href="${esc(href)}" class="social-hover-link is-${esc(slug)}"${attrs}><span class="social-hover-ico" aria-hidden="true">${renderSocialIconSvg(slug)}</span><span class="social-hover-lbl">${esc(label)}</span></a>`;
}

export function renderHeroSocials(identity: Identity): string {
  const socials = resolveIdentitySocials(identity);
  const items: string[] = [];

  for (const s of socials) {
    const href = safeHref(s.url);
    if (!href) continue;
    items.push(renderSocialHoverAnchor(href, s.label, s.platform, true));
  }
  const email = String(identity.email || '').trim();
  if (email) {
    items.push(renderSocialHoverAnchor(safeHref(`mailto:${email}`), email, 'email', false));
  }
  return items.join('\n');
}

export function renderHeroContainerStack(projects: Project[]): string {
  const heroProjects = getHeroProjects(projects);
  const topBlog = `
    <div class="hero-hoist-row">
      <div class="hoist">
        <div class="sway">
          <span class="cable" aria-hidden="true"></span>
          <span class="spreader" aria-hidden="true"></span>
          <a class="box" href="/blog/" style="--c: #D96B27; color: #FFFFFF">
            <span class="code" style="color: #FFFFFF">TQBU 000006 0</span>
            <span class="bname" style="color: #FFFFFF">Blog</span>
          </a>
        </div>
      </div>
      <div class="hero-k8s-bay" aria-hidden="true">
        <div class="k8s-phone-boom"></div>
        <div class="k8s-phone-trolley"><span class="kpt-bogie"></span><span class="kpt-body"><i></i></span></div>
        <div class="k8s-hoist-rig">
          <span class="k8s-cables"></span>
          <div class="k8s-spreader">
            <span class="k8s-sheave"></span>
            <span class="k8s-beam">
              <span class="k8s-hazard"></span>
              <i class="k8s-cap k8s-cap-l"></i>
              <i class="k8s-cap k8s-cap-r"></i>
            </span>
          </div>
          <div class="crane-payload">
            <svg class="crane-payload-svg" viewBox="0 0 260 116" preserveAspectRatio="xMidYMin meet" fill="none" focusable="false">
              <!-- Rigging cables from spreader shackles to cargo harness -->
              <g stroke="var(--scene-struct, #24303B)" stroke-width="2" stroke-linecap="round">
                <path d="M62 0L78 36" />
                <path d="M198 0L168 36" />
              </g>
              <!-- Twin vertical blowhole steam puffs -->
              <circle class="whale-puff wp-1" cx="62" cy="28" r="3" fill="var(--scene-bezel, #DCE3E7)" stroke="var(--scene-struct, #33424C)" stroke-width="1" />
              <circle class="whale-puff wp-2" cx="66" cy="19" r="4.2" fill="var(--scene-bezel, #DCE3E7)" stroke="var(--scene-struct, #33424C)" stroke-width="1" />

              <!-- Dorsal micro-containers loaded inside whale saddle -->
              <g stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.3">
                <rect x="92" y="25" width="22" height="17" rx="1.5" fill="var(--scene-rust, #A6402B)" />
                <rect x="116" y="22" width="22" height="20" rx="1.5" fill="var(--scene-gold, #C99700)" />
                <rect x="140" y="25" width="21" height="17" rx="1.5" fill="var(--scene-teal, #2F6B5E)" />
              </g>
              <path d="M97 27v13M102 27v13M107 27v13M121 24v16M126 24v16M131 24v16M145 27v13M150 27v13M155 27v13" stroke="rgba(0,0,0,0.22)" stroke-width="1.2" />

              <!-- Articulated mechanical steel tail fluke -->
              <g class="whale-tail">
                <path d="M188 64L216 58L228 40L246 44L232 66L247 86L227 90L214 76L188 78Z" fill="var(--scene-navy, #24527A)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="2" stroke-linejoin="round" />
                <path d="M225 46L242 48L233 61Z" fill="var(--scene-rust, #A6402B)" />
                <path d="M224 84L242 84L231 71Z" fill="var(--scene-rust, #A6402B)" />
                <circle cx="212" cy="67" r="2.6" fill="var(--scene-gold, #C99700)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.2" />
              </g>

              <!-- Riveted steel whale hull -->
              <path
                d="M42 74C42 52 60 39 88 39H166C184 39 197 50 198 66C198 83 184 94 162 95H74C52 95 42 87 42 74Z"
                fill="var(--scene-navy, #24527A)"
                stroke="var(--scene-container-stroke, #1B232B)"
                stroke-width="2.2"
                stroke-linejoin="round"
              />
              <!-- Deeper lower belly armor plate -->
              <path
                d="M44 76C48 88 58 94 75 94H162C182 94 195 84 197 72H45Z"
                fill="rgba(0, 0, 0, 0.24)"
              />
              <path d="M46 72H196" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.5" opacity="0.7" />

              <!-- Twin heavy cargo harness belly-straps & shackles -->
              <rect x="75" y="38" width="7" height="58" rx="1.2" fill="var(--scene-struct, #24303B)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.2" />
              <rect x="165" y="38" width="7" height="58" rx="1.2" fill="var(--scene-struct, #24303B)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.2" />
              <rect x="73" y="33" width="11" height="7" rx="1.5" fill="var(--scene-gold, #C99700)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.4" />
              <rect x="163" y="33" width="11" height="7" rx="1.5" fill="var(--scene-gold, #C99700)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.4" />

              <!-- Blowhole nozzle & armored inspection rivets -->
              <rect x="59" y="36" width="8" height="4" rx="1" fill="var(--scene-struct, #24303B)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.2" />
              <g fill="rgba(255, 255, 255, 0.45)">
                <circle cx="90" cy="46" r="1.4" />
                <circle cx="108" cy="46" r="1.4" />
                <circle cx="126" cy="46" r="1.4" />
                <circle cx="144" cy="46" r="1.4" />
                <circle cx="158" cy="46" r="1.4" />
                <circle cx="184" cy="64" r="1.4" />
              </g>

              <!-- Glowing optical porthole eye -->
              <circle cx="58" cy="60" r="6.5" fill="var(--scene-screen, #1B232B)" stroke="var(--scene-struct, #4B6075)" stroke-width="1.6" />
              <circle class="whale-eye" cx="58" cy="60" r="3.4" fill="var(--scene-led, #4EC9A8)" />
              <circle cx="56.8" cy="58.7" r="1.1" fill="#FFFFFF" />

              <!-- Articulated pectoral stabilizer fin -->
              <path d="M88 84L104 84L96 108L80 104Z" fill="var(--scene-rust, #A6402B)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.8" stroke-linejoin="round" />
              <circle cx="94" cy="89" r="1.8" fill="var(--scene-gold, #C99700)" />

              <!-- Container stencil registration on flank -->
              <text x="113" y="87" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="9.5" font-weight="700" letter-spacing="0.8" fill="#FFFFFF" opacity="0.92">WHL-01</text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  `;

  const renderProjBox = (p: Project, widthClass: string, delay: string, hasDoors = false) => {
    const pal = CONTAINER_PALETTE[p.color] || CONTAINER_PALETTE.navy;
    const code = p.containerCode || generateIsoContainerCode('TQDU', p.id);
    const doorsHtml = hasDoors ? '<span class="doors" aria-hidden="true"></span>' : '';
    return `
      <a class="box ${widthClass}" href="#p-${esc(p.id)}" data-open-project="${esc(p.id)}" style="--c: ${pal.bg}; color: ${pal.ink}; animation-delay: ${delay}">
        ${doorsHtml}
        <span class="code" style="color: ${pal.ink}">${esc(code)}</span>
        <span class="bname" style="color: ${pal.ink}">${esc(p.title)}</span>
      </a>
    `;
  };

  let tiers = '';
  if (heroProjects.length === 1) {
    tiers = renderProjBox(heroProjects[0], 'box-full', '.25s', true);
  } else if (heroProjects.length === 2) {
    tiers = `
      <div class="hero-pair">
        ${renderProjBox(heroProjects[0], 'box-half', '.55s', false)}
        ${renderProjBox(heroProjects[1], 'box-half', '.75s', false)}
      </div>
    `;
  } else if (heroProjects.length >= 3) {
    tiers = `
      <div class="hero-pair">
        ${renderProjBox(heroProjects[0], 'box-half', '.55s', false)}
        ${renderProjBox(heroProjects[1], 'box-half', '.75s', false)}
      </div>
      ${renderProjBox(heroProjects[2], 'box-full', '.25s', true)}
    `;
  }

  return `
    ${topBlog}
    ${tiers}
    <div class="hero-apron" aria-hidden="true"></div>
  `;
}

export function renderConveyorBelt(skills: Skill[]): string {
  const list = skills.length > 0 ? skills : [{ id: 'k8s', name: 'Kubernetes', category: 'Orchestration', color: 'navy' as ContainerColor }];
  const baseColors = resolveCargoSkillColors(list);
  const repeatCount = Math.max(2, Math.ceil(24 / list.length));
  const items: Array<{ skill: Skill; color: ContainerColor }> = [];
  for (let i = 0; i < repeatCount; i++) {
    list.forEach((skill, idx) => {
      items.push({ skill, color: baseColors[idx] || 'navy' });
    });
  }
  const oneHalfHtml = items
    .map((entry) => {
      const pal = CONTAINER_PALETTE[entry.color] || CONTAINER_PALETTE.navy;
      return `<span class="mini" style="background-color: ${pal.bg}; color: ${pal.ink}">${esc(entry.skill.name)}</span>`;
    })
    .join('');
  return `<div class="belt-group">${oneHalfHtml}</div><div class="belt-group" aria-hidden="true">${oneHalfHtml}</div>`;
}

export function renderCrewAvatar(data: PortfolioData): string {
  const url = resolveAvatarUrl(data);
  if (url) {
    return `<div class="id-avatar-frame"><img src="${esc(url)}" alt="${esc(data.identity.name)} portrait" class="id-avatar-img" style="${esc(getAvatarImageStyle(data.identity))}" width="320" height="400" loading="eager" /></div>`;
  }
  const initials = String(data.identity.name || 'TQ')
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
  return `<div class="id-avatar-empty" aria-label="Profile portrait placeholder"><span class="stencil">${esc(initials || 'TQ')}</span><span>CREW ID · ${esc(data.identity.homePort)}</span></div>`;
}

export function renderCrewSeal(identity: Identity): string {
  const ringText = `${String(identity.sealText || 'KUBERNETES · JENKINS · AUTOMATION').trim()}   `;
  const centerNum = String(identity.sealNumber || '3+').trim();
  return `
    <svg class="seal" viewBox="0 0 140 140" aria-hidden="true">
      <defs><path id="sealPath" d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"></path></defs>
      <circle cx="70" cy="70" r="66" fill="#A6402B"></circle>
      <g class="seal-ring">
        <circle cx="70" cy="70" r="60" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="3 4"></circle>
        <text fill="#FFFFFF" font-family="Archivo, sans-serif" font-size="11.8" font-weight="700" letter-spacing="1.8"><textPath href="#sealPath">${esc(ringText)}</textPath></text>
      </g>
      <text class="seal-num" x="70" y="80" text-anchor="middle" fill="#FFFFFF" font-family="Archivo, system-ui, sans-serif" font-size="28" font-weight="800">${esc(centerNum)}</text>
    </svg>
  `;
}

export function renderCargoManifest(skills: Skill[]): string {
  const resolvedColors = resolveCargoSkillColors(skills);
  const groups = new Map<string, Array<{ skill: Skill; color: ContainerColor }>>();

  skills.forEach((s, idx) => {
    const cat = String(s.category || 'Infrastructure').trim();
    if (!groups.has(cat)) {
      groups.set(cat, []);
    }
    groups.get(cat)!.push({ skill: s, color: resolvedColors[idx] || 'navy' });
  });

  if (groups.size === 0) {
    return '<p class="text-muted">No tools listed yet.</p>';
  }

  return [...groups.entries()]
    .map(([label, items]) => {
      const itemsHtml = items
        .map((it, idx) => {
          const pal = CONTAINER_PALETTE[it.color] || CONTAINER_PALETTE.navy;
          const delay = (idx * 0.12 + 0.1).toFixed(2) + 's';
          return `<span class="cargo" style="background-color: ${pal.bg}; color: ${pal.ink}; transition-delay: ${delay}">${esc(it.skill.name)}</span>`;
        })
        .join('');
      return `
        <div class="mrow">
          <span class="mrow-label">${esc(label)}</span>
          <span class="mrow-items">${itemsHtml}</span>
        </div>
      `;
    })
    .join('');
}

export function sortExperienceForVoyage(items: ExperienceItem[]): ExperienceItem[] {
  // Planned stays at the far right end; past ports lead into current docked port
  const past = items.filter((e) => e.portStatus === 'past');
  const current = items.filter((e) => e.portStatus === 'current');
  const planned = items.filter((e) => e.portStatus === 'planned');
  // Past roles shown chronologically oldest -> newest if multiple
  return [...past.slice().reverse(), ...current, ...planned];
}

function companyInitials(company: string, role: string): string {
  const src = String(company || role || 'TQ').trim();
  const words = src.split(/[\s.,/-]+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase() || 'TQ';
}

export function computeVoyageProgress(rectTop: number, rectHeight: number, viewportHeight: number): number {
  const vh = Math.max(1, viewportHeight);
  const h = Math.max(0, rectHeight);
  const endTop = Math.min(64, vh * 0.08);
  const startTop = Math.max(endTop + 120, vh - Math.min(h, vh * 0.45));
  const raw = (startTop - rectTop) / Math.max(120, startTop - endTop);
  return Math.max(0, Math.min(1, raw));
}

export function renderVoyageMap(experience: ExperienceItem[], shipName = 'MV THANHQUAN'): string {
  const ordered = sortExperienceForVoyage(experience);
  const sailed = ordered.filter((e) => e.portStatus !== 'planned');
  const planned = ordered.filter((e) => e.portStatus === 'planned');

  type VoyageStop = { when: string; name: string; kind: 'past' | 'now' | 'present' | 'next' };
  const stops: VoyageStop[] = sailed.map((pt) => ({
    when: (pt.period || '').split(/[─—–-]/)[0]?.trim() || pt.period || '',
    name: pt.company || pt.role,
    kind: pt.portStatus === 'current' ? 'now' : 'past',
  }));

  const presentIdx = stops.length;
  stops.push({ when: 'Present', name: 'Now', kind: 'present' });

  for (const pt of planned) {
    stops.push({
      when: 'Upcoming',
      name: pt.company || pt.role || 'Next stop',
      kind: 'next',
    });
  }

  const total = Math.max(1, stops.length);
  const voyageMax = total > 1 ? presentIdx / (total - 1) : 1;

  const portsHtml = stops
    .map((stop, idx) => {
      const pct = total === 1 ? 50 : 10 + (idx / (total - 1)) * 80;
      const cls = stop.kind === 'past' ? '' : stop.kind;
      const edgeStyle =
        idx === 0 && total > 1
          ? 'transform: none; left: -12px; text-align: left;'
          : idx === total - 1 && total > 1
            ? 'transform: translateX(-100%); left: 12px; text-align: right;'
            : '';
      return `
        <div class="voyage-port ${stop.kind === 'present' ? 'is-present' : ''}" style="left: ${pct.toFixed(1)}%">
          <span class="voyage-when" style="${edgeStyle}">${esc(stop.when)}</span>
          <span class="bollard ${cls}"></span>
          <span class="voyage-name" style="${edgeStyle}">${esc(stop.name)}</span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="tl-wrap voyage" style="--voyage-max: ${voyageMax.toFixed(4)}">
      <div class="voyage-sky" aria-hidden="true">
        <span class="voyage-glow"></span>
        <span class="voyage-twilight"></span>
        <div class="voyage-clouds">
          <svg class="voyage-cloud cloud-a" viewBox="0 0 88 30" width="76" height="26" focusable="false">
            <path d="M12 24h62a7 7 0 0 0 1-13.9A13 13 0 0 0 51 6a16 16 0 0 0-30 5.5A9 9 0 0 0 12 24Z" fill="rgba(255, 255, 255, 0.74)" />
          </svg>
          <svg class="voyage-cloud cloud-b" viewBox="0 0 74 26" width="64" height="22" focusable="false">
            <path d="M10 21h52a6 6 0 0 0 .8-11.9A11 11 0 0 0 42 5a13 13 0 0 0-24 4.8A7.5 7.5 0 0 0 10 21Z" fill="rgba(255, 255, 255, 0.62)" />
          </svg>
        </div>
        <div class="voyage-stars">
          <i style="--sx:8%;--sy:18%;--sd:0s"></i>
          <i class="is-lg" style="--sx:16%;--sy:38%;--sd:1.4s"></i>
          <i style="--sx:28%;--sy:14%;--sd:0.7s"></i>
          <i style="--sx:38%;--sy:31%;--sd:1.9s"></i>
          <i style="--sx:49%;--sy:16%;--sd:0.3s"></i>
          <i style="--sx:59%;--sy:28%;--sd:1.2s"></i>
          <i class="is-lg" style="--sx:72%;--sy:15%;--sd:2.2s"></i>
          <i style="--sx:84%;--sy:26%;--sd:0.8s"></i>
          <i style="--sx:93%;--sy:17%;--sd:1.6s"></i>
        </div>
        <div class="voyage-orbit">
          <div class="celestial-sun">
            <div class="celestial-upright">
              <svg viewBox="0 0 96 96" width="96" height="96" focusable="false">
                <g class="sun-corona" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="3.2" stroke-linecap="round"><path d="M48 21V15" transform="rotate(0 48 48)" /><path d="M48 21V15" transform="rotate(45 48 48)" /><path d="M48 21V15" transform="rotate(90 48 48)" /><path d="M48 21V15" transform="rotate(135 48 48)" /><path d="M48 21V15" transform="rotate(180 48 48)" /><path d="M48 21V15" transform="rotate(225 48 48)" /><path d="M48 21V15" transform="rotate(270 48 48)" /><path d="M48 21V15" transform="rotate(315 48 48)" /></g>
                <circle id="voyage-sun-core" cx="48" cy="48" r="18" fill="var(--scene-gold, #E8B10A)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="2.4" />
              </svg>
            </div>
          </div>
          <div class="celestial-moon">
            <div class="celestial-upright">
              <svg viewBox="0 0 96 96" width="96" height="96" focusable="false">
                <path id="voyage-moon-core" d="M46.8 31.04A17 17 0 1 0 63.65 54.64A14.5 14.5 0 1 1 46.8 31.04Z" fill="#E6EDF3" stroke="#8BA2B6" stroke-width="2.2" stroke-linejoin="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div class="voyage-harbor" aria-hidden="true">
        <svg class="voyage-harbor-svg" viewBox="0 0 196 178" fill="none" focusable="false">
          <!-- Heavy submerged quay pilings -->
          <g fill="var(--scene-struct, #3B4955)">
            <rect x="8" y="152" width="7" height="26" />
            <rect x="33" y="152" width="7" height="26" />
            <rect x="58" y="152" width="7" height="26" />
            <rect x="83" y="152" width="7" height="26" />
            <rect x="108" y="152" width="7" height="26" />
            <rect x="128" y="152" width="7" height="26" />
          </g>
          <!-- Concrete wharf deck & yellow-black bumper rail -->
          <rect x="0" y="144" width="136" height="12" fill="var(--scene-bezel, #D5DCE0)" stroke="var(--scene-stroke, #1B232B)" stroke-width="1.8" />
          <rect x="2" y="145.5" width="132" height="4.5" fill="var(--scene-gold, #C99700)" />
          <path d="M10 145.5l-3.5 4.5M22 145.5l-3.5 4.5M34 145.5l-3.5 4.5M46 145.5l-3.5 4.5M58 145.5l-3.5 4.5M70 145.5l-3.5 4.5M82 145.5l-3.5 4.5M94 145.5l-3.5 4.5M106 145.5l-3.5 4.5M118 145.5l-3.5 4.5M130 145.5l-3.5 4.5" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.8" />
          <!-- Quay face rubber berth fenders -->
          <rect x="134" y="146" width="5" height="12" rx="1.5" fill="var(--scene-container-stroke, #1B232B)" />

          <!-- Tall striped harbor lighthouse & radar beacon tower -->
          <path d="M21 38V24" stroke="var(--scene-struct, #33424C)" stroke-width="1.6" stroke-linecap="round" />
          <circle cx="21" cy="23" r="2" fill="var(--scene-led, #2F6B5E)" />
          <path d="M9 144L14 64H28L33 144Z" fill="var(--scene-bezel, #E8ECEE)" stroke="var(--scene-struct, #1B232B)" stroke-width="1.8" stroke-linejoin="round" />
          <path d="M11.6 102H30.4L29.5 86H12.5Z" fill="var(--scene-rust, #A6402B)" />
          <path d="M10.2 128H31.8L31.1 116H10.9Z" fill="var(--scene-rust, #A6402B)" />
          <rect x="12" y="51" width="18" height="13" rx="1.2" fill="var(--scene-screen, #1B232B)" stroke="var(--scene-struct, #1B232B)" stroke-width="1.6" />
          <rect class="harbor-beacon" x="15" y="54" width="12" height="7" rx="1" fill="var(--scene-gold, #C99700)" />
          <path d="M9 51L21 40L33 51Z" fill="var(--scene-rust, #A6402B)" stroke="var(--scene-struct, #1B232B)" stroke-width="1.6" stroke-linejoin="round" />

          <!-- Port terminal warehouse & ops bay -->
          <rect x="38" y="114" width="38" height="30" rx="1.2" fill="var(--scene-panel, #202C35)" stroke="var(--scene-struct, #1B232B)" stroke-width="1.6" />
          <path d="M36 114L57 104L78 114Z" fill="var(--scene-navy, #24527A)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.4" stroke-linejoin="round" />
          <rect x="44" y="121" width="8" height="7" rx="0.8" fill="var(--scene-gold, #F2C230)" opacity="0.9" />
          <rect x="56" y="121" width="8" height="7" rx="0.8" fill="var(--scene-gold, #F2C230)" opacity="0.9" />
          <rect x="47" y="133" width="20" height="11" fill="var(--scene-bezel, #33424C)" />

          <!-- Wharf container stacks -->
          <g stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.3">
            <rect x="38" y="96" width="24" height="12" rx="1" fill="var(--scene-rust, #A6402B)" />
            <rect x="64" y="96" width="22" height="12" rx="1" fill="var(--scene-teal, #2F6B5E)" />
            <rect x="44" y="84" width="24" height="12" rx="1" fill="var(--scene-navy, #24527A)" />
            <rect x="88" y="126" width="26" height="18" rx="1" fill="var(--scene-gold, #C99700)" />
          </g>
          <path d="M43 98v8M48 98v8M53 98v8M58 98v8M69 98v8M74 98v8M79 98v8M49 86v8M54 86v8M59 86v8M64 86v8M94 128v14M100 128v14M106 128v14" stroke="rgba(0,0,0,0.22)" stroke-width="1.3" />

          <!-- Towering STS Ship-to-Shore Container Terminal Gantry Crane -->
          <g stroke="var(--scene-struct, #3B4955)" stroke-linecap="round" stroke-linejoin="round">
            <!-- A-frame gantry legs & cross bracing -->
            <path d="M84 144L93 34M114 144L106 34" stroke-width="2.6" />
            <path d="M88 108H110M90 76H109M92 52H107" stroke-width="1.6" />
            <path d="M84 144L110 108M114 144L88 108M88 108L109 76M110 108L90 76M90 76L107 52M109 76L92 52" stroke-width="1.3" />
            <!-- Apex A-frame mast & forestay/backstay cables -->
            <path d="M93 34L100 10L106 34" stroke-width="2.2" />
            <path d="M100 10L70 34M100 10L184 34" stroke-width="1.7" />
            <!-- Long cantilever truss boom extending over ship berth -->
            <path d="M64 34H192M64 43H192" stroke-width="2.2" />
            <path d="M72 34L81 43L90 34L99 43L108 34L117 43L126 34L135 43L144 34L153 43L162 34L171 43L180 34L189 43" stroke-width="1.3" />
          </g>
          <!-- Machinery house & trolley hoist on boom -->
          <rect x="86" y="25" width="27" height="9" rx="1.2" fill="var(--scene-gold, #C99700)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.4" />
          <rect x="148" y="43" width="20" height="7" rx="1" fill="var(--scene-gold, #C99700)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1.3" />
          <path d="M155 50V66M161 50V66" stroke="var(--scene-struct, #3B4955)" stroke-width="1.4" />
          <rect x="149" y="66" width="18" height="4.5" rx="1" fill="var(--scene-struct, #1B232B)" />

          <!-- Twin quay mooring bollards -->
          <rect x="119" y="137" width="6" height="7" rx="1" fill="var(--scene-struct, #1B232B)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1" />
          <rect x="128" y="137" width="6" height="7" rx="1" fill="var(--scene-struct, #1B232B)" stroke="var(--scene-container-stroke, #1B232B)" stroke-width="1" />
        </svg>
      </div>
      <div class="voyage-line" aria-hidden="true"></div>
      <div class="trail" aria-hidden="true"></div>
      ${portsHtml}
      <div class="ship" aria-hidden="true">
        <div class="ship-bob">
          <span class="smoke" style="animation-delay: 0s"></span>
          <span class="smoke" style="animation-delay: .9s"></span>
          <span class="smoke" style="animation-delay: 1.8s"></span>
          <div class="funnel"><span></span></div>
          <div class="mast"><i></i></div>
          <div class="bridge"><b></b><b></b><b></b><b></b></div>
          <div class="deck">
            <div class="tier">
              <span class="ctr" style="background-color: #24527A"></span>
              <span class="ctr" style="background-color: #C99700"></span>
              <span class="ctr" style="background-color: #A6402B"></span>
              <span class="ctr" style="background-color: #2F6B5E"></span>
              <span class="ctr" style="background-color: #24527A"></span>
            </div>
            <div class="tier">
              <span class="ctr" style="background-color: #A6402B"></span>
              <span class="ctr" style="background-color: #2F6B5E"></span>
              <span class="ctr" style="background-color: #6E4B7E"></span>
              <span class="ctr" style="background-color: #C99700"></span>
              <span class="ctr" style="background-color: #A6402B"></span>
              <span class="ctr" style="background-color: #24527A"></span>
            </div>
          </div>
          <div class="hull"><span class="name">${esc(shipName || 'MV THANHQUAN')}</span></div>
          <div class="wake"></div>
        </div>
      </div>
    </div>
  `;
}

export function renderExperienceCards(experience: ExperienceItem[]): string {
  const ordered = sortExperienceForVoyage(experience);
  if (ordered.length === 0) {
    return '<p class="text-muted">No career ports recorded yet.</p>';
  }

  const diamondSvg =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>';

  return ordered
    .map((j, idx) => {
      const delay = (idx * 0.12).toFixed(2) + 's';
      const isCurrent = j.portStatus === 'current';
      const isPlanned = j.portStatus === 'planned';
      const headerBg = isCurrent ? '#C99700' : isPlanned ? '#DCE2E5' : '#56626B';
      const headerInk = isCurrent || isPlanned ? '#1B232B' : '#FFFFFF';
      const badge = isCurrent ? 'Docked' : isPlanned ? 'Planned' : 'Departed';
      const border = isCurrent
        ? '3px solid #1B232B'
        : isPlanned
          ? '2px dashed #9AA5AD'
          : '2px solid #B9C2C8';

      const logoSrc = safeMediaSrc(j.companyLogo);
      const logoStyle = getImageFrameStyle(j.companyLogoFrame, 'contain');
      const initials = companyInitials(j.company, j.role);
      const logoHtml = logoSrc
        ? `<span class="logo-frame jobcard-logo"><img src="${esc(logoSrc)}" alt="${esc(j.company || j.role)} logo" style="${esc(logoStyle)}" loading="lazy" /></span>`
        : `<span class="jobcard-logo-fallback stencil" aria-hidden="true">${esc(initials)}</span>`;

      const statusPillHtml = isCurrent
        ? '<span class="jobcard-status-pill is-present">Present</span>'
        : isPlanned
          ? '<span class="jobcard-status-pill is-planned">Upcoming</span>'
          : '';

      const periodLine = formatExperiencePeriodWithDuration(j);
      const tags = (j.tags || []).filter(Boolean);
      const skillsSummary =
        tags.length === 0
          ? ''
          : tags.length <= 3
            ? tags.join(', ')
            : `${tags.slice(0, 2).join(', ')} and +${tags.length - 2} skills`;

      const bulletCount = (j.bullets || []).filter(Boolean).length;
      const photoCount = (j.media || []).filter((m) => Boolean(safeMediaSrc(m?.src))).length;
      const metaParts: string[] = [];
      if (bulletCount > 0) metaParts.push(`${bulletCount} ${bulletCount === 1 ? 'highlight' : 'highlights'}`);
      if (photoCount > 0) metaParts.push(`${photoCount} ${photoCount === 1 ? 'photo' : 'photos'}`);

      return `
        <article class="rise jobcard jobcard-clickable" data-open-experience="${esc(j.id)}" style="transition-delay: ${delay}; border: ${border}">
          <div class="jobcard-head" style="background-color: ${headerBg}; color: ${headerInk}">
            <span class="jobcard-port">Port ${idx + 1}</span>
            <span class="jobcard-badge">${badge}</span>
          </div>
          <div class="jobcard-body">
            <div class="jobcard-entry">
              ${logoHtml}
              <div class="jobcard-info">
                <div class="jobcard-title-row">
                  <h3 class="jobcard-title">${esc(j.role)}</h3>
                  ${statusPillHtml}
                </div>
                ${j.company ? `<p class="jobcard-company">${esc(j.company)}</p>` : ''}
                ${periodLine ? `<p class="jobcard-meta-line tabular">${esc(periodLine)}</p>` : ''}
                ${j.location ? `<p class="jobcard-meta-line">${esc(j.location)}</p>` : ''}
                ${skillsSummary ? `<p class="jobcard-skills-summary">${diamondSvg}<span>${esc(skillsSummary)}</span></p>` : ''}
              </div>
            </div>
            <div class="jobcard-foot">
              <button type="button" class="jobcard-more" data-open-experience="${esc(j.id)}">View details →</button>
              ${metaParts.length > 0 ? `<span class="jobcard-photos-badge">${esc(metaParts.join(' · '))}</span>` : ''}
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

type ModalLinkItem = { kind: 'github' | 'website' | 'video'; label: string; url: string; repo?: string | null };

type ModalSlideInput = { src: string; caption: string; frame?: ImageFrame };

function renderModalGalleryHtml(validMedia: ModalSlideInput[]): string {
  const heroImg = validMedia[0];
  const heroStyle = getImageFrameStyle(heroImg.frame, 'cover');
  const countBadge =
    validMedia.length > 1
      ? `<span class="mgal-counter" id="modal-slide-counter">1 / ${validMedia.length}</span>`
      : '';
  const overlayNav =
    validMedia.length > 1
      ? `
        <button type="button" class="mgal-nav is-prev" data-modal-prev aria-label="Previous image">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <button type="button" class="mgal-nav is-next" data-modal-next aria-label="Next image">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      `
      : '';
  const thumbs = validMedia
    .map((m, idx) => {
      const mStyle = getImageFrameStyle(m.frame, 'cover');
      return `
        <button type="button" class="mgal-thumb ${idx === 0 ? 'on' : ''}" data-modal-thumb="${esc(m.src)}" data-modal-alt="${esc(m.caption)}" data-modal-style="${esc(mStyle)}" data-modal-index="${idx}" aria-label="View image ${idx + 1}">
          <img src="${esc(m.src)}" alt="${esc(m.caption)}" style="${esc(mStyle)}" loading="lazy" />
        </button>
      `;
    })
    .join('');
  const strip =
    validMedia.length > 1
      ? `
        <div class="mgal-strip">
          <div class="mgal-thumbs" role="tablist">
            ${thumbs}
          </div>
        </div>
      `
      : '';
  return `
    <div class="mgallery">
      <div class="mgal-stage">
        <button type="button" class="mgal-hero-btn" data-modal-zoom aria-label="Zoom image">
          <img id="modal-hero-img" src="${esc(heroImg.src)}" alt="${esc(heroImg.caption)}" style="${esc(heroStyle)}" />
          <span class="mgal-zoom-hint">Zoom ⤢</span>
        </button>
        ${overlayNav}
        ${countBadge}
      </div>
      ${strip}
    </div>
  `;
}

function renderCompactLinksBlock(links: ModalLinkItem[]): string {
  if (links.length === 0) return '';
  const icons: Record<ModalLinkItem['kind'], string> = {
    github:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>',
    website:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    video:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
  };
  return `
    <div class="mlinks-block">
      <p class="minfo-label">Links</p>
      <div class="mlinks-compact">
        ${links
          .map(
            (l) => `
          <a class="mlink-pill" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" title="${esc(l.url)}">
            ${icons[l.kind]}
            <span>${esc(l.label)}</span>
            ${l.repo ? `<span class="mlink-stars" data-gh-stars="${esc(l.repo)}" hidden>${STAR_SVG}<span data-gh-stars-count></span></span>` : ''}
            <span aria-hidden="true">↗</span>
          </a>
        `,
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderContainerDoorsHtml(bg: string, dark: string, ink: string, label: string): string {
  const renderLeaf = (side: 'left' | 'right') => `
    <div class="mdoor ${side === 'left' ? 'ml' : 'mr'}" aria-hidden="true">
      <div class="mdoor-front" style="background-color: ${bg}; border-color: ${dark}; color: ${ink}">
        <span class="mdoor-hinges">
          <span class="mdoor-hinge"></span>
          <span class="mdoor-hinge"></span>
          <span class="mdoor-hinge"></span>
        </span>
        <span class="mdoor-rods">
          <span class="mdoor-rod"><span class="mdoor-handle"></span></span>
          <span class="mdoor-rod"><span class="mdoor-handle"></span></span>
        </span>
        ${
          side === 'right'
            ? `<span class="mdoor-code mono" style="color: ${ink}">${esc(label)}</span><span class="mdoor-seal"></span>`
            : '<span class="mdoor-cam-plate"></span>'
        }
      </div>
      <div class="mdoor-back" style="--dc: ${bg}; --dd: ${dark}">
        <span class="mdoor-hinges">
          <span class="mdoor-hinge"></span>
          <span class="mdoor-hinge"></span>
          <span class="mdoor-hinge"></span>
        </span>
      </div>
    </div>
  `;

  return `${renderLeaf('left')}${renderLeaf('right')}`;
}

function renderProjectHatchHtml(bg: string, dark: string, ink: string, code: string): string {
  return `
    <div class="mhatch" aria-hidden="true" style="--hc: ${bg}; --hd: ${dark}; --hi: ${ink}">
      <div class="mhatch-top">
        <span class="mhatch-badge mono">CARGO BAY · ${esc(code)}</span>
      </div>
      <div class="mhatch-lip"></div>
    </div>
  `;
}

export function renderExperienceModalContent(exp: ExperienceItem, portNumber: number): string {
  const isCurrent = exp.portStatus === 'current';
  const isPlanned = exp.portStatus === 'planned';
  const portNum = `PORT ${String(Math.max(1, portNumber)).padStart(2, '0')}`;
  const theme = isCurrent
    ? {
        bg: '#C99700',
        dark: '#8C6A00',
        ink: '#1B232B',
        badge: 'Present · Current role',
        pillClass: 'is-present',
        doorLabel: `${portNum} · Docked`,
      }
    : isPlanned
      ? {
          bg: '#2F6B5E',
          dark: '#1D463D',
          ink: '#FFFFFF',
          badge: 'Upcoming · Next stop',
          pillClass: 'is-planned',
          doorLabel: `${portNum} · Planned`,
        }
      : {
          bg: '#24527A',
          dark: '#153450',
          ink: '#FFFFFF',
          badge: 'Completed role',
          pillClass: 'is-past',
          doorLabel: `${portNum} · Departed`,
        };

  const logoSrc = safeMediaSrc(exp.companyLogo);
  const logoStyle = getImageFrameStyle(exp.companyLogoFrame, 'contain');
  const initials = companyInitials(exp.company, exp.role);

  const headLogoHtml = logoSrc
    ? `<span class="logo-frame exp-modal-logo"><img src="${esc(logoSrc)}" alt="${esc(exp.company || exp.role)} logo" style="${esc(logoStyle)}" /></span>`
    : `<span class="exp-modal-logo exp-modal-logo-fallback stencil" aria-hidden="true">${esc(initials)}</span>`;

  const validMedia: ModalSlideInput[] = (exp.media || [])
    .map((m) => ({
      src: safeMediaSrc(m.src),
      caption: m.caption || exp.company || exp.role,
      frame:
        m.posX != null || m.posY != null || m.zoom != null
          ? { x: m.posX ?? 50, y: m.posY ?? 50, zoom: m.zoom ?? 1 }
          : undefined,
    }))
    .filter((m) => Boolean(m.src))
    .slice(0, 4);

  const periodDisplay = formatExperiencePeriodWithDuration(exp) || exp.period || (isCurrent ? 'Present' : '');
  const companyUrl = safeHref(exp.companyUrl);

  const calSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
  const pinSvg =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
  const globeSvg =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';

  const factChips: string[] = [];
  if (periodDisplay) {
    factChips.push(`<span class="exp-modal-fact tabular">${calSvg}<span>${esc(periodDisplay)}</span></span>`);
  }
  if (exp.location) {
    factChips.push(`<span class="exp-modal-fact">${pinSvg}<span>${esc(exp.location)}</span></span>`);
  }

  const orgRowHtml =
    exp.company || companyUrl
      ? `
      <div class="exp-modal-org-row">
        ${exp.company ? `<span class="exp-modal-company">${esc(exp.company)}</span>` : ''}
        ${
          companyUrl
            ? `<a class="exp-modal-site-link" href="${esc(companyUrl)}" target="_blank" rel="noopener noreferrer">${globeSvg}<span>Company website</span><span aria-hidden="true">↗</span></a>`
            : ''
        }
      </div>
    `
      : '';

  const aboutHtml = exp.companyAbout
    ? `
      <div class="exp-modal-about">
        <div class="exp-about-bar" style="background-color: ${theme.bg}; color: ${theme.ink}">
          <span class="exp-about-label">Overview</span>
          <span class="exp-about-code mono">${esc(portNum)} · BRIEF</span>
        </div>
        <div class="exp-about-body">
          <p class="exp-modal-about-text">${esc(exp.companyAbout)}</p>
        </div>
      </div>
    `
    : '';

  const bulletsHtml = (exp.bullets || []).length
    ? `
      <section class="exp-modal-section">
        <div class="exp-sec-head">
          <h3 class="exp-sec-kicker">Responsibilities &amp; highlights</h3>
          <span class="exp-sec-count tabular">${exp.bullets.length}</span>
        </div>
        <ol class="exp-bullet-list">
          ${exp.bullets
            .map(
              (b, idx) =>
                `<li class="exp-bullet-row"><span class="exp-bullet-num" aria-hidden="true">${String(idx + 1).padStart(2, '0')}</span><span class="exp-bullet-text">${esc(b)}</span></li>`,
            )
            .join('')}
        </ol>
      </section>
    `
    : '';

  const tagsHtml = (exp.tags || []).length
    ? `
      <section class="exp-modal-section">
        <div class="exp-sec-head">
          <h3 class="exp-sec-kicker">Technologies &amp; tools</h3>
          <span class="exp-sec-count tabular">${exp.tags!.length}</span>
        </div>
        <div class="exp-tech-list">
          ${exp.tags!.map((t) => `<span class="exp-tech-pill">${esc(t)}</span>`).join('')}
        </div>
      </section>
    `
    : '';

  const bodyContentHtml =
    validMedia.length > 0
      ? `
      <div class="exp-modal-split">
        <div class="exp-modal-media-col">
          ${renderModalGalleryHtml(validMedia)}
        </div>
        <div class="exp-modal-content-col">
          ${aboutHtml}
          ${bulletsHtml}
          ${tagsHtml}
        </div>
      </div>
    `
      : `
      <div class="exp-modal-single">
        ${aboutHtml}
        ${bulletsHtml}
        ${tagsHtml}
      </div>
    `;

  return `
    ${renderContainerDoorsHtml(theme.bg, theme.dark, theme.ink, theme.doorLabel)}
    <div class="mpanel-inner exp-modal-shell">
      <div class="exp-modal-accent" style="background-color: ${theme.bg}; border-color: ${theme.dark}" aria-hidden="true"></div>
      <header class="exp-modal-hero">
        <div class="exp-modal-identity">
          ${headLogoHtml}
          <div class="exp-modal-head-copy">
            <div class="exp-modal-eyebrow-row">
              <span class="exp-port-chip mono">${esc(portNum)}</span>
              <span class="jobcard-status-pill ${theme.pillClass}">${esc(theme.badge)}</span>
            </div>
            <h2 id="modal-project-title" class="exp-modal-role">${esc(exp.role)}</h2>
            ${orgRowHtml}
            ${factChips.length > 0 ? `<div class="exp-modal-facts">${factChips.join('')}</div>` : ''}
          </div>
        </div>
        <button type="button" id="modal-close-btn" class="exp-modal-close" aria-label="Close experience details">Close</button>
      </header>
      <div class="exp-modal-body">
        ${bodyContentHtml}
      </div>
    </div>
  `;
}

export function renderProjectCards(projects: Project[]): string {
  if (projects.length === 0) {
    return '<p class="text-muted">No projects published yet.</p>';
  }

  return projects
    .map((p, idx) => {
      const pal = CONTAINER_PALETTE[p.color] || CONTAINER_PALETTE.navy;
      const delay = (idx * 0.12).toFixed(2) + 's';
      const code = p.containerCode || generateIsoContainerCode('TQDU', p.id);
      const { tone } = getProjectStatusMeta(p.status);
      const tagsHtml = (p.tags || []).map((t) => `<span class="proj-tag">${esc(t)}</span>`).join('');
      const iconSrc = safeMediaSrc(p.icon);
      const iconStyle = getImageFrameStyle(p.iconFrame, 'contain');
      const thumbSrc = safeMediaSrc(p.thumbnail);
      const thumbStyle = getImageFrameStyle(p.thumbnailFrame, 'cover');
      const initials = companyInitials(p.title, 'PR');
      const repo = parseGitHubRepo(p.link);
      const starsHtml = repo
        ? `<span class="proj-stars mono" role="img" data-gh-stars="${esc(repo)}" hidden>${STAR_SVG}<span data-gh-stars-count></span></span>`
        : '';

      const coverHtml = thumbSrc
        ? `
          <button type="button" class="proj-cover-btn" data-open-project="${esc(p.id)}" aria-label="View ${esc(p.title)} details">
            <img src="${esc(thumbSrc)}" alt="${esc(p.title)} cover" style="${esc(thumbStyle)}" loading="lazy" />
          </button>
        `
        : `
          <button
            type="button"
            class="proj-cover-btn is-fallback"
            data-open-project="${esc(p.id)}"
            aria-label="View ${esc(p.title)} details"
            style="background-color: ${pal.bg}; color: ${pal.ink}"
          >
            <span class="proj-cover-watermark mono">${esc(code)}</span>
            <span class="proj-cover-title stencil">${esc(p.title)}</span>
          </button>
        `;

      const avatarHtml = iconSrc
        ? `<button type="button" class="logo-frame proj-avatar" data-open-project="${esc(p.id)}" aria-label="View ${esc(p.title)} details"><img src="${esc(iconSrc)}" alt="${esc(p.title)} icon" style="${esc(iconStyle)}" loading="lazy" /></button>`
        : `<button type="button" class="proj-avatar is-fallback stencil" data-open-project="${esc(p.id)}" aria-label="View ${esc(p.title)} details" style="background-color: ${pal.bg}; color: ${pal.ink}">${esc(initials)}</button>`;

      return `
        <article id="p-${esc(p.id)}" class="proj load" style="transition-delay: ${delay}; --c: ${pal.bg}; --ink: ${pal.ink}">
          <span class="proj-top-bar" aria-hidden="true" style="background-color: ${pal.bg}"></span>
          ${coverHtml}
          <div class="proj-body">
            <div class="proj-profile-row">
              <div class="proj-identity">
                ${avatarHtml}
                <div class="proj-heading">
                  <div class="proj-title-line">
                    <h3 class="pname stencil"><button type="button" class="proj-title-btn" data-open-project="${esc(p.id)}">${esc(p.title)}</button></h3>
                    <span class="proj-status-pill is-${tone}">
                      <span class="proj-status-dot" aria-hidden="true"></span>
                      ${esc(p.status)}
                    </span>
                  </div>
                  <div class="proj-submeta">
                    <span class="proj-iso mono">${esc(code)}</span>
                    ${starsHtml}
                  </div>
                </div>
              </div>
            </div>
            <div class="proj-details-below">
              <p class="proj-desc">${esc(p.shortDesc || p.description)}</p>
              <div class="proj-footer-bar">
                ${tagsHtml ? `<div class="proj-tag-list">${tagsHtml}</div>` : '<span></span>'}
                <button type="button" class="morebtn" data-open-project="${esc(p.id)}">View details →</button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

export type ModalRevealFx = 'project-hatch' | 'container-doors';

export function renderProjectModalContent(p: Project, fx: ModalRevealFx = 'project-hatch'): string {
  const pal = CONTAINER_PALETTE[p.color] || CONTAINER_PALETTE.navy;
  const code = p.containerCode || generateIsoContainerCode('TQDU', p.id);
  const { color: statusColor } = getProjectStatusMeta(p.status);
  const iconSrc = safeMediaSrc(p.icon);
  const iconStyle = getImageFrameStyle(p.iconFrame, 'contain');
  const thumbSrc = safeMediaSrc(p.thumbnail);

  const validMedia: ModalSlideInput[] = (p.media || [])
    .map((m) => ({
      src: safeMediaSrc(m.src),
      caption: m.caption || p.title,
      frame:
        m.posX != null || m.posY != null || m.zoom != null
          ? { x: m.posX ?? 50, y: m.posY ?? 50, zoom: m.zoom ?? 1 }
          : undefined,
    }))
    .filter((m) => Boolean(m.src))
    .slice(0, 4);

  const gallerySources: ModalSlideInput[] =
    validMedia.length > 0
      ? validMedia
      : thumbSrc
        ? [{ src: thumbSrc, caption: p.title, frame: p.thumbnailFrame }]
        : [];

  const videoInfo = safeVideoEmbed(p.videoUrl);

  let galleryHtml = '';
  if (gallerySources.length > 0) {
    galleryHtml = renderModalGalleryHtml(gallerySources);
  } else if (videoInfo && (videoInfo.kind === 'iframe' || videoInfo.kind === 'video')) {
    galleryHtml =
      videoInfo.kind === 'iframe'
        ? `<div class="mgallery"><div class="mgal-stage"><iframe src="${esc(videoInfo.embedUrl)}" title="${esc(p.title)} demo video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div></div>`
        : `<div class="mgallery"><div class="mgal-stage"><video src="${esc(videoInfo.embedUrl)}" controls preload="metadata"></video></div></div>`;
  } else {
    galleryHtml = `
      <div class="mgallery">
        <div class="mgal-placeholder" style="--c: ${pal.bg}; --ink: ${pal.ink}">
          <span class="code">${esc(code)}</span>
          <span class="stencil mgal-placeholder-name">${esc(p.title)}</span>
          <span class="mgal-placeholder-tags">${esc((p.tags || []).slice(0, 4).join(' · '))}</span>
        </div>
      </div>
    `;
  }

  const compactLinks: ModalLinkItem[] = [];
  const webUrl = safeHref(p.websiteUrl);
  if (webUrl) {
    compactLinks.push({ kind: 'website', label: 'Website', url: webUrl });
  }
  const repoUrl = safeHref(p.link);
  if (repoUrl) {
    compactLinks.push({ kind: 'github', label: 'GitHub', url: repoUrl, repo: parseGitHubRepo(repoUrl) });
  }
  if (videoInfo) {
    compactLinks.push({ kind: 'video', label: `Demo (${videoInfo.provider})`, url: videoInfo.rawUrl });
  }
  const linksHtml = renderCompactLinksBlock(compactLinks);

  const featuresHtml = (p.features || []).length
    ? `
      <div>
        <p class="minfo-label">Key features</p>
        <ul class="minfo-list">
          ${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}
        </ul>
      </div>
    `
    : '';

  const tagsHtml = (p.tags || []).length
    ? `
      <div>
        <p class="minfo-label">Tech stack</p>
        <div class="minfo-chips">
          ${p.tags.map((t) => `<span class="chipx">${esc(t)}</span>`).join('')}
        </div>
      </div>
    `
    : '';

  const doorOverlayHtml =
    fx === 'container-doors' ? renderContainerDoorsHtml(pal.bg, pal.dark, pal.ink, code) : '';
  const hatchOverlayHtml =
    fx === 'project-hatch' ? renderProjectHatchHtml(pal.bg, pal.dark, pal.ink, code) : '';

  return `
    ${doorOverlayHtml}
    <div class="mpanel-inner">
      <div class="mhead" style="background-color: ${pal.bg}; color: ${pal.ink}; border-color: ${pal.dark}">
        <div class="mhead-brand">
          ${iconSrc ? `<span class="logo-frame mhead-logo"><img src="${esc(iconSrc)}" alt="${esc(p.title)} icon" style="${esc(iconStyle)}" /></span>` : ''}
          <div class="mhead-title-wrap">
            <span class="mhead-code">${esc(code)}</span>
            <h2 id="modal-project-title" class="stencil mhead-title">${esc(p.title)}</h2>
          </div>
        </div>
        <button type="button" id="modal-close-btn" class="mclose" style="color: ${pal.ink}; border-color: ${pal.ink}" aria-label="Close project details">Close</button>
      </div>
      <div class="mbody">
        ${hatchOverlayHtml}
        <div class="mleft">
          ${galleryHtml}
          ${linksHtml}
        </div>
        <div class="minfo">
          <span class="minfo-status" style="color: ${statusColor}">
            <span class="minfo-status-sq" style="background: ${statusColor}"></span>
            ${esc(p.status)}
          </span>
          <p class="minfo-desc">${esc(p.description || p.shortDesc)}</p>
          ${featuresHtml}
          ${tagsHtml}
        </div>
      </div>
    </div>
  `;
}

export function renderCertificationPlate(certs: Certification[]): string {
  if (!certs.length) return '';

  const rows = certs
    .map((c) => {
      const url = safeHref(c.credentialUrl);
      const inner = `
        <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
          <circle cx="22" cy="22" r="20" fill="#24527A"></circle>
          <circle cx="22" cy="22" r="15" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="2 3"></circle>
          <path d="M15 22.5l4.5 4.5 9-10" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path>
        </svg>
        <span class="cert-meta">
          <span class="engrave cert-name">${esc(c.name)}</span>
          <span class="engrave cert-issuer">${esc(c.issuer)}${c.credentialId ? ` · ID ${esc(c.credentialId)}` : ''}</span>
        </span>
        <span class="engrave cert-year">${esc(c.year || '')}</span>
      `;
      return url
        ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="certrow">${inner}</a>`
        : `<div class="certrow">${inner}</div>`;
    })
    .join('');

  return `
    <div class="plate-head">
      <span class="engrave stencil plate-title">Certification Plate</span>
      <span class="engrave plate-serial">TQ-CERT 2026</span>
    </div>
    <div class="plate-body">
      ${rows}
    </div>
    <div class="inkstamp" aria-hidden="true">Verified</div>
  `;
}

function dedupeDegreeTitle(degree: string, description?: string): string {
  const deg = String(degree || '').trim();
  const desc = String(description || '').trim();
  if (!deg || !desc) return deg;
  const lowDeg = deg.toLowerCase();
  const lowDesc = desc.toLowerCase();
  const idx = lowDeg.indexOf(lowDesc);
  if (idx !== -1) {
    const clean = deg
      .slice(0, idx)
      .replace(/[\s·\-–|,:]+$/, '')
      .trim();
    if (clean) return clean;
  }
  const majorIdx = lowDeg.indexOf('· major:');
  if (majorIdx !== -1 && (lowDesc.includes('major:') || lowDesc.includes('grade:'))) {
    const clean = deg.slice(0, majorIdx).trim();
    if (clean) return clean;
  }
  return deg;
}

function inferDiplomaKind(degree: string): string {
  const s = String(degree || '').toLowerCase();
  if (/master|m\.sc|mba|phd|doctor|thạc sĩ|tiến sĩ/.test(s)) return 'Postgraduate Diploma';
  if (/bachelor|b\.sc|b\.eng|b\.a|cử nhân|kỹ sư/.test(s)) return "Bachelor's Diploma";
  return 'Academic Diploma';
}

export function renderEducationTags(education: EducationItem[]): string {
  const items = education.length > 0 ? education : [];
  if (items.length === 0) {
    return '';
  }
  const mortarSvg =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 2.7 3 6 3s6-1 6-3v-5"/></svg>';
  const diplomaSealSvg =
    '<svg class="edu-seal-badge" width="38" height="44" viewBox="0 0 38 44" aria-hidden="true"><path d="M12 27L8 42l6-4 5 4V27" fill="#A6402B" stroke="#1B232B" stroke-width="1.5" stroke-linejoin="round"/><path d="M26 27l4 15-6-4-5 4V27" fill="#A6402B" stroke="#1B232B" stroke-width="1.5" stroke-linejoin="round"/><circle cx="19" cy="16" r="13" fill="#E8B10A" stroke="#1B232B" stroke-width="1.8"/><circle cx="19" cy="16" r="9.5" fill="none" stroke="#1B232B" stroke-width="1.2" stroke-dasharray="2.5 2"/><path d="M15 16.5l2.8 2.8 5.4-6" fill="none" stroke="#1B232B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  return items
    .map((ed) => {
      const startFmt = formatMonthDisplay(ed.startDate) || ed.startYear || '';
      const endFmt = formatMonthDisplay(ed.endDate) || ed.endYear || '';
      const badgePeriod =
        startFmt && endFmt ? `${startFmt} — ${endFmt}` : startFmt ? `${startFmt} — Present` : endFmt || ed.period || '';
      const fromText = startFmt ? `From ${startFmt}` : ed.period || '';
      const toText = endFmt ? `To ${endFmt}` : startFmt ? 'Present' : '';
      const logoSrc = safeMediaSrc(ed.logo);
      const logoStyle = getImageFrameStyle(ed.logoFrame, 'contain');
      const emblem = companyInitials(ed.school, ed.degree);
      const cleanDegree = dedupeDegreeTitle(ed.degree, ed.description);
      const diplomaKind = inferDiplomaKind(ed.degree);

      return `
        <article class="edu-card">
          <div class="edu-diploma-frame">
            <span class="edu-diploma-corner tl" aria-hidden="true"></span>
            <span class="edu-diploma-corner tr" aria-hidden="true"></span>
            <span class="edu-diploma-corner bl" aria-hidden="true"></span>
            <span class="edu-diploma-corner br" aria-hidden="true"></span>
            <div class="edu-diploma-head">
              <span class="edu-diploma-kind">${mortarSvg}${esc(diplomaKind)}</span>
              ${badgePeriod ? `<span class="edu-diploma-period tabular">${esc(badgePeriod)}</span>` : ''}
            </div>
            <div class="edu-top">
              ${
                logoSrc
                  ? `<span class="logo-frame edu-logo-box"><img src="${esc(logoSrc)}" alt="${esc(ed.school)} logo" style="${esc(logoStyle)}" loading="lazy" /></span>`
                  : `<span class="edu-logo-fallback stencil" aria-hidden="true">${esc(emblem)}</span>`
              }
              <div class="edu-head-text">
                <h3 class="edu-school">${esc(ed.school)}</h3>
                <p class="edu-degree">${esc(cleanDegree)}</p>
              </div>
            </div>
            ${ed.description ? `<p class="edu-desc">${esc(ed.description)}</p>` : ''}
            <div class="edu-diploma-foot">
              <div class="edu-dates tabular">
                <span>${esc(fromText)}</span>
                ${toText ? `<span>${esc(toText)}</span>` : ''}
              </div>
              ${diplomaSealSvg}
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderHomeLatestPosts(posts: BlogPostItem[], staticSlugs?: Set<string>): string {
  const visible = posts.filter((p) => !p.draft).slice(0, 4);
  if (visible.length === 0) {
    return '<div class="board-empty">No articles docked yet.</div>';
  }
  return visible
    .map((p, idx) => {
      const delay = (idx * 0.1).toFixed(2) + 's';
      const base = idx * 0.25;
      const href = getBlogPostUrl(p, staticSlugs);
      const code = formatShortCodeDate(p.pubDate);
      const dateStr = formatDisplayDate(p.pubDate);
      return `
        <a class="boardrow rise" href="${esc(href)}" style="transition-delay: ${delay}">
          <span class="flap" style="animation-delay: ${base.toFixed(2)}s">${esc(code)}</span>
          <span class="flap board-date" style="animation-delay: ${(base + 0.08).toFixed(2)}s">${esc(dateStr)}</span>
          <span class="flap ptitle" style="animation-delay: ${(base + 0.16).toFixed(2)}s">${esc(p.title)}</span>
          <span class="flap board-status" style="animation-delay: ${(base + 0.24).toFixed(2)}s"><span class="lamp" aria-hidden="true"></span>Docked</span>
        </a>
      `;
    })
    .join('');
}

export function renderHeroResumeCta(identity: Identity): string {
  const url = safeHref(identity.resumeUrl);
  if (!url) return '';
  const label = identity.resumeLabel?.trim() || 'Resume PDF';
  const docSvg =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>';
  return `<a class="btn btn-line btn-resume" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${docSvg}<span>${esc(label)}</span></a>`;
}

export function renderCaseStudyCards(studies: CaseStudy[]): string {
  if (!studies.length) return '';
  return studies
    .map((s, idx) => {
      const pal = CONTAINER_PALETTE[s.color] || CONTAINER_PALETTE.navy;
      const tagsHtml = (s.tags || [])
        .slice(0, 4)
        .map((t) => `<span class="bp-tag">${esc(t)}</span>`)
        .join('');
      return `
        <article class="bp-card bp-card-clickable" data-open-blueprint="${esc(s.id)}">
          <div class="bp-card-bar" style="background-color: ${pal.bg}; color: ${pal.ink}">
            <span class="mono">${esc(s.code || `BP-${String(idx + 1).padStart(2, '0')}`)}</span>
            <span>${esc(s.domain)}</span>
          </div>
          <div class="bp-card-body">
            <h3 class="bp-title">${esc(s.title)}</h3>
            <p class="bp-summary">${esc(s.summary)}</p>
            ${tagsHtml ? `<div class="bp-tags">${tagsHtml}</div>` : ''}
            <div class="bp-foot">
              <button type="button" class="bp-open-btn" data-open-blueprint="${esc(s.id)}">Inspect blueprint →</button>
              <span class="bp-impact-count mono">${(s.impact || []).length} outcomes</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderCaseStudyModalContent(study: CaseStudy): string {
  const pal = CONTAINER_PALETTE[study.color] || CONTAINER_PALETTE.navy;
  const code = study.code || 'BP-01';

  const challengeHtml = study.challenge
    ? `
      <div class="exp-modal-about">
        <div class="exp-about-bar" style="background-color: ${pal.bg}; color: ${pal.ink}">
          <span class="exp-about-label">Operational Challenge</span>
          <span class="exp-about-code mono">${esc(code)} · CONTEXT</span>
        </div>
        <div class="exp-about-body">
          <p class="exp-modal-about-text">${esc(study.challenge)}</p>
        </div>
      </div>
    `
    : '';

  const archHtml = study.architecture
    ? `
      <section class="exp-modal-section">
        <div class="exp-sec-head">
          <h3 class="exp-sec-kicker">Architecture &amp; Design</h3>
        </div>
        <p class="bp-modal-arch-text">${esc(study.architecture)}</p>
        ${study.diagram ? `<pre class="bp-diagram" aria-label="Architecture topology diagram">${esc(study.diagram)}</pre>` : ''}
      </section>
    `
    : '';

  const impactHtml = (study.impact || []).length
    ? `
      <section class="exp-modal-section">
        <div class="exp-sec-head">
          <h3 class="exp-sec-kicker">Engineering Outcomes</h3>
          <span class="exp-sec-count tabular">${study.impact.length}</span>
        </div>
        <ol class="exp-bullet-list">
          ${study.impact
            .map(
              (item, idx) =>
                `<li class="exp-bullet-row"><span class="exp-bullet-num" aria-hidden="true">${String(idx + 1).padStart(2, '0')}</span><span class="exp-bullet-text">${esc(item)}</span></li>`,
            )
            .join('')}
        </ol>
      </section>
    `
    : '';

  const tagsHtml = (study.tags || []).length
    ? `
      <section class="exp-modal-section">
        <div class="exp-sec-head">
          <h3 class="exp-sec-kicker">Stack &amp; Components</h3>
          <span class="exp-sec-count tabular">${study.tags.length}</span>
        </div>
        <div class="exp-tech-list">
          ${study.tags.map((t) => `<span class="exp-tech-pill">${esc(t)}</span>`).join('')}
        </div>
      </section>
    `
    : '';

  return `
    <div class="mpanel-inner exp-modal-shell">
      ${renderProjectHatchHtml(pal.bg, pal.dark, pal.ink, code)}
      <div class="exp-modal-accent" style="background-color: ${pal.bg}; border-color: ${pal.dark}" aria-hidden="true"></div>
      <header class="exp-modal-hero">
        <div class="exp-modal-identity">
          <div class="exp-modal-head-copy">
            <div class="exp-modal-eyebrow-row">
              <span class="exp-port-chip mono">${esc(code)}</span>
              <span class="jobcard-status-pill is-present">${esc(study.domain)}</span>
            </div>
            <h2 id="modal-project-title" class="exp-modal-role">${esc(study.title)}</h2>
            ${study.summary ? `<p class="bp-modal-lead">${esc(study.summary)}</p>` : ''}
          </div>
        </div>
        <button type="button" id="modal-close-btn" class="exp-modal-close" aria-label="Close architecture blueprint">Close</button>
      </header>
      <div class="exp-modal-body">
        <div class="exp-modal-single">
          ${challengeHtml}
          ${archHtml}
          ${impactHtml}
          ${tagsHtml}
        </div>
      </div>
    </div>
  `;
}

export function renderShowcaseCards(items: ShowcaseItem[]): string {
  if (!items.length) return '';
  const playSvg =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';

  return items
    .map((item, idx) => {
      const pal = CONTAINER_PALETTE[item.color] || CONTAINER_PALETTE.navy;
      const delay = (idx * 0.1).toFixed(2) + 's';
      const embed = safeVideoEmbed(item.videoUrl);
      const posterSrc = safeMediaSrc(item.poster);
      const actionUrl = safeHref(item.linkUrl);
      const actionLabel = item.linkLabel?.trim() || 'View resource';
      const tagsHtml = (item.tags || [])
        .slice(0, 4)
        .map((t) => `<span class="bp-tag">${esc(t)}</span>`)
        .join('');

      const mediaHtml = embed
        ? `
          <div class="deck-media-slot">
            <button
              type="button"
              class="deck-poster"
              style="background-color: ${pal.bg}; color: ${pal.ink}"
              data-play-video="${esc(embed.embedUrl)}"
              data-video-kind="${esc(embed.kind)}"
              data-video-title="${esc(item.title)}"
              aria-label="Play ${esc(item.title)}"
            >
              ${posterSrc ? `<img class="deck-poster-img" src="${esc(posterSrc)}" alt="${esc(item.title)} poster" loading="lazy" />` : ''}
              <span class="deck-poster-badge mono">${esc(item.kind.toUpperCase())} · ${esc(embed.provider.toUpperCase())}</span>
              <span class="deck-play-btn">${playSvg}<span>Play demo</span></span>
              ${item.date ? `<span class="deck-poster-date mono">${esc(item.date)}</span>` : ''}
            </button>
          </div>
        `
        : `
          <div class="deck-head-band" style="background-color: ${pal.bg}; color: ${pal.ink}">
            <span class="mono">${esc(item.kind.toUpperCase())}</span>
            ${item.date ? `<span class="mono">${esc(item.date)}</span>` : ''}
          </div>
        `;

      return `
        <article class="rise deck-card" style="transition-delay: ${delay}">
          ${mediaHtml}
          <div class="deck-body">
            <div class="deck-meta-row">
              <span class="deck-kind-pill">${esc(item.kind)}</span>
              ${item.date ? `<span class="deck-date mono">${esc(item.date)}</span>` : ''}
            </div>
            <h3 class="deck-title">${esc(item.title)}</h3>
            <p class="deck-summary">${esc(item.summary)}</p>
            ${tagsHtml ? `<div class="bp-tags">${tagsHtml}</div>` : ''}
            ${
              actionUrl
                ? `<div class="deck-foot"><a class="deck-link" href="${esc(actionUrl)}" target="_blank" rel="noopener noreferrer">${esc(actionLabel)} ↗</a></div>`
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderHighlightsShelf(highlights: OpenSourceHighlight[]): string {
  if (!highlights.length) return '';
  return highlights
    .map((h) => {
      const url = safeHref(h.url);
      const badgeText = h.badge?.trim() || h.kind.toUpperCase();
      return `
        <article class="hl-card">
          <div class="hl-top">
            <span class="hl-badge mono">${esc(badgeText)}</span>
            <span class="hl-meta mono">${esc(h.org)}${h.year ? ` · ${esc(h.year)}` : ''}</span>
          </div>
          <h4 class="hl-title">${esc(h.title)}</h4>
          <p class="hl-summary">${esc(h.summary)}</p>
          ${url ? `<a class="hl-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open resource ↗</a>` : ''}
        </article>
      `;
    })
    .join('');
}

export function renderUsesGroups(groups: InfraGroup[]): string {
  if (!groups.length) return '<p class="text-muted">No infrastructure stack entries configured yet.</p>';
  return groups
    .map((g, idx) => {
      const pal = CONTAINER_PALETTE[g.color] || CONTAINER_PALETTE.navy;
      const itemsHtml = (g.items || [])
        .map((item) => {
          const url = safeHref(item.url);
          return `
            <li class="uses-item">
              <div class="uses-item-head">
                <div class="uses-item-title-wrap">
                  <strong class="uses-item-name">${esc(item.name)}</strong>
                  <span class="uses-item-role mono">${esc(item.role)}</span>
                </div>
                ${
                  url
                    ? `<a class="uses-item-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Docs / Repo ↗</a>`
                    : ''
                }
              </div>
              <p class="uses-item-detail">${esc(item.detail)}</p>
            </li>
          `;
        })
        .join('');

      return `
        <article class="uses-group">
          <div class="uses-group-bar" style="background-color: ${pal.bg}; color: ${pal.ink}">
            <span class="uses-group-title">${esc(g.title)}</span>
            <span class="mono uses-group-count">RACK ${String(idx + 1).padStart(2, '0')} · ${g.items.length} ITEMS</span>
          </div>
          ${g.description ? `<p class="uses-group-desc">${esc(g.description)}</p>` : ''}
          <ul class="uses-item-list">
            ${itemsHtml}
          </ul>
        </article>
      `;
    })
    .join('');
}

export function renderContactDl(identity: Identity): string {
  const rows: string[] = [];
  const socials = resolveIdentitySocials(identity);
  for (const s of socials) {
    const href = safeHref(s.url);
    if (!href) continue;
    const display = href.replace(/^https?:\/\//i, '').replace(/\/$/, '');
    rows.push(
      `<dt>${esc(s.label)}</dt><dd>${renderSocialHoverAnchor(href, display, s.platform, true)}</dd>`,
    );
  }
  const email = String(identity.email || '').trim();
  if (email) {
    rows.push(`<dt>Email</dt><dd>${renderSocialHoverAnchor(safeHref(`mailto:${email}`), email, 'email', false)}</dd>`);
  }
  const resumeHref = safeHref(identity.resumeUrl);
  if (resumeHref) {
    const resumeText = identity.resumeLabel?.trim() || 'Download CV PDF';
    rows.push(
      `<dt>Resume</dt><dd><a class="social-hover-link is-resume" href="${esc(resumeHref)}" target="_blank" rel="noopener noreferrer">${esc(resumeText)} ↗</a></dd>`,
    );
  }
  return rows.join('');
}

export function renderBlogTopicChips(posts: BlogPostItem[], activeTopicId: string): string {
  const topicMap = new Map<string, { id: string; label: string; color: string }>();
  for (const p of posts) {
    if (p.draft) continue;
    const meta = resolveTopicMeta(p.category);
    if (!topicMap.has(meta.id)) {
      topicMap.set(meta.id, { id: meta.id, label: meta.label, color: meta.color });
    }
  }
  const topics = [{ id: 'all', label: 'All', color: '#1B232B' }, ...topicMap.values()];
  return topics
    .map((t) => {
      const on = t.id === activeTopicId;
      const swatch = on && t.id === 'all' ? '#FFFFFF' : t.color;
      return `<button type="button" class="chip ${on ? 'on' : ''}" data-topic="${esc(t.id)}" aria-pressed="${on ? 'true' : 'false'}"><span class="chip-dot" style="background: ${swatch}"></span>${esc(t.label)}</button>`;
    })
    .join('');
}

export function renderBlogPostEntries(
  posts: BlogPostItem[],
  view: 'list' | 'grid',
  staticSlugs?: Set<string>,
): string {
  if (posts.length === 0) {
    return '<div class="blog-empty">No articles match this topic yet.</div>';
  }

  if (view === 'grid') {
    return `<div class="blog-grid-cards">${posts
      .map((p, idx) => {
        const meta = resolveTopicMeta(p.category);
        const code = p.containerCode || generateIsoContainerCode('TQBU', p.slug);
        const href = getBlogPostUrl(p, staticSlugs);
        const read = formatReadingTimeLabel(p.content);
        const dateStr = formatDisplayDate(p.pubDate);
        const delay = (idx * 0.08).toFixed(2) + 's';
        return `
          <a class="gcard" href="${esc(href)}" style="animation-delay: ${delay}">
            <span class="band" style="background-color: ${meta.color}; color: ${meta.ink}">
              <span class="band-code">${esc(code)}</span>
              <span class="band-topic">${esc(meta.label)}</span>
            </span>
            <span class="gcard-body">
              <span class="ttl gcard-title">${esc(p.title)}</span>
              <span class="gcard-excerpt">${esc(p.description)}</span>
              <span class="gcard-meta"><span class="tabular">${esc(dateStr)}</span><span>${esc(read)}</span></span>
            </span>
          </a>
        `;
      })
      .join('')}</div>`;
  }

  return `<div class="yard">${posts
    .map((p, idx) => {
      const meta = resolveTopicMeta(p.category);
      const href = getBlogPostUrl(p, staticSlugs);
      const read = formatReadingTimeLabel(p.content);
      const dateStr = formatDisplayDate(p.pubDate);
      const delay = (idx * 0.08).toFixed(2) + 's';
      return `
        <a class="lot" href="${esc(href)}" style="animation-delay: ${delay}">
          <span class="unit" style="background-color: ${meta.color}; color: ${meta.ink}; border-color: ${meta.dark}">${esc(meta.label)}</span>
          <span class="lotbody">
            <span class="ttl">${esc(p.title)}</span>
            <span class="lotex">${esc(p.description)}</span>
          </span>
          <span class="lotdate"><span>${esc(dateStr)}</span><span>${esc(read)}</span></span>
        </a>
      `;
    })
    .join('')}</div>`;
}
