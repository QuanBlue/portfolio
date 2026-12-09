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
 * Renders the Blueprint Hero CAD title block using live PortfolioData.
 */
export function renderBlueprintHeroHtml(data: PortfolioData, locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  const i = data.identity;
  const career = getCareerSettings(data);
  const showCv = Boolean(career.openToWork && career.cvUrl);
  const avatarUrl = resolveAvatarUrl(data);
  const activeExp = (data.experience || []).find((e) => e.isCurrent) || data.experience?.[0];

  const stats = [
    { label: copy.isVi ? 'DỰ ÁN' : 'SYSTEMS', value: String((data.projects || []).length).padStart(2, '0') },
    { label: copy.isVi ? 'KỸ NĂNG' : 'MODULES', value: String((data.skills || []).length).padStart(2, '0') },
    { label: copy.isVi ? 'CHỨNG CHỈ' : 'CERTS', value: String((data.certifications || []).length).padStart(2, '0') },
  ];

  const avatarMarkup = avatarUrl
    ? `<img src="${esc(safeUrl(avatarUrl))}" alt="${esc(i.name)}" class="w-full h-full object-cover" />`
    : `<div class="w-full h-full flex items-center justify-center font-mono text-4xl font-bold text-[var(--bp-accent)]">${esc(initials(i.name))}</div>`;

  return `<div class="bp-frame p-6 sm:p-8">
    <div class="bp-title-strip flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[var(--bp-rule)] font-mono text-[11px] tracking-widest uppercase">
      <span class="text-[var(--bp-accent)]">DWG NO: NTQ-INFRA-${esc(i.node || '01')}</span>
      <div class="flex flex-wrap items-center gap-4 text-[var(--bp-muted)]">
        <span>LOC: ${esc(i.location || 'Ho Chi Minh, VN')}</span>
        ${
          career.openToWork
            ? `<span data-career-badge class="inline-flex items-center gap-1.5 text-[var(--bp-ok)] font-semibold"><span class="size-2 rounded-full bg-[var(--bp-ok)] animate-pulse"></span>${esc(copy.openToWork)}</span>`
            : ''
        }
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div class="lg:col-span-8 space-y-5">
        <div class="space-y-2">
          <p class="font-mono text-xs uppercase tracking-[0.2em] text-[var(--bp-accent)]">
            00 // ${copy.isVi ? 'HỒ SƠ KỸ SƯ HẠ TẦNG' : 'INFRASTRUCTURE SPECIFICATION'}
          </p>
          <h1 class="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--bp-ink)] leading-[1.08]" data-bind="name">${esc(i.name)}</h1>
          <p class="font-mono text-base sm:text-lg text-[var(--bp-accent)]">
            <span data-bind="role">${esc(i.role)}</span>${activeExp?.company ? ` <span class="text-[var(--bp-muted)]">@ ${esc(activeExp.company)}</span>` : ''}
          </p>
        </div>

        <p class="text-sm sm:text-base leading-relaxed text-[var(--bp-muted)] max-w-2xl" data-bind="bio">${esc(i.bio)}</p>

        <div class="flex flex-wrap items-center gap-2.5 pt-1">
          ${renderSocialAnchorList(i, 'bp-btn-ghost')}
          <button
            type="button"
            data-open-cv="web"
            data-cv-gate
            class="bp-btn-primary ${showCv ? '' : 'hidden'}"
          >
            <i class="fa-regular fa-file-lines text-xs"></i>
            <span>${esc(copy.cvButton)}</span>
          </button>
        </div>
      </div>

      <div class="lg:col-span-4 space-y-4">
        <div class="bp-crosshair relative aspect-[4/5] max-w-[260px] mx-auto border border-[var(--bp-rule-strong)] bg-[var(--bp-surface)] overflow-hidden p-1.5">
          <div class="w-full h-full overflow-hidden bg-[var(--bp-bg)]">${avatarMarkup}</div>
          <span class="absolute bottom-2 left-2 px-2 py-0.5 bg-[var(--bp-bg)]/90 border border-[var(--bp-rule)] font-mono text-[10px] text-[var(--bp-accent)]">FIG 01 · ${esc(i.ip || '192.168.1.104')}</span>
        </div>
        <div class="grid grid-cols-3 border border-[var(--bp-rule)] bg-[var(--bp-surface)] divide-x divide-[var(--bp-rule)] font-mono text-center">
          ${stats
            .map(
              (st) => `<div class="py-2.5 px-2">
                <div class="text-base font-bold text-[var(--bp-ink)]">${esc(st.value)}</div>
                <div class="text-[10px] tracking-wider text-[var(--bp-muted)]">${esc(st.label)}</div>
              </div>`,
            )
            .join('')}
        </div>
      </div>
    </div>
  </div>`;
}

