/**
 * Shared pure HTML renderers for all Container Yard v3 public components.
 * Used identically during Astro SSG build and browser live-data hydration.
 * Every user-controlled string is escaped with `esc` and sanitized via `safeHref` / `safeMediaSrc`.
 */
import {
  CONTAINER_PALETTE,
  generateIsoContainerCode,
  resolveAvatarUrl,
  type BlogPostItem,
  type Certification,
  type ContainerColor,
  type EducationItem,
  type ExperienceItem,
  type Identity,
  type PortfolioData,
  type Project,
  type Skill,
} from '../data/portfolio';
import { formatDisplayDate, formatShortCodeDate } from './date-range';
import { formatReadingTimeLabel, getBlogPostUrl, resolveTopicMeta } from './blog-hybrid';
import { esc, safeHref, safeMediaSrc, safeVideoEmbed } from './sanitize';
import { resolveIdentitySocials } from './socials';

export function getHeroProjects(projects: Project[]): Project[] {
  const pinned = projects.filter((p) => p.featuredInHero).slice(0, 3);
  if (pinned.length > 0) return pinned;
  return projects.slice(0, 3);
}

export function renderHeroSocials(identity: Identity): string {
  const socials = resolveIdentitySocials(identity);
  const items: string[] = [];

  for (const s of socials) {
    const href = safeHref(s.url);
    if (!href) continue;
    items.push(
      `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`,
    );
  }
  const email = String(identity.email || '').trim();
  if (email) {
    items.push(`<a href="${esc(safeHref(`mailto:${email}`))}">${esc(email)}</a>`);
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
          <a class="box" href="/blog/" style="--c: #C99700; color: #1B232B">
            <span class="code" style="color: #1B232B">TQBU 000006 0</span>
            <span class="bname" style="color: #1B232B">Blog</span>
          </a>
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
  const doubled = [...list, ...list];
  return doubled
    .map((s, idx) => {
      const col = s.color || (['navy', 'rust', 'teal', 'gold', 'purple'] as ContainerColor[])[idx % 5];
      const pal = CONTAINER_PALETTE[col] || CONTAINER_PALETTE.navy;
      return `<span class="mini" style="background-color: ${pal.bg}; color: ${pal.ink}">${esc(s.name)}</span>`;
    })
    .join('');
}

export function renderCrewAvatar(data: PortfolioData): string {
  const url = resolveAvatarUrl(data);
  if (url) {
    return `<img src="${esc(url)}" alt="${esc(data.identity.name)} portrait" class="id-avatar-img" width="320" height="400" loading="eager" />`;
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
      <circle cx="70" cy="70" r="60" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="3 4"></circle>
      <text fill="#FFFFFF" font-family="Archivo, sans-serif" font-size="11.8" font-weight="700" letter-spacing="1.8"><textPath href="#sealPath">${esc(ringText)}</textPath></text>
      <text x="70" y="81" text-anchor="middle" fill="#FFFFFF" font-family="Big Shoulders Stencil, Impact, sans-serif" font-size="30" font-weight="800">${esc(centerNum)}</text>
    </svg>
  `;
}

export function renderCargoManifest(skills: Skill[]): string {
  const groups = new Map<string, { color: ContainerColor; items: Skill[] }>();
  const paletteOrder: ContainerColor[] = ['navy', 'teal', 'rust', 'purple', 'gold'];

  skills.forEach((s) => {
    const cat = String(s.category || 'Infrastructure').trim();
    if (!groups.has(cat)) {
      const col = s.color || paletteOrder[groups.size % paletteOrder.length];
      groups.set(cat, { color: col, items: [] });
    }
    groups.get(cat)!.items.push(s);
  });

  if (groups.size === 0) {
    return '<p class="text-muted">No tools listed yet.</p>';
  }

  return [...groups.entries()]
    .map(([label, group]) => {
      const pal = CONTAINER_PALETTE[group.color] || CONTAINER_PALETTE.navy;
      const itemsHtml = group.items
        .map((it, idx) => {
          const delay = (idx * 0.12 + 0.1).toFixed(2) + 's';
          return `<span class="cargo" style="background-color: ${pal.bg}; color: ${pal.ink}; transition-delay: ${delay}">${esc(it.name)}</span>`;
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

function sortExperienceForVoyage(items: ExperienceItem[]): ExperienceItem[] {
  // Planned stays at the far right end; past ports lead into current docked port
  const past = items.filter((e) => e.portStatus === 'past');
  const current = items.filter((e) => e.portStatus === 'current');
  const planned = items.filter((e) => e.portStatus === 'planned');
  // Past roles shown chronologically oldest -> newest if multiple
  return [...past.slice().reverse(), ...current, ...planned];
}

export function renderVoyageMap(experience: ExperienceItem[], shipName = 'QUAN 03'): string {
  const ordered = sortExperienceForVoyage(experience);
  const ports = ordered.length > 0 ? ordered : [];
  const total = Math.max(1, ports.length);

  const portsHtml = ports
    .map((pt, idx) => {
      const pct = total === 1 ? 50 : 10 + (idx / (total - 1)) * 80;
      const cls = pt.portStatus === 'current' ? 'now' : pt.portStatus === 'planned' ? 'next' : '';
      const shortWhen = pt.portStatus === 'planned' ? 'Upcoming' : (pt.period || '').split(/[─—–-]/)[0]?.trim() || pt.period || '';
      const name = pt.portStatus === 'planned' ? (pt.company || pt.role || 'Next stop') : (pt.company || pt.role);
      const edgeStyle = idx === 0 && total > 1
        ? 'transform: none; left: -12px;'
        : idx === total - 1 && total > 1
          ? 'transform: translateX(-100%); left: 12px;'
          : '';
      return `
        <div class="voyage-port" style="left: ${pct.toFixed(1)}%">
          <span class="voyage-when" style="${edgeStyle}">${esc(shortWhen)}</span>
          <span class="bollard ${cls}"></span>
          <span class="voyage-name" style="${edgeStyle}">${esc(name)}</span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="tl-wrap voyage">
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
          <div class="hull"><span class="name">${esc(shipName || 'QUAN 03')}</span></div>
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

      const title = j.company ? `${j.role}, ${j.company}` : j.role;
      const bulletsHtml = (j.bullets || []).map((b) => `<li>${esc(b)}</li>`).join('');

      return `
        <article class="rise jobcard" style="transition-delay: ${delay}; border: ${border}">
          <div class="jobcard-head" style="background-color: ${headerBg}; color: ${headerInk}">
            <span class="jobcard-port">Port ${idx + 1}</span>
            <span class="jobcard-badge">${badge}</span>
          </div>
          <div class="jobcard-body">
            <span class="jobcard-when">${esc(j.period || (isPlanned ? 'Upcoming' : ''))}</span>
            <h3 class="jobcard-title">${esc(title)}</h3>
            ${bulletsHtml ? `<ul class="jobcard-points">${bulletsHtml}</ul>` : ''}
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderProjectCards(projects: Project[]): string {
  if (projects.length === 0) {
    return '<p class="text-muted">No projects published yet.</p>';
  }

  return projects
    .map((p, idx) => {
      const pal = CONTAINER_PALETTE[p.color] || CONTAINER_PALETTE.navy;
      const delay = (idx * 0.12).toFixed(2) + 's';
      const statusColor = p.status === 'Running' ? '#2F6B5E' : p.status === 'Paused' ? '#56626B' : '#A6402B';
      const primaryUrl = safeHref(p.websiteUrl || p.link);
      const primaryLabel = p.websiteUrl
        ? p.websiteUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '')
        : p.link
          ? p.link.replace(/^https?:\/\//i, '').replace(/\/$/, '')
          : '';

      return `
        <article id="p-${esc(p.id)}" class="proj load" style="transition-delay: ${delay}; --c: ${pal.bg}">
          <span class="stripe" aria-hidden="true" style="background-color: ${pal.bg}"></span>
          <div class="proj-inner">
            <div class="proj-main">
              <div class="proj-title-row">
                <h3 class="pname stencil">${esc(p.title)}</h3>
                <span class="proj-status" style="color: ${statusColor}">${esc(p.status)}</span>
              </div>
              <p class="proj-desc">${esc(p.shortDesc || p.description)}</p>
            </div>
            <div class="proj-side">
              <span class="proj-tags">${esc((p.tags || []).join(', '))}</span>
              <div class="proj-actions">
                <button type="button" class="morebtn" data-open-project="${esc(p.id)}">View details</button>
                ${
                  primaryUrl
                    ? `<a href="${esc(primaryUrl)}" target="_blank" rel="noopener noreferrer" class="proj-link">${esc(primaryLabel)}</a>`
                    : ''
                }
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderProjectModalContent(p: Project): string {
  const pal = CONTAINER_PALETTE[p.color] || CONTAINER_PALETTE.navy;
  const code = p.containerCode || generateIsoContainerCode('TQDU', p.id);
  const statusColor = p.status === 'Running' ? '#2F6B5E' : p.status === 'Paused' ? '#56626B' : '#A6402B';

  const validMedia = (p.media || [])
    .map((m) => ({ src: safeMediaSrc(m.src), caption: m.caption || p.title }))
    .filter((m) => Boolean(m.src))
    .slice(0, 4);

  const videoInfo = safeVideoEmbed(p.videoUrl);

  let galleryHtml = '';
  if (validMedia.length > 0) {
    const heroImg = validMedia[0];
    const thumbs = validMedia
      .map(
        (m, idx) => `
          <button type="button" class="mgal-thumb ${idx === 0 ? 'on' : ''}" data-modal-thumb="${esc(m.src)}" data-modal-alt="${esc(m.caption)}" aria-label="View image ${idx + 1}">
            <img src="${esc(m.src)}" alt="${esc(m.caption)}" loading="lazy" />
          </button>
        `,
      )
      .join('');
    galleryHtml = `
      <div class="mgallery">
        <div class="mgal-hero">
          <img id="modal-hero-img" src="${esc(heroImg.src)}" alt="${esc(heroImg.caption)}" />
        </div>
        ${validMedia.length > 1 ? thumbs : ''}
      </div>
    `;
  } else if (videoInfo && (videoInfo.kind === 'iframe' || videoInfo.kind === 'video')) {
    galleryHtml =
      videoInfo.kind === 'iframe'
        ? `<div class="mgallery"><div class="mgal-hero"><iframe src="${esc(videoInfo.embedUrl)}" title="${esc(p.title)} demo video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div></div>`
        : `<div class="mgallery"><div class="mgal-hero"><video src="${esc(videoInfo.embedUrl)}" controls preload="metadata"></video></div></div>`;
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

  const linkCards: string[] = [];
  const webUrl = safeHref(p.websiteUrl);
  if (webUrl) {
    linkCards.push(
      `<a class="mlink" href="${esc(webUrl)}" target="_blank" rel="noopener noreferrer"><span class="mlk">Website</span><span class="mlv">${esc(webUrl.replace(/^https?:\/\//i, ''))}</span></a>`,
    );
  }
  const repoUrl = safeHref(p.link);
  if (repoUrl) {
    linkCards.push(
      `<a class="mlink" href="${esc(repoUrl)}" target="_blank" rel="noopener noreferrer"><span class="mlk">GitHub</span><span class="mlv">${esc(repoUrl.replace(/^https?:\/\//i, ''))}</span></a>`,
    );
  }
  if (videoInfo) {
    linkCards.push(
      `<a class="mlink" href="${esc(videoInfo.rawUrl)}" target="_blank" rel="noopener noreferrer"><span class="mlk">Demo video (${esc(videoInfo.provider)})</span><span class="mlv">${esc(videoInfo.rawUrl.replace(/^https?:\/\//i, ''))}</span></a>`,
    );
  }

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

  return `
    <div class="mdoor ml" style="background-color: ${pal.bg}; border-color: ${pal.dark}"></div>
    <div class="mdoor mr" style="background-color: ${pal.bg}; border-color: ${pal.dark}"></div>
    <div class="mhead" style="background-color: ${pal.bg}; color: ${pal.ink}; border-color: ${pal.dark}">
      <div class="mhead-title-wrap">
        <span class="mhead-code">${esc(code)}</span>
        <h2 id="modal-project-title" class="stencil mhead-title">${esc(p.title)}</h2>
      </div>
      <button type="button" id="modal-close-btn" class="mclose" style="color: ${pal.ink}; border-color: ${pal.ink}" aria-label="Close project details">Close</button>
    </div>
    <div class="mbody">
      <div class="mleft">
        ${galleryHtml}
        ${linkCards.length ? `<div class="mlinks">${linkCards.join('')}</div>` : ''}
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
  `;
}

export function renderCertificationPlate(certs: Certification[]): string {
  const rows = certs.length
    ? certs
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
        .join('')
    : '<p class="engrave cert-empty">No certifications recorded yet.</p>';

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

export function renderEducationTags(education: EducationItem[]): string {
  const items = education.length > 0 ? education : [];
  if (items.length === 0) {
    return '';
  }
  return items
    .map((ed) => {
      const fromText = ed.startYear ? `From ${esc(ed.startYear)}` : esc(ed.period || '');
      const toText = ed.endYear ? `To ${esc(ed.endYear)}` : '';
      return `
        <div class="luggage-item">
          <div class="luggage-cord" aria-hidden="true"></div>
          <div class="luggage">
            <span class="luggage-hole" aria-hidden="true"></span>
            <p class="luggage-eyebrow">Education</p>
            <p class="stencil luggage-school">${esc(ed.school)}</p>
            <p class="luggage-degree">${esc(ed.degree)}</p>
            <div class="luggage-dates">
              <span>${fromText}</span>
              ${toText ? `<span>${toText}</span>` : ''}
            </div>
          </div>
        </div>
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

export function renderContactDl(identity: Identity): string {
  const rows: string[] = [];
  const socials = resolveIdentitySocials(identity);
  for (const s of socials) {
    const href = safeHref(s.url);
    if (!href) continue;
    const display = href.replace(/^https?:\/\//i, '').replace(/\/$/, '');
    rows.push(
      `<dt>${esc(s.label)}</dt><dd><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(display)}</a></dd>`,
    );
  }
  const email = String(identity.email || '').trim();
  if (email) {
    rows.push(`<dt>Email</dt><dd><a href="${esc(safeHref(`mailto:${email}`))}">${esc(email)}</a></dd>`);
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
