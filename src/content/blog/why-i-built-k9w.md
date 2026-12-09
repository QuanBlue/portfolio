---
title: "Why I Built k9w: Bringing the Keyboard-First k9s Workflow for Kubernetes to the Browser"
title_vi: "Vì sao tôi xây dựng k9w: Đưa trải nghiệm quản trị Kubernetes tốc độ cao kiểu k9s lên trình duyệt"
description: "Designing a single static Go + SolidJS binary (~16 MB distroless image) that delivers k9s speed in the browser with read-only defaults, cluster RBAC enforcement, Secret masking, TOTP/Passkeys, Helm history, and an opt-in read-only AI troubleshooter."
description_vi: "Câu chuyện thiết kế một binary Go + SolidJS duy nhất (~16 MB distroless image) mang tốc độ thao tác phím của k9s lên trình duyệt — mặc định read-only, tuân thủ RBAC của cụm Kubernetes, che giá trị Secret, 2FA TOTP/Passkey, lịch sử Helm và trợ lý AI chẩn đoán chỉ-đọc."
pubDate: 2026-12-09
category: "Kubernetes & SRE"
category_vi: "Kubernetes & SRE"
tags: ["k9w", "Go", "SolidJS", "Kubernetes", "k9s", "Helm", "RBAC", "Distroless"]
projectRepo: "https://github.com/QuanBlue/k9w"
draft: false
body_vi: |
  ## Khoảng trống giữa Terminal k9s và Dashboard trên Web

  Nếu bạn vận hành Kubernetes hằng ngày, **k9s** gần như là tiêu chuẩn vàng trong terminal: nhấn `/` để lọc tài nguyên, `:` để nhảy nhanh sang `:pods`, `:deploy`, `:svc`, dùng `j`/`k` để di chuyển, `d` xem Describe, `y` xem YAML, `l` theo dõi log, và `shift-x` để dựng sơ đồ XRay phụ thuộc của một workload chỉ trong tích tắc.

  Nhưng khi làm việc theo nhóm hoặc trực on-call trong hạ tầng doanh nghiệp, terminal thuần gặp những rào cản rõ rệt:

  - **Chia sẻ kubeconfig thô rất rủi ro:** Không thể phát file `kubeconfig` quyền rộng cho từng thành viên hay developer chỉ để kiểm tra trạng thái Pod hoặc đọc log triển khai.
  - **Phụ thuộc Jump Host & SSH Tunnel:** Khi sự cố xảy ra ngoài giờ, việc mở terminal, SSH qua bastion, cấu hình context và phiên bản `kubectl`/`k9s` đồng nhất tốn thời gian quý giá.
  - **Các Web UI hiện có thường nặng nề hoặc rườm rà:** Nhiều dashboard đòi hỏi cơ sở dữ liệu riêng, nhiều bước click chuột chậm chạp thay vì luồng thao tác bàn phím đặc trưng của kỹ sư hệ thống.

  Từ bài toán đó, tôi xây dựng **[k9w](https://github.com/QuanBlue/k9w)** — *"k9s for the web"*: mang nguyên vẹn luồng làm việc keyboard-first của k9s vào trình duyệt web trong một binary tĩnh gọn nhẹ và an toàn theo mặc định.

  ## Triết lý thiết kế: Nhỏ gọn, Zero-DB và An toàn mặc định

  Thay vì dựng một kiến trúc microservices cồng kềnh để giám sát Kubernetes, `k9w` được thiết kế tối giản tuyệt đối:

  1. **Một Static Binary duy nhất (~41 MB binary / ~16 MB distroless image):** Backend viết bằng **Go** nhúng sẵn toàn bộ giao diện **SolidJS** vào bên trong (`embed`). Không cần Node runtime, không cần database ngoài, không cần CDN và không telemetry.
  2. **Trải nghiệm k9s thực thụ — đồng thời hỗ trợ click trực quan:** Đầy đủ phím tắt quen thuộc (`j`/`k`, `/`, `:`, `Enter`, `shift-x` XRay) cho người dùng k9s, trong khi mọi hành động đều có thể click trực tiếp cho developer mới.
  3. **Mặc định an toàn (Secure by default):**
     - Khởi chạy ở chế độ **chỉ đọc (Read-only)**, tắt shell exec, và **che toàn bộ giá trị Secret**.
     - Không chia sẻ `kubeconfig` cho trình duyệt: người dùng đăng nhập bằng tài khoản cục bộ kèm **TOTP hoặc Passkey (2FA)**, còn mọi thao tác tới API Server đều bị kiểm soát chặt qua **Kubernetes RBAC** theo từng cụm.
     - Mọi khả năng ghi (scale, restart, edit, delete, shell, Helm rollback) đều là **opt-in**, kiểm tra tại server và ghi lại đầy đủ vào **Audit Log**.

  ## Tính năng nổi bật cho SRE & Platform Team

  - **Quan sát cụm đa chiều:** Màn hình Overview tổng hợp cảnh báo hệ thống, xem bất kỳ resource nào (bao gồm cả **CRDs**) với cập nhật real-time, đọc log đồng thời của tất cả Pod trong một workload, xem YAML/Describe, XRay dependency graph, metrics, bookmarks và **45 theme giao diện**.
  - **Vận hành cụm (Opt-in):** Terminal shell vào container, scale Deployment, rollout restart / undo, trigger CronJob, port-forwarding và xem **lịch sử release Helm kèm rollback**.
  - **Trợ lý AI chẩn đoán sự cố (Opt-in & Read-only):** Chỉ truy vấn dữ liệu bằng đúng quyền RBAC của người dùng hiện tại, **tuyệt đối không tự ý ghi** lên cluster — chỉ phân tích nguyên nhân sự cố (ví dụ CrashLoopBackOff, ImagePullBackOff) và đề xuất hướng xử lý để kỹ sư xác nhận qua Anthropic, OpenAI hoặc endpoint nội bộ như Ollama / vLLM.

  ## Ứng dụng & Cài đặt nhanh

  ```sh
  # Chạy trực tiếp trên máy từ mã nguồn với kubeconfig hiện tại (chế độ dev local)
  git clone https://github.com/QuanBlue/k9w
  cd k9w
  make build
  ./bin/k9w serve --dev-kubeconfig
  ```

  Hoặc triển khai an toàn cho cả đội ngũ qua **Docker Distroless (`ghcr.io/quanblue/k9w`)** hoặc **Helm Chart trên Artifact Hub** để quản trị nhiều cụm Kubernetes tập trung qua HTTPS, 2FA và RBAC phân tách rõ ràng giữa Viewer, Editor và Cluster Admin.

  👉 Xem demo video, tài liệu kiến trúc và hướng dẫn triển khai chi tiết tại **[k9w.dev](https://k9w.dev/)** và **[github.com/QuanBlue/k9w](https://github.com/QuanBlue/k9w)**.
---

## Bridging Terminal Speed and Safe Web Access for Kubernetes

For engineers working with Kubernetes every day, **k9s** is unmatched in the terminal: press `/` to filter, `:` to jump straight to `:pods`, `:deploy`, or `:svc`, navigate with `j`/`k`, hit `d` for Describe, `y` for YAML, `l` for logs, and `shift-x` to render a workload XRay tree in milliseconds.

When collaborating across an SRE or product engineering team, however, raw CLI workflows hit real operational limits:

- **Handing out raw `kubeconfig` files does not scale safely:** Developers often only need read visibility into staging logs or rollout health—not direct API credentials stored on laptops.
- **Bastion & VPN friction during incidents:** Reaching a jump host with synchronized `kubectl` / `k9s` binaries slows down triage when diagnosing production degradation on the go.
- **Traditional Kubernetes web dashboards are either heavy or mouse-bound:** Many require extra databases and slow click-heavy trees instead of the keyboard velocity cluster operators expect.

That motivated **[k9w](https://github.com/QuanBlue/k9w)** — bringing the **keyboard-first k9s workflow directly into a browser tab** as a single self-contained binary with zero external dependencies.

## Architecture: Single Static Binary, Zero External Database

Rather than adding another stateful service tier just to observe clusters, `k9w` stays radically minimal:

1. **One Static Binary (`Go + embedded SolidJS`):** Compiles down to a single ~41 MB executable (roughly **~16 MB compressed** in its `distroless` container image). No external database, no runtime CDN, and zero telemetry.
2. **True `k9s` Ergonomics + Clickable UI:** Keeps muscle-memory shortcuts (`j`/`k`, `/`, `:`, `Enter`, `shift-x` for XRay) intact while allowing non-k9s users to navigate every view cleanly with mouse clicks.
3. **Security-First Defaults:**
   - Starts **read-only by default**, shell exec disabled, and **Secret values masked**.
   - Browser users authenticate with local accounts protected by **TOTP or Passkeys (2FA)** while server-side requests enforce each cluster's own **Kubernetes RBAC**.
   - Mutating actions (shell, scale, rollout undo, resource edits, Helm rollback) are strictly opt-in, server-enforced, and recorded in an **audit log**.

## Operational Capabilities

- **Deep Cluster Visibility:** Health overview highlighting pods and events needing attention, live updates across any resource (including custom **CRDs**), aggregated multi-pod log streaming, YAML/Describe views, dependency XRay diagrams, bookmarks, and 45 UI themes.
- **Opt-In Cluster Operations:** Web container exec, scaling, deployment restarts, rollout undo, CronJob manual triggers, port forwarding, and **Helm release revision history & rollback**.
- **Opt-In Read-Only AI Troubleshooter:** Investigates failing workloads strictly within the signed-in operator's Kubernetes RBAC scope—**never writes directly to the cluster**, and proposes verified diagnostics through Anthropic, OpenAI, or self-hosted OpenAI-compatible endpoints (Ollama, vLLM).

## Quick Start & Production Deployment

```sh
# Local dev mode using your existing kubeconfig (127.0.0.1 only)
git clone https://github.com/QuanBlue/k9w
cd k9w
make build
./bin/k9w serve --dev-kubeconfig
```

For shared team access across one or multiple clusters, run the distroless image (`ghcr.io/quanblue/k9w:edge`) or install the **Artifact Hub Helm chart** (`artifacthub.io/packages/helm/k9w/k9w`) with TOTP/Passkey 2FA, encrypted user backups, and per-cluster Viewer / Editor / Admin roles.

👉 Explore live documentation and walkthroughs at **[k9w.dev](https://k9w.dev/)** and **[github.com/QuanBlue/k9w](https://github.com/QuanBlue/k9w)**.