export function renderBlueprintProjectsHtml(projects: Project[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  if (!projects.length) {
    return `<p class="font-mono text-xs text-[var(--bp-muted)] py-6">${esc(copy.emptyProjects)}</p>`;
  }
  return projects
    .map((p, idx) => {
      const sheetNo = String(idx + 1).padStart(2, '0');
      const online = p.status === 'ONLINE';
      const videoInfo = parseVideoEmbed(p.videoUrl);
      const mediaMarkup = renderUncroppedProjectMedia(
        p,
        'relative aspect-[2/1] overflow-hidden border border-[var(--bp-rule)] bg-[var(--bp-bg)] mb-4',
        'px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-sky-500 text-slate-950 inline-flex items-center gap-1',
      );
      return `<article class="project-card-trigger bp-frame p-5 flex flex-col justify-between gap-4 cursor-pointer group hover:border-[var(--bp-accent)] transition" data-project-id="${esc(p.id)}">
        <div>
          <div class="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[var(--bp-rule)] font-mono text-[11px]">
            <span class="text-[var(--bp-accent)]">SHEET ${sheetNo}</span>
            <span class="${online ? 'text-[var(--bp-ok)]' : 'text-[var(--bp-warn)]'}">● ${esc(p.status)}</span>
          </div>
          ${mediaMarkup}
          <h3 class="text-lg font-bold text-[var(--bp-ink)] group-hover:text-[var(--bp-accent)] transition">${esc(p.title)}</h3>
          <p class="text-sm text-[var(--bp-muted)] mt-1.5 leading-relaxed">${esc(p.shortDesc)}</p>
        </div>
        <div class="pt-3 border-t border-[var(--bp-rule)] space-y-3">
          <div class="flex flex-wrap gap-1.5 font-mono text-[11px]">
            ${p.tags.map((t) => `<span class="px-2 py-0.5 border border-[var(--bp-rule)] text-[var(--bp-muted)]">${esc(t)}</span>`).join('')}
          </div>
          <div class="flex flex-wrap items-center gap-4 font-mono text-xs">
            <a href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="inline-flex items-center gap-1.5 text-[var(--bp-ink)] hover:text-[var(--bp-accent)] hover:underline">
              <i class="fa-brands fa-github"></i><span>${esc(copy.sourceCode)}</span>
            </a>
            ${
              videoInfo
                ? `<button type="button" data-project-video="${esc(p.id)}" class="inline-flex items-center gap-1.5 text-[var(--bp-accent)] hover:underline cursor-pointer"><i class="fa-solid fa-circle-play"></i><span>${esc(copy.demoVideo)}</span></button>`
                : ''
            }
          </div>
        </div>
      </article>`;
    })
    .join('');
}

export function renderBlueprintExperienceHtml(items: ExperienceItem[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  if (!items.length) {
    return `<p class="font-mono text-xs text-[var(--bp-muted)]">${esc(copy.emptyExp)}</p>`;
  }
  return items
    .map((exp, idx) => {
      const logo =
        exp.companyLogo && safeUrl(exp.companyLogo) !== '#'
          ? `<img src="${esc(safeUrl(exp.companyLogo))}" alt="${esc(exp.company)}" class="w-9 h-9 object-contain border border-[var(--bp-rule)] bg-white p-1 shrink-0" />`
          : '';
      return `<article class="bp-frame p-5 sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-3 pb-3 mb-3 border-b border-[var(--bp-rule)]">
          <div class="flex items-center gap-3 min-w-0">
            ${logo}
            <div class="min-w-0">
              <h3 class="text-base sm:text-lg font-bold text-[var(--bp-ink)]">${esc(exp.role)}</h3>
              <p class="font-mono text-xs text-[var(--bp-accent)]">${esc(exp.company)}</p>
            </div>
          </div>
          <span class="font-mono text-xs px-2.5 py-1 border border-[var(--bp-rule)] ${exp.isCurrent ? 'text-[var(--bp-ok)] border-[var(--bp-ok)]/40' : 'text-[var(--bp-muted)]'} shrink-0">${esc(exp.period)}</span>
        </div>
        <ul class="space-y-1.5 text-sm text-[var(--bp-muted)] leading-relaxed">
          ${(exp.bullets || []).map((b) => `<li>▸ ${esc(b)}</li>`).join('')}
        </ul>
        ${
          exp.tags?.length
            ? `<div class="flex flex-wrap gap-1.5 mt-4 font-mono text-[11px]">${exp.tags.map((t) => `<span class="px-2 py-0.5 border border-[var(--bp-rule)] text-[var(--bp-muted)]">${esc(t)}</span>`).join('')}</div>`
            : ''
        }
        ${renderThemePhotoStrip(
          exp.workplacePhotos,
          'data-exp-photo',
          idx,
          exp.company,
          'aspect-video overflow-hidden border border-[var(--bp-rule)] bg-[var(--bp-bg)] hover:border-[var(--bp-accent)] transition cursor-zoom-in',
        )}
      </article>`;
    })
    .join('');
}

export function renderBlueprintEducationHtml(items: EducationItem[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  if (!items.length) {
    return `<p class="font-mono text-xs text-[var(--bp-muted)]">${esc(copy.emptyEdu)}</p>`;
  }
  return items
    .map((edu, idx) => {
      const logo =
        edu.schoolLogo && safeUrl(edu.schoolLogo) !== '#'
          ? `<img src="${esc(safeUrl(edu.schoolLogo))}" alt="${esc(edu.school)}" class="w-10 h-10 object-contain border border-[var(--bp-rule)] bg-white p-1 shrink-0" />`
          : '';
      return `<article class="bp-frame p-5 sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-3 pb-3 mb-3 border-b border-[var(--bp-rule)]">
          <div class="flex items-center gap-3 min-w-0">
            ${logo}
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                ${edu.badge ? `<span class="px-2 py-0.5 font-mono text-[10px] border border-[var(--bp-accent)]/50 text-[var(--bp-accent)]">${esc(edu.badge)}</span>` : ''}
                <h3 class="text-base font-bold text-[var(--bp-ink)]">${esc(edu.degree)}</h3>
              </div>
              <p class="font-mono text-xs text-[var(--bp-muted)] mt-0.5">${esc(edu.school)}</p>
            </div>
          </div>
          <span class="font-mono text-xs text-[var(--bp-muted)] shrink-0">${esc(edu.period)}</span>
        </div>
        ${edu.description ? `<p class="text-sm text-[var(--bp-muted)] leading-relaxed whitespace-pre-line">${esc(edu.description)}</p>` : ''}
        ${renderThemePhotoStrip(
          edu.schoolPhotos,
          'data-edu-photo',
          idx,
          edu.school,
          'aspect-video overflow-hidden border border-[var(--bp-rule)] bg-[var(--bp-bg)] hover:border-[var(--bp-accent)] transition cursor-zoom-in',
        )}
      </article>`;
    })
    .join('');
}

export function renderBlueprintCertsHtml(certs: Certification[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  if (!certs.length) {
    return `<p class="font-mono text-xs text-[var(--bp-muted)] col-span-full">${esc(copy.emptyCerts)}</p>`;
  }
  return certs
    .map(
      (c) => `<div class="bp-frame p-4 flex items-start gap-3">
        <span class="px-2 py-1 font-mono text-[10px] font-bold border border-[var(--bp-accent)]/50 text-[var(--bp-accent)] shrink-0">${esc(c.badge || 'CERT')}</span>
        <div class="min-w-0 flex-1">
          <h3 class="text-sm font-bold text-[var(--bp-ink)]">${esc(c.name)}</h3>
          <p class="font-mono text-xs text-[var(--bp-muted)] mt-0.5">${esc(c.issuer)}${c.issueDate ? ` · ${esc(c.issueDate)}${c.expiryDate ? ` → ${esc(c.expiryDate)}` : ''}` : ''}</p>
          ${c.credentialId ? `<p class="font-mono text-[11px] text-[var(--bp-muted)] mt-1">ID: ${esc(c.credentialId)}</p>` : ''}
          ${
            c.credentialUrl
              ? `<a href="${esc(safeUrl(c.credentialUrl))}" target="_blank" rel="noopener noreferrer" class="inline-block mt-1.5 font-mono text-xs text-[var(--bp-accent)] hover:underline">${esc(copy.verifyCred)}</a>`
              : ''
          }
        </div>
      </div>`,
    )
    .join('');
}

export function renderBlueprintSkillsHtml(skills: Skill[], locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  const groups = groupSkillsByCategory(skills, locale);
  if (!groups.length) {
    return `<p class="font-mono text-xs text-[var(--bp-muted)] col-span-full">${esc(copy.emptySkills)}</p>`;
  }
  return groups
    .map(
      (g, i) => `<div class="bp-frame p-5">
        <div class="flex items-center justify-between border-b border-[var(--bp-rule)] pb-2 mb-3 font-mono text-xs">
          <span class="font-bold text-[var(--bp-ink)] uppercase tracking-wider">${esc(g.category)}</span>
          <span class="text-[var(--bp-accent)]">SUB-${String(i + 1).padStart(2, '0')}</span>
        </div>
        <div class="flex flex-wrap gap-2">
          ${g.items
            .map(
              (s) => `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--bp-rule)] bg-[var(--bp-bg)] font-mono text-xs text-[var(--bp-ink)]">
                <span class="size-1.5 rounded-full ${s.status === 'ACTIVE' ? 'bg-[var(--bp-ok)]' : 'bg-[var(--bp-warn)]'}"></span>
                <span>${esc(s.name)}</span>
              </span>`,
            )
            .join('')}
        </div>
      </div>`,
    )
    .join('');
}

export function renderBlueprintActivityHtml(data: PortfolioData, locale: Locale = 'en'): string {
  const copy = getThemeCopy(locale);
  const act = resolveThemeActivityGrid(data, locale, 53);
  if (!act.available) {
    return `<div class="bp-frame p-6 font-mono text-xs text-[var(--bp-muted)]">${esc(copy.activityUnavailable)}</div>`;
  }
  const { res, weeks } = act;
  return `<div class="bp-frame p-5 sm:p-6 space-y-4">
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs border-b border-[var(--bp-rule)] pb-4">
      <div><div class="text-lg font-bold text-[var(--bp-ink)]">${res.summary.totalContributions.toLocaleString(locale === 'vi' ? 'vi-VN' : 'en-US')}</div><div class="text-[var(--bp-muted)] uppercase text-[10px]">${esc(copy.contribLabel)}</div></div>
      <div><div class="text-lg font-bold text-[var(--bp-ink)]">${res.summary.activeDays}</div><div class="text-[var(--bp-muted)] uppercase text-[10px]">${esc(copy.activeDaysLabel)}</div></div>
      <div><div class="text-lg font-bold text-[var(--bp-accent)]">${res.summary.longestStreak}d</div><div class="text-[var(--bp-muted)] uppercase text-[10px]">${esc(copy.streakLabel)}</div></div>
      <div><div class="text-lg font-bold text-[var(--bp-ok)]">${res.summary.busiestDay ? res.summary.busiestDay.count : 0}</div><div class="text-[var(--bp-muted)] uppercase text-[10px]">${esc(copy.busiestLabel)}</div></div>
    </div>
    <div class="overflow-x-auto pb-1">
      <div class="inline-grid grid-flow-col gap-[3px]" style="grid-template-rows: repeat(7, 10px);">
        ${weeks
          .map((w) =>
            w.days
              .map((d) =>
                d
                  ? `<span class="w-[10px] h-[10px] rounded-[2px] bp-hm-${d.level ?? 0}" title="${esc(d.date)}: ${d.contributionCount}"></span>`
                  : `<span class="w-[10px] h-[10px] opacity-0"></span>`,
              )
              .join(''),
          )
          .join('')}
      </div>
    </div>
  </div>`;
}
