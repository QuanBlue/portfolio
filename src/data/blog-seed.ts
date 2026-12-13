import type { BlogPostItem } from './portfolio';

export const DEFAULT_BLOG_POSTS: BlogPostItem[] = [
  {
    id: 'why-i-built-k9w',
    slug: 'why-i-built-k9w',
    title: 'Why I Built k9w: Bringing the Keyboard-First k9s Workflow for Kubernetes to the Browser',
    description:
      'Designing a single static Go + SolidJS binary (~16 MB distroless image) that delivers k9s speed in the browser with read-only defaults, cluster RBAC enforcement, Secret masking, TOTP/Passkeys, and Helm rollback.',
    pubDate: '2026-12-09',
    category: 'Kubernetes',
    tags: ['k9w', 'Go', 'SolidJS', 'Kubernetes', 'k9s', 'Helm', 'RBAC'],
    projectRepo: 'https://github.com/QuanBlue/k9w',
    draft: false,
    pinned: true,
    containerCode: 'TQBU 7B2E04',
    source: 'repo',
    content: `## Bridging Terminal Speed and Safe Web Access for Kubernetes

For engineers working with Kubernetes every day, **k9s** is unmatched in the terminal: press \`/\` to filter, \`:\` to jump straight to \`:pods\`, \`:deploy\`, or \`:svc\`, navigate with \`j\`/\`k\`, hit \`d\` for Describe, \`y\` for YAML, \`l\` for logs, and \`shift-x\` to render a workload XRay tree in milliseconds.

When collaborating across an SRE or product engineering team, however, raw CLI workflows hit real operational limits:

- **Handing out raw \`kubeconfig\` files does not scale safely:** Developers often only need read visibility into staging logs or rollout health—not direct API credentials stored on laptops.
- **Bastion & VPN friction during incidents:** Reaching a jump host with synchronized \`kubectl\` / \`k9s\` binaries slows down triage when diagnosing production degradation on the go.
- **Traditional Kubernetes web dashboards are either heavy or mouse-bound:** Many require extra databases and slow click-heavy trees instead of the keyboard velocity cluster operators expect.

That motivated **[k9w](https://github.com/QuanBlue/k9w)** — bringing the **keyboard-first k9s workflow directly into a browser tab** as a single self-contained binary with zero external dependencies.

## Architecture: Single Static Binary, Zero External Database

Rather than adding another stateful service tier just to observe clusters, \`k9w\` stays radically minimal:

1. **One Static Binary (Go + embedded SolidJS):** Compiles down to a single ~41 MB executable (~16 MB compressed in its \`distroless\` container image). No external database, no runtime CDN, and zero telemetry.
2. **True k9s Ergonomics + Clickable UI:** Keeps muscle-memory shortcuts (\`j\`/\`k\`, \`/\`, \`:\`, \`Enter\`, \`shift-x\` for XRay) intact while allowing non-k9s users to navigate cleanly with mouse clicks.
3. **Security-First Defaults:** Starts **read-only by default**, shell exec disabled, and **Secret values masked**. Users authenticate with local accounts protected by **TOTP or Passkeys (2FA)** while server-side requests enforce each cluster's own **Kubernetes RBAC**.

> [!warning] Never grant broad cluster-admin kubeconfigs to browser dashboards when read-only RBAC + opt-in audit logging covers 95% of day-to-day triage.

## Operational Capabilities & Quick Start

\`\`\`sh title="k9w-dev.sh"
git clone https://github.com/QuanBlue/k9w
cd k9w && make build
./bin/k9w serve --dev-kubeconfig
\`\`\`

Explore **[k9w.dev](https://k9w.dev/)** and the **[Artifact Hub Helm chart](https://artifacthub.io/packages/helm/k9w/k9w)** for team deployment.`,
  },
  {
    id: 'why-i-built-wikihub',
    slug: 'why-i-built-wikihub',
    title: 'Why I Built WikiHub: A Self-Hosted Knowledge Platform Replacing Confluence & Notion',
    description:
      'Why internal engineering documentation belongs on infrastructure you control — architecture, Confluence migration, Tiptap visual diffs, RBAC security, and Docker Compose & Helm deployment.',
    pubDate: '2026-12-08',
    category: 'Projects',
    tags: ['WikiHub', 'Python', 'FastAPI', 'Next.js', 'PostgreSQL', 'Self-Hosted'],
    projectRepo: 'https://github.com/QuanBlue/wiki-hub',
    draft: false,
    pinned: false,
    containerCode: 'TQBU E81D5A',
    source: 'repo',
    content: `## The Real-World Problem: Engineering Knowledge Trapped in SaaS

In infrastructure operations and software engineering, internal documentation—architecture diagrams, incident runbooks, onboarding guides, and post-mortems—is the backbone of team velocity. Yet relying on SaaS tools like Confluence Cloud or Notion quickly introduces linear per-seat pricing, data sovereignty barriers in private VPCs, and painful vendor lock-in during migrations.

Those bottlenecks motivated **[WikiHub](https://github.com/QuanBlue/wiki-hub)** — an Apache-2.0 open-source, self-hosted knowledge platform designed as a full alternative to Confluence and Notion on infrastructure you control.

## System Architecture & Engineering Stack

- **Backend (Python 3.12 + FastAPI):** Handles authentication, fine-grained RBAC grants, immutable revision snapshots, import/export pipelines, and optional BYO-endpoint AI integration.
- **Frontend (Next.js + TypeScript + Tiptap WYSIWYG):** Modern editor with \`/\` slash commands, code blocks, callouts, raw Markdown/HTML mode, and 18 built-in runbook templates.
- **Storage (PostgreSQL + MinIO S3-compatible):** Persists structured space/page hierarchies in PostgreSQL alongside attachments, media, and resumable backups in MinIO/S3.

## Core Capabilities & Production Deployment

- **Confluence Migration & Lock-Free Export:** Direct Confluence XML/HTML space imports with unsupported-macro reports; offline export to **Confluence XML**, **Markdown/HTML ZIP**, **PDF**, and **Word (.docx)**.
- **Revisions & ONLYOFFICE Editing:** Immutable revision history with visual diffs and in-browser Word/Excel/PowerPoint editing via ONLYOFFICE.
- **Enterprise Security:** Open/Restricted spaces, user/group RBAC + *Effective Permissions* audit, Argon2id hashing, rotating JWTs, **TOTP 2FA**, and magic-byte upload validation.

\`\`\`bash title="run.sh"
git clone https://github.com/QuanBlue/wiki-hub.git
cd wiki-hub && ./scripts/run.sh
\`\`\`

Deploy seamlessly via Docker Compose or the official **[Artifact Hub Helm chart](https://artifacthub.io/packages/helm/wiki-hub/wiki-hub)**.`,
  },
];
