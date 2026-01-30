# 🧬 Project Evolution

## 2026-01-05: Infrastructure Cost Optimization (Edge Caching)
**Decision**: Implement L1 Memory Caching & Non-blocking writes to eliminate KV costs in dev and reduce latency in prod.
- **Problem**: Rate Limiting and Tenant Resolution middleware were exhausting free tier KV limits (1000 writes/day) during local development.
- **Solution**: 
  - **Tenant Resolution**: L1 Memory Cache + L2 KV (Async).
  - **Rate Limit**: Pure Memory Strategy (Zero KV usage globally) to fit Free Tier strict limits.
- **Impact**: Zero cost for local dev, sub-millisecond tenant resolution, and fail-safe middleware.

## 2025-12-20: API/UI Tenant Synchronization
**Decision**: Implement `X-Tenant-ID` propagation from Admin UI to API to ensure local/E2E test reliability.
- **Problem**: Subdomain-based tenant resolution fails on `localhost` without complex DNS setup.
- **Solution**: API returns `organizationId` on login/session, Admin UI captures it and sends it as a custom header in all subsequent requests.
- **Impact**: Stabilized Approval API and allowed E2E tests to pass in standard development environments.

## 2025-12-18: The SaaS & Strategy 2025 Pivot
**Decision**: Shift from pure CMS to "Managed Platform" (SaaS).
- **Architecture**: Confirmed `Cloudflare for SaaS` (SSL) + Single D1 (`tenant_id`) for scalability.
- **Business Model**: "Abundance" strategy. All verticals available, monetization via Usage (Upsells) and Volume.
- **Critical Feature**: Forms module elevated to P0.

## 2025-12-17: Vertical Testing Structure
**Decision**: Organize tests by "Vertical" (Blog, Platform) instead of generic functional folders.
- Created `vertical-blog.yaml` and `vertical-platform.yaml`.
- Implemented Role Visibility in Admin UI (Platform Admin vs Tenant Admin).

### [2025-12-12] UI Unification (Ziro Design System)
**Context**: Need for a distinct, premium visual identity.
**Decision**: Adopted "Ziro Design System" (translucency + depth) as the standard.
**Impact**: Unified all admin/web components under `glass` utility classes.
