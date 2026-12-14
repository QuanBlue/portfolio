<h1 align="center">
  <br />
  <img src="./public/logo.svg" alt="thanhquan.dev container yard emblem" width="92" />
  <br />
  <b>thanhquan.dev — Container Yard Portfolio &amp; Blog</b>
</h1>

<p align="center">
  Personal DevOps Engineering Portfolio &amp; Hybrid Technical Blog of <b>Nguyễn Thanh Quân (QuanBlue)</b> — DevOps Engineer at <b>Viettel</b>.
  <br />
  Designed around an industrial maritime <b>Container Yard</b> visual system, built with <b>Astro 7</b>, backed by <b>Supabase</b>, and deployed on <b>GitHub Pages</b>.
</p>

<p align="center">
  <a href="https://github.com/QuanBlue/portfolio/actions/workflows/deploy.yml"><img src="https://img.shields.io/github/actions/workflow/status/QuanBlue/portfolio/deploy.yml?branch=master&color=2F6B5E&label=deploy" alt="Deploy status" /></a>
  <a href="https://github.com/QuanBlue/portfolio/commits/master"><img src="https://img.shields.io/github/last-commit/QuanBlue/portfolio?color=24527A" alt="Last commit" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/QuanBlue/portfolio.svg?color=C99700" alt="License" /></a>
</p>

<p align="center">
  <b>
    <a href="https://thanhquan.dev">Live Site</a> •
    <a href="https://thanhquan.dev/blog/">Engineering Blog</a> •
    <a href="./docs/brand/brand_identity_kit.html">Brand Identity Kit</a> •
    <a href="https://thanhquan.dev/rss.xml">RSS Feed</a> •
    <a href="./docs/custom_domain_setup.md">Custom Domain Guide</a>
  </b>
</p>

<p align="center">
  <img src="./public/og-image.png" alt="thanhquan.dev v3 Container Yard Portfolio preview" width="780" />
</p>

---

## Overview

A clean, focused rebuild around a unified **v3 Container Yard** aesthetic (light industrial palette, no legacy theme switcher):

- **Home (`/`)**: Interactive gantry crane stacking featured projects + hoisted Blog container over a scrolling cargo conveyor belt, Crew ID Card + Cargo Manifest skills, animated Sea Voyage career timeline (`past` / `current` / `planned` ports), corrugated project containers opening into a 3D swinging-door Project Detail Modal, Certifications plate, Education luggage tags, and a Split-Flap Departure Board for latest articles.
- **Hybrid Engineering Blog (`/blog/`, `/blog/[slug]/`, `/blog/view`, `/rss.xml`)**: Merges static Markdown notes in [`src/content/blog/`](./src/content/blog/) with live/CMS posts from Supabase (or IndexedDB in Local Draft mode), painted by engineering topic with voyage scroll-progress indicator, Bill of Lading metadata card, Hold sections, Cargo Manifest code blocks, and Warning Placard callouts.
- **Incident 404 (`/404.html`)**: Snapped crane cable animation spilling container cargo across the apron with one-click replay.
- **Control Station (`/admin/`)**: Split corrugated-door login gate supporting GitHub OAuth, Google OAuth, Email/Password, Magic Link, and 6-digit TOTP MFA verification (`aal2`), unlocking a 6-tab management studio (*Overview*, *Profile & Stack*, *Experience*, *Education & Certs*, *Projects*, and *Blog* live Markdown editor).

---

## Routes & Architecture

| Route | Purpose | Indexability |
| :--- | :--- | :--- |
| `/` | Portfolio home + 3D corrugated-door project detail modal | Indexed (`index, follow`) |
| `/blog/` | Yard List & Grid article index with topic filters | Indexed (`index, follow`) |
| `/blog/[slug]/` | Pre-rendered static blog post with live CMS override support | Indexed (`index, follow`) |
| `/blog/view` | Client-rendered reader for newly published CMS posts | Excluded (`noindex`) |
| `/404.html` | Snapped crane cable 404 incident page | Excluded (`noindex`) |
| `/admin/` | Owner-only Control Station CMS & image uploader | Excluded (`noindex`) |
| `/rss.xml` | Build-time RSS 2.0 feed of published articles | Feed (`application/rss+xml`) |
| `/sitemap-index.xml` | Auto-generated sitemap containing public routes only | Sitemap XML |

