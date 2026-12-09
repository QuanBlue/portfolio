import type {
  Certification,
  EducationItem,
  ExperienceItem,
  PortfolioData,
  Project,
  Skill,
} from '../../data/portfolio';
import { getCareerSettings, resolveAvatarUrl } from '../../data/portfolio';
import type { Locale } from '../../i18n/types';
import { esc, groupSkillsByCategory, initials, parseVideoEmbed, safeUrl } from '../../lib/render';
import {
  getThemeCopy,
  renderSocialAnchorList,
  renderThemePhotoStrip,
  renderUncroppedProjectMedia,
  resolveThemeActivityGrid,
} from './theme-shared';

/**
 * Renders the Cloud Telemetry Deck Hero panel using real PortfolioData counts (never fabricated).
 */
export function renderTelemetryHeroHtml(data: PortfolioData, locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  const i = data.identity;
  const career = getCareerSettings(data);
  const showCv = Boolean(career.openToWork && career.cvUrl);
  const avatarUrl = resolveAvatarUrl(data);
  const activeExp = (data.experience || []).find((e) => e.isCurrent) || data.experience?.[0];

  const kpis = [
    {
      label: copy.projectsTitle,
      value: String((data.projects || []).length),
      sub: `${(data.projects || []).filter((p) => p.status === 'ONLINE').length} online`,
      tone: 'text-[var(--tm-ok)]',
    },
    {
      label: copy.skillsTitle,
      value: String((data.skills || []).length),
      sub: `${(data.skills || []).filter((s) => s.status === 'ACTIVE').length} active`,
      tone: 'text-[var(--tm-accent)]',
    },
    {
      label: copy.expTitle,
      value: String((data.experience || []).length),
      sub: activeExp?.company || 'Ops',
      tone: 'text-[var(--tm-ink)]',
    },
    {
      label: copy.certTitle,
      value: String((data.certifications || []).length),
      sub: copy.isVi ? 'Đã xác thực' : 'Verified',
      tone: 'text-[var(--tm-warn)]',
    },
  ];

  const avatarMarkup = avatarUrl
    ? `<img src="${esc(safeUrl(avatarUrl))}" alt="${esc(i.name)}" class="w-full h-full object-cover rounded-xl" />`
    : `<div class="w-full h-full rounded-xl flex items-center justify-center font-mono text-3xl font-bold bg-[var(--tm-accent)]/15 text-[var(--tm-accent)]">${esc(initials(i.name))}</div>`;

  return `<div class="space-y-5">
    <div class="tm-widget px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
      <div class="flex items-center gap-2.5">
        <span class="size-2 rounded-full bg-[var(--tm-ok)] animate-pulse"></span>
        <span class="text-[var(--tm-ink)] font-semibold">cluster/${esc(i.node || 'HCM-VNM-01')}</span>
        <span class="text-[var(--tm-muted)]">· ${esc(i.ip || '192.168.1.104')}</span>
      </div>
      <div class="flex items-center gap-3 text-[var(--tm-muted)]">
        <span>${esc(i.location || 'Ho Chi Minh, VN')}</span>
        ${
          career.openToWork
            ? `<span data-career-badge class="px-2 py-0.5 rounded-full bg-[var(--tm-ok)]/15 text-[var(--tm-ok)] font-semibold">${esc(copy.openToWork)}</span>`
            : ''
        }
      </div>
    </div>

    <div class="tm-widget p-6 sm:p-8 flex flex-col md:flex-row items-start gap-6">
      <div class="w-24 h-28 sm:w-28 sm:h-32 shrink-0 rounded-xl border border-[var(--tm-border)] bg-[var(--tm-bg)] p-1 overflow-hidden">
        ${avatarMarkup}
      </div>
      <div class="flex-1 min-w-0 space-y-4">
        <div>
          <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--tm-ink)]" data-bind="name">${esc(i.name)}</h1>
          <p class="font-mono text-sm sm:text-base text-[var(--tm-accent)] mt-1">
            <span data-bind="role">${esc(i.role)}</span>${activeExp?.company ? ` <span class="text-[var(--tm-muted)]">@ ${esc(activeExp.company)}</span>` : ''}
          </p>
        </div>
        <p class="text-sm sm:text-base text-[var(--tm-muted)] leading-relaxed max-w-2xl" data-bind="bio">${esc(i.bio)}</p>
        <div class="flex flex-wrap items-center gap-2 pt-1">
          ${renderSocialAnchorList(i, 'tm-pill-btn')}
          <button
            type="button"
            data-open-cv="web"
            data-cv-gate
            class="tm-cta-btn ${showCv ? '' : 'hidden'}"
          >
            <i class="fa-regular fa-file-pdf text-xs"></i>
            <span>${esc(copy.cvButton)}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      ${kpis
        .map(
          (k) => `<div class="tm-widget p-4">
            <div class="font-mono text-[11px] uppercase tracking-wider text-[var(--tm-muted)]">${esc(k.label)}</div>
            <div class="text-2xl sm:text-3xl font-bold mt-1 ${k.tone}">${esc(k.value)}</div>
            <div class="font-mono text-[11px] text-[var(--tm-muted)] mt-1 truncate">${esc(k.sub)}</div>
          </div>`,
        )
        .join('')}
    </div>
  </div>`;
}

