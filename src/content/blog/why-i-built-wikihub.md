---
title: "Why I Built WikiHub: A Self-Hosted Knowledge Platform Replacing Confluence & Notion"
title_vi: "Vì sao tôi xây dựng WikiHub: Nền tảng quản trị tri thức tự host thay thế Confluence & Notion"
description: "Why internal engineering documentation belongs on infrastructure you control — architecture, Confluence migration, Tiptap visual diffs, RBAC security, optional BYO-AI search, and real-world deployment with Docker Compose & Helm."
description_vi: "Vì sao tài liệu kỹ thuật nội bộ cần nằm trên hạ tầng bạn tự làm chủ — câu chuyện ra đời, kiến trúc FastAPI + Next.js + PostgreSQL, di trú dữ liệu từ Confluence, bảo mật RBAC, tìm kiếm AI tùy chọn và ứng dụng thực tế với Docker Compose & Helm."
pubDate: 2026-12-08
category: "Platform Engineering"
category_vi: "Kỹ thuật Nền tảng"
tags: ["WikiHub", "Python", "FastAPI", "Next.js", "PostgreSQL", "Self-Hosted", "Confluence"]
projectRepo: "https://github.com/QuanBlue/wiki-hub"
draft: false
body_vi: |
  ## Bài toán thực tế: Tri thức kỹ thuật bị kẹt trong SaaS

  Trong công việc vận hành hạ tầng và phát triển phần mềm, tài liệu nội bộ — từ sơ đồ kiến trúc, runbook xử lý sự cố (incident response), đến quy trình onboarding kỹ sư mới — là xương sống của đội ngũ. Tuy nhiên, khi sử dụng các nền tảng SaaS như Confluence Cloud hay Notion cho môi trường doanh nghiệp hoặc phòng lab, ba vấn đề lớn nhanh chóng xuất hiện:

  1. **Chi phí theo đầu người (per-seat pricing) phình to:** Khi mở rộng đội ngũ hoặc cấp quyền đọc cho các bộ phận liên quan, hóa đơn SaaS tăng tuyến tính mỗi tháng.
  2. **Chủ quyền dữ liệu & môi trường nội bộ (Self-hosted / Air-gapped):** Nhiều hệ thống doanh nghiệp, tài chính hoặc viễn thông yêu cầu dữ liệu nội bộ không rời khỏi VPC hoặc datacenter riêng.
  3. **Khóa chặt dữ liệu (Vendor lock-in):** Việc xuất nhập toàn bộ cây thư mục, ảnh đính kèm, tài liệu Office hay lịch sử chỉnh sửa giữa các nền tảng thường bị mất định dạng hoặc gãy liên kết.

  Đó là lý do tôi xây dựng **[WikiHub](https://github.com/QuanBlue/wiki-hub)** — một nền tảng quản trị tri thức mã nguồn mở (Apache-2.0), tự host hoàn toàn, được thiết kế để thay thế trực tiếp Confluence và Notion trên chính hạ tầng bạn kiểm soát.

  ## Kiến trúc hệ thống & Lựa chọn công nghệ

  WikiHub được thiết kế theo mô hình module rõ ràng, dễ triển khai bằng một lệnh duy nhất nhưng đủ sâu cho vận hành doanh nghiệp:

  - **Backend API (`Python 3.12 + FastAPI`):** Xử lý xác thực, phân quyền chi tiết (RBAC), quản lý phiên bản trang bất biến (immutable revisions), tác vụ nền xuất/nhập tài liệu và kết nối AI qua API tương thích OpenAI.
  - **Frontend (`Next.js + TypeScript + Tiptap WYSIWYG`):** Trình soạn thảo block-based hiện đại hỗ trợ lệnh gạch chéo `/`, bảng biểu, code block, callout, chế độ Markdown/HTML thô, chuyển đổi ngôn ngữ tức thì **Tiếng Anh / Tiếng Việt (EN | VI)** mà không cần tải lại trang, cùng 18 template có sẵn cho runbook và tài liệu kỹ thuật.
  - **Lưu trữ (`PostgreSQL + MinIO S3-compatible`):** Toàn bộ nội dung có cấu trúc và cây trang nằm trong PostgreSQL, trong khi tệp đính kèm, ảnh, video và bản sao lưu có thể phục hồi (resumable backups) được lưu an toàn qua MinIO/S3.

  ## Những năng lực cốt lõi giải quyết nỗi đau vận hành

  ### 1. Di trú từ Confluence & Xuất dữ liệu ngoại tuyến không mất dữ liệu
  WikiHub hỗ trợ **import trực tiếp Confluence XML và HTML space exports** kèm báo cáo các macro chưa hỗ trợ, chuyển đổi thành Space và cây Page có cấu trúc hoàn chỉnh. Ở chiều ngược lại, bạn có thể xuất một trang, một nhánh con, một Space hoặc toàn bộ hệ thống ra **Confluence XML**, **Markdown/HTML ZIP**, **PDF** hoặc **Word (`.docx`)** bất cứ lúc nào — loại bỏ hoàn toàn rủi ro bị khóa chặt dữ liệu.

  ### 2. Lịch sử phiên bản, Review & Chỉnh sửa Office tại chỗ
  Mỗi lần lưu tạo ra một revision bất biến kèm **visual diff** trực quan giúp so sánh từng thay đổi và khôi phục an toàn. Với các tệp Word, Excel, PowerPoint đính kèm, WikiHub tích hợp **ONLYOFFICE** cho phép xem và chỉnh sửa trực tiếp trên trình duyệt mà không cần tải file về máy.

  ### 3. Bảo mật & Phân quyền chuẩn doanh nghiệp
  - **Phân quyền đa tầng:** Space công khai hoặc giới hạn (Open/Restricted), phân quyền theo User và Group, kế thừa quyền theo cây trang kèm màn hình *Effective Permissions* để audit ai đang có quyền xem/sửa.
  - **Bảo vệ tài khoản:** Mật khẩu băm **Argon2id**, JWT xoay vòng, xác thực 2 lớp **TOTP 2FA** kèm mã khôi phục, kiểm tra định dạng upload bằng magic-byte/MIME thực và audit log toàn diện.

  ### 4. Trợ lý AI tùy chọn (BYO Endpoint — Tắt hoàn toàn không tốn tài nguyên)
  Thay vì ép buộc gửi dữ liệu lên một nhà cung cấp cố định, WikiHub cho phép kết nối bất kỳ endpoint chuẩn OpenAI nào (hoặc **Ollama tự host**) để hỏi đáp trích dẫn nguồn (Cited Q&A), tóm tắt TL;DR, dịch tài liệu đa ngôn ngữ, kiểm tra trang lỗi thời / liên kết gãy và tìm kiếm lai (keyword + vector). Khi tắt AI, hệ thống vận hành nhẹ nhàng với 0% chi phí dư thừa.

  ## Ứng dụng & Triển khai thực tế

  ```bash
  # Triển khai nhanh bằng Docker Compose (tự động cấu hình .env, migration, admin)
  git clone https://github.com/QuanBlue/wiki-hub.git
  cd wiki-hub
  ./scripts/run.sh
  ```

  - **Đội ngũ kỹ thuật & Startup:** Làm trung tâm tài liệu kiến trúc, ADR (Architecture Decision Records), quy trình CI/CD và Post-mortem sự cố nội bộ trên một VPS hoặc cụm Docker Compose duy nhất (`localhost:3000` / `localhost:8000`).
  - **Hệ thống Kubernetes Production:** WikiHub được đóng gói sẵn **Helm Chart trên Artifact Hub** (`artifacthub.io/packages/helm/wiki-hub/wiki-hub`), sẵn sàng chạy phía sau Ingress/TLS trong cụm K8s nội bộ của doanh nghiệp.

  👉 Khám phá mã nguồn, tài liệu chi tiết và demo trực tiếp tại **[github.com/QuanBlue/wiki-hub](https://github.com/QuanBlue/wiki-hub)** và **[WikiHub Docs](https://quanblue.github.io/wiki-hub/)**.
---

## The Real-World Problem: Engineering Knowledge Trapped in SaaS

In infrastructure operations and software engineering, internal documentation—architecture diagrams, incident runbooks, onboarding guides, and post-mortems—is the backbone of team velocity. Yet relying on SaaS tools like Confluence Cloud or Notion quickly introduces three painful bottlenecks:

1. **Linear per-seat pricing:** Adding occasional readers, QA engineers, or cross-functional stakeholders pushes monthly licensing costs sharply upward.
2. **Data sovereignty & isolated networks:** Regulated enterprise, banking, telecom, and internal lab environments often prohibit storing proprietary runbooks or network topologies on external clouds.
3. **Vendor lock-in:** Migrating nested page trees, attachments, Office documents, and revision histories between closed platforms routinely breaks formatting and cross-links.

Those frustrations motivated me to build **[WikiHub](https://github.com/QuanBlue/wiki-hub)** — an Apache-2.0 open-source, self-hosted knowledge management platform designed as a drop-in alternative to Confluence and Notion on infrastructure you own.

## System Architecture & Engineering Stack

WikiHub balances modern authoring ergonomics with straightforward operations:

- **Backend (`Python 3.12 + FastAPI`):** Drives authentication, hierarchical RBAC grants, immutable revision snapshots, background import/export pipelines, and optional BYO-endpoint AI search and Q&A.
- **Frontend (`Next.js + TypeScript + Tiptap WYSIWYG`):** Provides a fast rich-text editor with `/` slash commands, code blocks, callouts, tables, raw Markdown/HTML editing, instant zero-reload **EN | VI** bilingual UI switching, and 18 built-in templates.
- **Storage (`PostgreSQL + MinIO S3-compatible`):** Persists structured space/page hierarchies and full-text search indexes in PostgreSQL while storing media attachments, video streams, and resumable backups cleanly in MinIO/S3.

## Core Capabilities Built for Real Teams

### 1. First-Class Confluence Migration & Lock-Free Offline Export
Teams rarely start from a blank slate. WikiHub imports real **Confluence XML and HTML space exports** into nested Spaces and Pages complete with progress tracking and an unsupported-macro audit report. Going the other direction, you can export a page, subtree, Space, or entire instance to **Confluence Data Center XML**, **Markdown/HTML ZIP**, **PDF**, or **Word (`.docx`)** at any time.

### 2. Immutable Revisions, Visual Diffs & In-Place Office Editing
Every edit creates an immutable revision record with visual diff inspection and non-destructive rollback. Attachments go beyond static previews: **ONLYOFFICE** integration lets contributors edit Word, Excel, and PowerPoint files directly in the browser, alongside built-in PDF and PiP video viewers.

### 3. Enterprise Security & Access Governance
- **Granular RBAC:** Open or Restricted spaces, per-user and per-group permissions, page-level inheritance or allow-lists, and an **Effective Permissions** inspector for auditing access.
- **Defense in Depth:** Argon2id password hashing, rotating JWT sessions, **TOTP 2FA** with recovery codes, audited admin impersonation, and strict MIME/magic-byte upload validation.

### 4. Optional BYO-Endpoint AI (Zero Overhead When Disabled)
Connect any OpenAI-compatible API—or self-hosted **Ollama**—for permission-respecting **cited Q&A**, instant page TL;DRs, translation, stale-content/broken-link health checks, and hybrid keyword + semantic search. Disable AI completely and the platform runs lean with zero extra services required.

## Deployment & Real-World Applications

```bash
# One-command production-like startup with Docker Compose
git clone https://github.com/QuanBlue/wiki-hub.git
cd wiki-hub
./scripts/run.sh
```

- **Engineering & SRE Teams:** Centralize incident runbooks, RFCs, service catalogs, and onboarding handbooks under `docker compose` on a single internal VM without per-seat fees.
- **Production Kubernetes Clusters:** Deploy cleanly with the official **Artifact Hub Helm chart** (`artifacthub.io/packages/helm/wiki-hub/wiki-hub`), exposing Swagger/ReDoc OpenAPI specs, `/health` & `/ready` probes, and resumable scheduled backups out of the box.

👉 Check out the repository and live documentation at **[github.com/QuanBlue/wiki-hub](https://github.com/QuanBlue/wiki-hub)** and **[quanblue.github.io/wiki-hub](https://quanblue.github.io/wiki-hub/)**.
