import type { BlogPostItem } from './portfolio';

export const DEFAULT_BLOG_POSTS: BlogPostItem[] = [
  {
    id: 'why-i-built-k9w',
    slug: 'why-i-built-k9w',
    title: 'Why I Built k9w: Bringing the Keyboard-First k9s Workflow for Kubernetes to the Browser',
    title_vi: 'Vì sao tôi xây dựng k9w: Đưa trải nghiệm quản trị Kubernetes tốc độ cao kiểu k9s lên trình duyệt',
    description:
      'Designing a single static Go + SolidJS binary (~16 MB distroless image) that delivers k9s speed in the browser with read-only defaults, cluster RBAC enforcement, Secret masking, TOTP/Passkeys, Helm history, and an opt-in read-only AI troubleshooter.',
    description_vi:
      'Câu chuyện thiết kế một binary Go + SolidJS duy nhất (~16 MB distroless image) mang tốc độ thao tác phím của k9s lên trình duyệt — mặc định read-only, tuân thủ RBAC của cụm Kubernetes, che giá trị Secret, 2FA TOTP/Passkey, lịch sử Helm và trợ lý AI chẩn đoán chỉ-đọc.',
    pubDate: '2026-12-09',
    category: 'Kubernetes & SRE',
    category_vi: 'Kubernetes & SRE',
    tags: ['k9w', 'Go', 'SolidJS', 'Kubernetes', 'k9s', 'Helm', 'RBAC', 'Distroless'],
    projectRepo: 'https://github.com/QuanBlue/k9w',
    draft: false,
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
3. **Security-First Defaults:** Starts **read-only by default**, shell exec disabled, and **Secret values masked**. Users authenticate with local accounts protected by **TOTP or Passkeys (2FA)** while server-side requests enforce each cluster's own **Kubernetes RBAC**, with audit logging across clusters.

## Operational Capabilities & Real-World Applications

- **Deep Cluster Visibility:** Cluster overview of what needs attention, live updates for any resource (including CRDs), multi-pod workload log streaming, YAML/Describe, XRay workload topology, metrics, bookmarks, and 45 UI themes.
- **Opt-In Cluster Operations:** Container shell, scale, restart, edit, delete, rollout undo, manual CronJob trigger, port forwarding, and **Helm release revision history & rollback**.
- **Opt-In Read-Only AI Troubleshooter:** Investigates failing workloads strictly within the signed-in operator's Kubernetes RBAC permissions and proposes fixes for confirmation via Anthropic, OpenAI, or self-hosted Ollama / vLLM.

\`\`\`sh
git clone https://github.com/QuanBlue/k9w
cd k9w && make build
./bin/k9w serve --dev-kubeconfig
\`\`\`

Explore **[k9w.dev](https://k9w.dev/)** and the **[Artifact Hub Helm chart](https://artifacthub.io/packages/helm/k9w/k9w)** for team deployment.`,
    content_vi: `## Khoảng trống giữa Terminal k9s và Dashboard trên Web

Nếu bạn vận hành Kubernetes hằng ngày, **k9s** gần như là tiêu chuẩn vàng trong terminal: nhấn \`/\` để lọc tài nguyên, \`:\` để nhảy nhanh sang \`:pods\`, \`:deploy\`, \`:svc\`, dùng \`j\`/\`k\` để di chuyển, \`d\` xem Describe, \`y\` xem YAML, \`l\` theo dõi log, và \`shift-x\` để dựng sơ đồ XRay phụ thuộc của một workload chỉ trong tích tắc.

Tuy nhiên trong thực tế vận hành theo nhóm:

- **Chia sẻ \`kubeconfig\` thô rất rủi ro:** Developer chỉ cần xem log staging hoặc tình trạng rollout, không nên cấp file credential quyền rộng trên máy cá nhân.
- **Rào cản Jump Host & VPN khi trực sự cố:** SSH qua bastion tốn thời gian quý giá khi cần chẩn đoán lỗi ngoài giờ.
- **Dashboard truyền thống thường cồng kềnh:** Đòi hỏi database riêng và phụ thuộc nhiều click chuột chậm chạp.

Đó là lý do tôi xây dựng **[k9w](https://github.com/QuanBlue/k9w)** — mang nguyên vẹn luồng làm việc keyboard-first của k9s lên trình duyệt trong một binary duy nhất và an toàn theo mặc định.

## Triết lý thiết kế: Nhỏ gọn, Zero-DB và An toàn mặc định

1. **Một Static Binary duy nhất (Go + embedded SolidJS):** Đóng gói gọn (~41 MB binary, ~16 MB image \`distroless\`), không database ngoài, không CDN và không telemetry.
2. **Giữ trọn phím tắt k9s & hỗ trợ click trực quan:** Hỗ trợ \`j\`/\`k\`, \`/\`, \`:\`, \`Enter\`, \`shift-x\` đồng thời hỗ trợ thao tác chuột cho toàn bộ đội ngũ.
3. **Mặc định an toàn:** Khởi chạy chế độ **chỉ đọc (Read-only)**, tắt shell exec, **che giá trị Secret**, đăng nhập bảo vệ bằng **TOTP / Passkeys (2FA)**, mọi thao tác tuân thủ tuyệt đối **Kubernetes RBAC** của cụm và ghi **Audit Log**.

## Tính năng & Ứng dụng thực tế

- **Quan sát cụm toàn diện:** Overview cảnh báo, danh sách resource real-time (gồm cả CRDs), stream log đa pod, YAML/Describe, sơ đồ XRay, metrics, bookmarks và 45 giao diện.
- **Vận hành opt-in:** Shell, scale, restart, rollout undo, chạy CronJob, port-forward và **lịch sử release Helm kèm rollback**.
- **Trợ lý AI chỉ-đọc (Opt-in):** Kiểm tra sự cố theo đúng quyền RBAC người dùng, không tự ý ghi và chỉ đề xuất giải pháp xác nhận qua Anthropic, OpenAI hoặc Ollama / vLLM.

\`\`\`sh
git clone https://github.com/QuanBlue/k9w
cd k9w && make build
./bin/k9w serve --dev-kubeconfig
\`\`\`

Tham khảo tài liệu & Helm chart tại **[k9w.dev](https://k9w.dev/)** và **[github.com/QuanBlue/k9w](https://github.com/QuanBlue/k9w)**.`,
  },
  {
    id: 'why-i-built-wikihub',
    slug: 'why-i-built-wikihub',
    title: 'Why I Built WikiHub: A Self-Hosted Knowledge Platform Replacing Confluence & Notion',
    title_vi: 'Vì sao tôi xây dựng WikiHub: Nền tảng quản trị tri thức tự host thay thế Confluence & Notion',
    description:
      'Why internal engineering documentation belongs on infrastructure you control — architecture, Confluence migration, Tiptap visual diffs, RBAC security, optional BYO-AI search, and real-world deployment with Docker Compose & Helm.',
    description_vi:
      'Vì sao tài liệu kỹ thuật nội bộ cần nằm trên hạ tầng bạn tự làm chủ — câu chuyện ra đời, kiến trúc FastAPI + Next.js + PostgreSQL, di trú dữ liệu từ Confluence, bảo mật RBAC, tìm kiếm AI tùy chọn và ứng dụng thực tế với Docker Compose & Helm.',
    pubDate: '2026-12-08',
    category: 'Platform Engineering',
    category_vi: 'Kỹ thuật Nền tảng',
    tags: ['WikiHub', 'Python', 'FastAPI', 'Next.js', 'PostgreSQL', 'Self-Hosted', 'Confluence'],
    projectRepo: 'https://github.com/QuanBlue/wiki-hub',
    draft: false,
    content: `## The Real-World Problem: Engineering Knowledge Trapped in SaaS

In infrastructure operations and software engineering, internal documentation—architecture diagrams, incident runbooks, onboarding guides, and post-mortems—is the backbone of team velocity. Yet relying on SaaS tools like Confluence Cloud or Notion quickly introduces linear per-seat pricing, data sovereignty barriers in private VPCs, and painful vendor lock-in during migrations.

Those bottlenecks motivated **[WikiHub](https://github.com/QuanBlue/wiki-hub)** — an Apache-2.0 open-source, self-hosted knowledge platform designed as a full alternative to Confluence and Notion on infrastructure you control.

## System Architecture & Engineering Stack

- **Backend (Python 3.12 + FastAPI):** Handles authentication, fine-grained RBAC grants, immutable revision snapshots, import/export pipelines, and optional BYO-endpoint AI integration.
- **Frontend (Next.js + TypeScript + Tiptap WYSIWYG):** Modern editor with \`/\` slash commands, code blocks, callouts, raw Markdown/HTML mode, zero-reload **EN | VI** language toggle, and 18 built-in templates.
- **Storage (PostgreSQL + MinIO S3-compatible):** Persists structured space/page hierarchies in PostgreSQL alongside attachments, media, and resumable backups in MinIO/S3.

## Core Capabilities & Real-World Usage

- **Confluence Migration & Lock-Free Export:** Direct Confluence XML/HTML space imports with unsupported-macro reports; offline export to **Confluence XML**, **Markdown/HTML ZIP**, **PDF**, and **Word (.docx)**.
- **Revisions & ONLYOFFICE Editing:** Immutable revision history with visual diffs and in-browser Word/Excel/PowerPoint editing via ONLYOFFICE.
- **Enterprise Security:** Open/Restricted spaces, user/group RBAC + *Effective Permissions* audit, Argon2id hashing, rotating JWTs, **TOTP 2FA**, and magic-byte upload validation.
- **Optional BYO AI Assistant:** Connect any OpenAI-compatible endpoint or self-hosted **Ollama** for cited Q&A, TL;DRs, translation, and hybrid keyword + vector search with zero overhead when disabled.

\`\`\`bash
git clone https://github.com/QuanBlue/wiki-hub.git
cd wiki-hub && ./scripts/run.sh
\`\`\`

Deploy seamlessly via Docker Compose or the official **[Artifact Hub Helm chart](https://artifacthub.io/packages/helm/wiki-hub/wiki-hub)**.`,
    content_vi: `## Bài toán thực tế: Tri thức kỹ thuật bị kẹt trong SaaS

Trong vận hành hạ tầng và phát triển phần mềm, tài liệu nội bộ — từ sơ đồ kiến trúc, runbook xử lý sự cố đến tài liệu onboarding — là xương sống của đội ngũ. Nhưng việc phụ thuộc Confluence Cloud hay Notion nhanh chóng gặp rào cản chi phí per-seat tăng tuyến tính, yêu cầu chủ quyền dữ liệu trong mạng nội bộ và khóa chặt dữ liệu khi di trú.

Vì vậy tôi xây dựng **[WikiHub](https://github.com/QuanBlue/wiki-hub)** — nền tảng quản trị tri thức mã nguồn mở Apache-2.0, tự host hoàn toàn thay thế Confluence và Notion.

## Kiến trúc hệ thống & Công nghệ

- **Backend (Python 3.12 + FastAPI):** Xử lý xác thực, phân quyền RBAC chi tiết, lưu lịch sử phiên bản bất biến, pipeline import/export và tích hợp AI tùy chọn.
- **Frontend (Next.js + TypeScript + Tiptap WYSIWYG):** Trình soạn thảo block-based hỗ trợ lệnh \`/\`, bảng biểu, code block, chế độ Markdown/HTML, chuyển ngôn ngữ **EN | VI** tức thì và 18 template dựng sẵn.
- **Lưu trữ (PostgreSQL + MinIO S3-compatible):** Quản lý cây Space/Page có cấu trúc trong PostgreSQL và lưu tệp đính kèm, video, backup qua MinIO/S3.

## Tính năng cốt lõi & Ứng dụng thực tế

- **Di trú từ Confluence & Xuất ngoại tuyến:** Import Confluence XML/HTML kèm báo cáo macro; xuất bất kỳ Space/Page ra Confluence XML, Markdown/HTML ZIP, PDF hoặc Word (\`.docx\`).
- **Revision bất biến & ONLYOFFICE:** Xem visual diff, khôi phục an toàn và sửa file Word/Excel/PowerPoint ngay trên trình duyệt.
- **Bảo mật doanh nghiệp:** Open/Restricted space, *Effective Permissions* audit, băm mật khẩu Argon2id, JWT xoay vòng, **TOTP 2FA** và kiểm tra magic-byte upload.
- **Trợ lý AI tùy chọn (BYO Endpoint):** Kết nối OpenAI-compatible API hoặc **Ollama** tự host cho Cited Q&A, TL;DR, dịch thuật và tìm kiếm hybrid vector; tắt hoàn toàn không tốn tài nguyên.

\`\`\`bash
git clone https://github.com/QuanBlue/wiki-hub.git
cd wiki-hub && ./scripts/run.sh
\`\`\`

Khám phá mã nguồn tại **[github.com/QuanBlue/wiki-hub](https://github.com/QuanBlue/wiki-hub)** và triển khai trên Kubernetes với **[Helm chart trên Artifact Hub](https://artifacthub.io/packages/helm/wiki-hub/wiki-hub)**.`,
  },
];