export function renderTelemetryProjectsHtml(projects: Project[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  if (!projects.length) {
    return `<p class="font-mono text-xs text-[var(--tm-muted)] py-6">${esc(copy.emptyProjects)}</p>`;
  }
  return projects
    .map((p) => {
      const online = p.status === 'ONLINE';
      const videoInfo = parseVideoEmbed(p.videoUrl);
      const mediaMarkup = renderUncroppedProjectMedia(
        p,
        'relative aspect-[2/1] overflow-hidden rounded-xl border border-[var(--tm-border)] bg-[var(--tm-bg)] mb-4',
        'px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-indigo-500 text-white inline-flex items-center gap-1',
      );
      return `<article class="project-card-trigger tm-widget p-5 flex flex-col justify-between gap-4 cursor-pointer group hover:border-[var(--tm-accent)] transition" data-project-id="${esc(p.id)}">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="font-mono text-[11px] uppercase tracking-wider text-[var(--tm-muted)]">SERVICE // ${esc(p.id)}</span>
            <span class="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold ${online ? 'bg-[var(--tm-ok)]/15 text-[var(--tm-ok)]' : 'bg-[var(--tm-warn)]/15 text-[var(--tm-warn)]'}">● ${esc(p.status)}</span>
          </div>
          ${mediaMarkup}
          <h3 class="text-lg font-bold text-[var(--tm-ink)] group-hover:text-[var(--tm-accent)] transition">${esc(p.title)}</h3>
          <p class="text-sm text-[var(--tm-muted)] mt-1.5 leading-relaxed">${esc(p.shortDesc)}</p>
        </div>
        <div class="pt-3 border-t border-[var(--tm-border)] space-y-3">
          <div class="flex flex-wrap gap-1.5 font-mono text-[11px]">
            ${p.tags.map((t) => `<span class="px-2 py-0.5 rounded-md bg-[var(--tm-bg)] border border-[var(--tm-border)] text-[var(--tm-muted)]">${esc(t)}</span>`).join('')}
          </div>
          <div class="flex flex-wrap items-center gap-4 font-mono text-xs">
            <a href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="inline-flex items-center gap-1.5 text-[var(--tm-ink)] hover:text-[var(--tm-accent)] hover:underline">
              <i class="fa-brands fa-github"></i><span>${esc(copy.sourceCode)}</span>
            </a>
            ${
              videoInfo
                ? `<button type="button" data-project-video="${esc(p.id)}" class="inline-flex items-center gap-1.5 text-[var(--tm-accent)] hover:underline cursor-pointer"><i class="fa-solid fa-play"></i><span>${esc(copy.demoVideo)}</span></button>`
                : ''
            }
          </div>
        </div>
      </article>`;
    })
    .join('');
}

export function renderTelemetryExperienceHtml(items: ExperienceItem[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  if (!items.length) {
    return `<p class="font-mono text-xs text-[var(--tm-muted)]">${esc(copy.emptyExp)}</p>`;
  }
  return items
    .map((exp, idx) => {
      const logo =
        exp.companyLogo && safeUrl(exp.companyLogo) !== '#'
          ? `<img src="${esc(safeUrl(exp.companyLogo))}" alt="${esc(exp.company)}" class="w-9 h-9 rounded-lg object-contain border border-[var(--tm-border)] bg-white p-1 shrink-0" />`
          : '';
      return `<article class="tm-widget p-5 sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div class="flex items-center gap-3 min-w-0">
            ${logo}
            <div>
              <h3 class="text-base sm:text-lg font-bold text-[var(--tm-ink)]">${esc(exp.role)}</h3>
              <p class="font-mono text-xs text-[var(--tm-accent)]">${esc(exp.company)}</p>
            </div>
          </div>
          <span class="font-mono text-xs px-2.5 py-1 rounded-lg bg-[var(--tm-bg)] border border-[var(--tm-border)] ${exp.isCurrent ? 'text-[var(--tm-ok)]' : 'text-[var(--tm-muted)]'} shrink-0">${esc(exp.period)}</span>
        </div>
        <ul class="space-y-1.5 text-sm text-[var(--tm-muted)] leading-relaxed">
          ${(exp.bullets || []).map((b) => `<li class="flex gap-2"><span class="text-[var(--tm-accent)]">›</span><span>${esc(b)}</span></li>`).join('')}
        </ul>
        ${
          exp.tags?.length
            ? `<div class="flex flex-wrap gap-1.5 mt-4 font-mono text-[11px]">${exp.tags.map((t) => `<span class="px-2 py-0.5 rounded-md bg-[var(--tm-bg)] border border-[var(--tm-border)] text-[var(--tm-muted)]">${esc(t)}</span>`).join('')}</div>`
            : ''
        }
        ${renderThemePhotoStrip(
          exp.workplacePhotos,
          'data-exp-photo',
          idx,
          exp.company,
          'aspect-video rounded-lg overflow-hidden border border-[var(--tm-border)] bg-[var(--tm-bg)] hover:border-[var(--tm-accent)] transition cursor-zoom-in',
        )}
      </article>`;
    })
    .join('');
}

export function renderTelemetryEducationHtml(items: EducationItem[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  if (!items.length) {
    return `<p class="font-mono text-xs text-[var(--tm-muted)]">${esc(copy.emptyEdu)}</p>`;
  }
  return items
    .map((edu, idx) => {
      const logo =
        edu.schoolLogo && safeUrl(edu.schoolLogo) !== '#'
          ? `<img src="${esc(safeUrl(edu.schoolLogo))}" alt="${esc(edu.school)}" class="w-10 h-10 rounded-lg object-contain border border-[var(--tm-border)] bg-white p-1 shrink-0" />`
          : '';
      return `<article class="tm-widget p-5 sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-3 mb-2.5">
          <div class="flex items-center gap-3 min-w-0">
            ${logo}
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                ${edu.badge ? `<span class="px-2 py-0.5 rounded-md font-mono text-[10px] bg-[var(--tm-accent)]/15 text-[var(--tm-accent)] font-semibold">${esc(edu.badge)}</span>` : ''}
                <h3 class="text-base font-bold text-[var(--tm-ink)]">${esc(edu.degree)}</h3>
              </div>
              <p class="font-mono text-xs text-[var(--tm-muted)] mt-0.5">${esc(edu.school)}</p>
            </div>
          </div>
          <span class="font-mono text-xs text-[var(--tm-muted)] shrink-0">${esc(edu.period)}</span>
        </div>
        ${edu.description ? `<p class="text-sm text-[var(--tm-muted)] leading-relaxed whitespace-pre-line">${esc(edu.description)}</p>` : ''}
        ${renderThemePhotoStrip(
          edu.schoolPhotos,
          'data-edu-photo',
          idx,
          edu.school,
          'aspect-video rounded-lg overflow-hidden border border-[var(--tm-border)] bg-[var(--tm-bg)] hover:border-[var(--tm-accent)] transition cursor-zoom-in',
        )}
      </article>`;
    })
    .join('');
}

export function renderTelemetryCertsHtml(certs: Certification[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  if (!certs.length) {
    return `<p class="font-mono text-xs text-[var(--tm-muted)] col-span-full">${esc(copy.emptyCerts)}</p>`;
  }
  return certs
    .map(
      (c) => `<div class="tm-widget p-4 flex items-start gap-3">
        <span class="w-9 h-9 rounded-lg flex items-center justify-center font-mono text-xs font-bold bg-[var(--tm-ok)]/15 text-[var(--tm-ok)] shrink-0">${esc(c.badge || '★')}</span>
        <div class="min-w-0 flex-1">
          <h3 class="text-sm font-bold text-[var(--tm-ink)]">${esc(c.name)}</h3>
          <p class="font-mono text-xs text-[var(--tm-muted)] mt-0.5">${esc(c.issuer)}${c.issueDate ? ` · ${esc(c.issueDate)}${c.expiryDate ? ` → ${esc(c.expiryDate)}` : ''}` : ''}</p>
          ${c.credentialId ? `<p class="font-mono text-[11px] text-[var(--tm-muted)] mt-1">ID: ${esc(c.credentialId)}</p>` : ''}
          ${
            c.credentialUrl
              ? `<a href="${esc(safeUrl(c.credentialUrl))}" target="_blank" rel="noopener noreferrer" class="inline-block mt-1.5 font-mono text-xs text-[var(--tm-accent)] hover:underline">${esc(copy.verifyCred)}</a>`
              : ''
          }
        </div>
      </div>`,
    )
    .join('');
}

export function renderTelemetrySkillsHtml(skills: Skill[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  const groups = groupSkillsByCategory(skills, locale);
  if (!groups.length) {
    return `<p class="font-mono text-xs text-[var(--tm-muted)] col-span-full">${esc(copy.emptySkills)}</p>`;
  }
  return groups
    .map(
      (g) => `<div class="tm-widget p-5">
        <div class="flex items-center justify-between border-b border-[var(--tm-border)] pb-2.5 mb-3 font-mono text-xs">
          <span class="font-bold text-[var(--tm-ink)]">${esc(g.category)}</span>
          <span class="text-[var(--tm-muted)]">${g.items.length}</span>
        </div>
        <div class="flex flex-wrap gap-2">
          ${g.items
            .map(
              (s) => `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--tm-border)] bg-[var(--tm-bg)] font-mono text-xs text-[var(--tm-ink)]">
                <span class="size-1.5 rounded-full ${s.status === 'ACTIVE' ? 'bg-[var(--tm-ok)]' : 'bg-[var(--tm-warn)]'}"></span>
                <span>${esc(s.name)}</span>
              </span>`,
            )
            .join('')}
        </div>
      </div>`,
    )
    .join('');
}

export function renderTelemetryActivityHtml(data: PortfolioData, locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  const act = resolveThemeActivityGrid(data, locale, 53);
  if (!act.available) {
    return `<div class="tm-widget p-6 font-mono text-xs text-[var(--tm-muted)]">${esc(copy.activityUnavailable)}</div>`;
  }
  const { res, weeks } = act;
  return `<div class="tm-widget p-5 sm:p-6 space-y-4">
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs border-b border-[var(--tm-border)] pb-4">
      <div><div class="text-lg font-bold text-[var(--tm-ink)]">${res.summary.totalContributions.toLocaleString(locale === 'vi' ? 'vi-VN' : 'en-US')}</div><div class="text-[var(--tm-muted)] text-[11px]">${esc(copy.contribLabel)}</div></div>
      <div><div class="text-lg font-bold text-[var(--tm-ink)]">${res.summary.activeDays}</div><div class="text-[var(--tm-muted)] text-[11px]">${esc(copy.activeDaysLabel)}</div></div>
      <div><div class="text-lg font-bold text-[var(--tm-accent)]">${res.summary.longestStreak}d</div><div class="text-[var(--tm-muted)] text-[11px]">${esc(copy.streakLabel)}</div></div>
      <div><div class="text-lg font-bold text-[var(--tm-ok)]">${res.summary.busiestDay ? res.summary.busiestDay.count : 0}</div><div class="text-[var(--tm-muted)] text-[11px]">${esc(copy.busiestLabel)}</div></div>
    </div>
    <div class="overflow-x-auto pb-1">
      <div class="inline-grid grid-flow-col gap-[3px]" style="grid-template-rows: repeat(7, 10px);">
        ${weeks
          .map((w) =>
            w.days
              .map((d) =>
                d
                  ? `<span class="w-[10px] h-[10px] rounded-[2px] tm-hm-${d.level ?? 0}" title="${esc(d.date)}: ${d.contributionCount}"></span>`
                  : `<span class="w-[10px] h-[10px] opacity-0"></span>`,
              )
              .join(''),
          )
          .join('')}
      </div>
    </div>
  </div>`;
}