---

## Visual System & Typography

| Role | Token / Value |
| :--- | :--- |
| Yard Canvas / Surface | `#E8ECEE` / `#F3F5F6` |
| Steel Ink / Dark Steel | `#1B232B` / `#141A20` |
| Container Accents | Navy `#24527A` · Rust `#A6402B` · Teal `#2F6B5E` · Gold `#C99700` · Purple `#6E4B7E` |
| Display Fonts | **Big Shoulders Stencil** (`public/fonts/big-shoulders-stencil-*.woff2`) |
| Body & Code Fonts | **Archivo** (`public/fonts/archivo-*.woff2`) · **JetBrains Mono** (`public/fonts/jetbrains-mono-*.woff2`) |

All fonts are self-hosted in [`public/fonts/`](./public/fonts/) alongside [`OFL.txt`](./public/fonts/OFL.txt) with zero external font CDN calls.

---

## SEO & Security Hardening

### SEO Architecture
- Self-hosted `.woff2` font preloading, unique titles/descriptions, explicit `<html lang="en">`, and canonical URLs anchored to `https://thanhquan.dev`.
- Validated JSON-LD structured data (`Person`, `WebSite`, `Blog`, `BlogPosting`), OpenGraph + Twitter Card (`public/og-image.png`), [`public/robots.txt`](./public/robots.txt), [`public/manifest.webmanifest`](./public/manifest.webmanifest), and `/rss.xml`.
- Automated `@astrojs/sitemap` filter excludes `/admin`, `/404`, and `/blog/view`.

### Security Hardening (Audited with Cloudflare `security-audit-skill`)
The codebase and database schema were audited using an offline multi-pass review via Cloudflare's `security-audit-skill` (unit review, second-check verification, and cross-unit analysis), leading to the following controls:
- **Server-Verified RLS (`supabase/schema.sql`)**: `public.is_portfolio_owner()` runs as `SECURITY DEFINER SET search_path = ''`, checking verified `auth.users.email_confirmed_at` or server-verified `auth.identities` (`provider = 'github'`, never mutable `user_metadata`), and enforces JWT `aal = 'aal2'` whenever verified MFA factors exist in `auth.mfa_factors`.
- **Public vs. Private Draft Separation**: Published data lives in `portfolio_content` (`id = 'main'`, draft posts and admin logs stripped via `sanitizePublicPayload()`), while unpublished drafts and activity logs are isolated in `id = 'admin_drafts'`, readable only by the authenticated owner.
- **Locked Storage Bucket**: The `'portfolio'` bucket restricts uploads server-side to `image/png`, `image/jpeg`, `image/webp`, `image/gif`, max size `5 MB`, and allowlisted extensions/folders; client uploads re-encode raster images via Canvas (or validate `GIF87a`/`GIF89a` magic bytes) and block SVGs.
- **Safe Rendering & Serialization**: Strict `safeHref`, `safeMediaSrc`, `safeJsonLd` `<script type="application/json">` bootstrap blocks (replacing inline `define:vars`), linear-time Markdown rendering with HTML escaping, and slug path-traversal normalization.

---

## Local Development

```bash
npm install
cp .env.example .env   # Optional: leave unset for Local Draft Mode (IndexedDB)
npm run dev            # Starts Astro dev server at http://localhost:4321
```

### Verification Commands

```bash
npx astro sync
npx tsc --noEmit
npm run test           # Vitest suite (21 tests across auth, sanitization, markdown, hybrid blog, data normalization)
npm run build          # Builds static bundle into ./dist/
```

---

## Supabase & GitHub Pages Deployment

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in **Supabase Dashboard → SQL Editor**.
2. In **Supabase Authentication**:
   - Enable GitHub/Google OAuth and/or Email Sign-In for the owner account.
   - Disable open public signups if only the owner signs in, keep email confirmations enabled, and enroll a TOTP authenticator factor on the owner account.
3. Configure repository Secrets/Variables in GitHub (**Settings → Secrets and variables → Actions**):
   - `PUBLIC_SUPABASE_URL`
   - `PUBLIC_SUPABASE_ANON_KEY`
4. Push to `master`. [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) runs `npx tsc --noEmit`, `npm run test`, `npm run build`, and deploys `./dist` to GitHub Pages with least-privilege job permissions.

---

## License

Released under the [MIT License](./LICENSE).
