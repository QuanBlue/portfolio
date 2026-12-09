import type {
  Identity,
  PortfolioData,
  Project,
  ProjectMedia,
} from '../../data/portfolio';
import { getTranslations } from '../../i18n';
import type { Locale } from '../../i18n/types';
import { esc, parseVideoEmbed, safeUrl } from '../../lib/render';
import { resolveIdentitySocials } from '../../lib/socials';
import { getKnightActivityResolution } from '../../themes/core/data-adapter';

export interface ThemeCopy {
  locale: Locale;
  isVi: boolean;
  openToWork: string;
  projectsTitle: string;
  expTitle: string;
  eduTitle: string;
  certTitle: string;
  skillsTitle: string;
  activityTitle: string;
  contactTitle: string;
  contactSub: string;
  emptyProjects: string;
  emptyExp: string;
  emptyEdu: string;
  emptyCerts: string;
  emptySkills: string;
  sourceCode: string;
  demoVideo: string;
  verifyCred: string;
  present: string;
  cvButton: string;
  emailButton: string;
  contribLabel: string;
  activeDaysLabel: string;
  streakLabel: string;
  busiestLabel: string;
  activityUnavailable: string;
}

/**
 * Resolves localized theme section labels cleanly from the central i18n dictionary.
 */
export function getThemeCopy(locale: Locale = 'en'): ThemeCopy {
  const dict = getTranslations(locale);
  const isVi = locale === 'vi';
  return {
    locale,
    isVi,
    openToWork: isVi ? 'Sẵn sàng cho cơ hội mới' : 'Available for Opportunities',
    projectsTitle: dict.projects.heading,
    expTitle: dict.experience.heading,
    eduTitle: dict.education.heading,
    certTitle: dict.certifications.heading,
    skillsTitle: dict.skills.heading,
    activityTitle: dict.activity.heading,
    contactTitle: dict.contact.heading,
    contactSub: dict.contact.lead,
    emptyProjects: dict.projects.empty,
    emptyExp: dict.experience.empty,
    emptyEdu: dict.education.empty,
    emptyCerts: dict.certifications.empty,
    emptySkills: dict.skills.empty,
    sourceCode: isVi ? 'Mã nguồn' : 'Source code',
    demoVideo: isVi ? 'Video demo' : 'Video demo',
    verifyCred: isVi ? 'Xác thực ↗' : 'Verify ↗',
    present: dict.experience.present,
    cvButton: isVi ? 'Xem / Tải CV' : 'View / Export CV',
    emailButton: isVi ? 'Gửi Email' : 'Send Email',
    contribLabel: dict.activity.contributions,
    activeDaysLabel: dict.activity.activeDays,
    streakLabel: dict.activity.longestStreak,
    busiestLabel: dict.activity.busiestDay,
    activityUnavailable: dict.activity.unavailable,
  };
}

/**
 * Renders uncropped 2:1 project artwork preview with media counter & video indicator.
 */
export function renderUncroppedProjectMedia(
  p: Project,
  frameClass: string,
  videoBadgeClass: string,
): string {
  const mediaList = (p.media || []).filter((m) => safeUrl(m?.src) !== '#');
  const cover = mediaList[0];
  const videoInfo = parseVideoEmbed(p.videoUrl);
  if (!cover && !videoInfo) return '';

  const badges: string[] = [];
  if (videoInfo) {
    badges.push(
      `<span class="${videoBadgeClass}"><i class="fa-solid fa-play text-[9px]"></i> Video</span>`,
    );
  }
  if (mediaList.length > 0) {
    badges.push(
      `<span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-black/75 text-white border border-white/15 backdrop-blur-sm">${mediaList.length} media</span>`,
    );
  }

  return `<div class="${frameClass}">
    ${
      cover
        ? `<img src="${esc(safeUrl(cover.src))}" alt="${esc(cover.caption || p.title)}" loading="lazy" class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.015]" />`
        : `<div class="w-full h-full flex items-center justify-center text-xs font-mono opacity-75"><i class="fa-solid fa-circle-play mr-1.5"></i>${esc(p.title)}</div>`
    }
    ${badges.length ? `<div class="absolute bottom-2 right-2 flex items-center gap-1.5 pointer-events-none">${badges.join('')}</div>` : ''}
  </div>`;
}

/**
 * Renders clickable workplace / campus thumbnails wired to shared Lightbox delegation.
 */
export function renderThemePhotoStrip(
  photos: ProjectMedia[] | undefined,
  dataAttr: 'data-exp-photo' | 'data-edu-photo',
  itemIdx: number,
  altFallback: string,
  btnClass: string,
): string {
  const valid = (photos || []).filter((ph) => safeUrl(ph?.src) !== '#');
  if (!valid.length) return '';
  return `<div class="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-current/15">
    ${valid
      .slice(0, 6)
      .map(
        (ph, pi) => `<button type="button" ${dataAttr}="${itemIdx}:${pi}" class="${btnClass}" aria-label="${esc(ph.caption || altFallback)}">
          <img src="${esc(safeUrl(ph.src))}" alt="${esc(ph.caption || altFallback)}" loading="lazy" class="w-full h-full object-cover" />
        </button>`,
      )
      .join('')}
  </div>`;
}

/**
 * Renders social pills dynamically from `identity.socials` + optional Email CTA.
 */
export function renderSocialAnchorList(identity: Identity, linkClass: string): string {
  const socials = resolveIdentitySocials(identity);
  const parts = socials.map((s) => {
    const bindAttr = s.platform === 'github' || s.platform === 'linkedin' ? ` data-bind="${esc(s.platform)}"` : '';
    return `<a${bindAttr} href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer" class="${linkClass}" title="${esc(s.handle ? `${s.label} (${s.handle})` : s.label)}">
      <i class="${esc(s.icon)} text-xs"></i>
      <span>${esc(s.label)}</span>
    </a>`;
  });
  if (identity.email) {
    parts.push(
      `<a data-bind="email" data-bind-keep-text="true" href="mailto:${esc(identity.email)}" class="${linkClass}"><i class="fa-regular fa-envelope text-xs"></i><span>Email</span></a>`,
    );
  }
  return parts.join('');
}

/**
 * Extracts verified GitHub activity metrics and recent weeks cleanly for calendar rendering.
 */
export function resolveThemeActivityGrid(data: PortfolioData, locale: Locale, maxWeeks = 53) {
  const res = getKnightActivityResolution(data, locale);
  if (!res.available) {
    return { available: false as const, reason: res.reason };
  }
  const weeks = res.weeks.slice(-maxWeeks);
  const startOffset = res.weeks.length - weeks.length;
  const months = res.months
    .filter((m) => m.weekIndex >= startOffset)
    .map((m) => ({ ...m, localIndex: m.weekIndex - startOffset }));

  return {
    available: true as const,
    res,
    weeks,
    months,
  };
}
