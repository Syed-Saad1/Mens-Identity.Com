<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Product project context

- Product is being transformed into the men's clothing brand **Men’s Identity** for Pakistan. The developer supplied the approved MI monogram and Men’s Identity wordmark reference at `design-reference/branding/mens-identity-logo-reference.png`, showing light and dark presentations. Preserve it; separate usable logo variants and favicon/social exports are still needed. Never redraw it or use the kit’s “Ecommerce” or “DevCut” branding. Follow `docs/ai/BRAND_IDENTITY.md`.
- Before every frontend task, read the complete installed `frontend-design` skill, `ai/skills/anti-generic-ui-design/SKILL.md`, this file, and relevant design documentation. Follow `docs/ai/FRONTEND_IMPLEMENTATION_RULES.md` for the mandatory reference, analysis, implementation, responsive, verification, and reporting workflow. Read `docs/ai/PROJECT_OVERVIEW.md`, `docs/ai/FRONTEND.md`, `docs/ai/FIGMA_REFERENCE.md`, `docs/ai/DESIGN_SYSTEM.md`, `docs/ai/BRAND_IDENTITY.md`, `docs/ai/ART_DIRECTION.md`, and `docs/ai/CONTENT_GUIDELINES.md` as applicable. Report unavailable required skills. Load the Figma `figma-design-to-code` skill before using `get_design_context`.
- Frontend: Next.js App Router, JavaScript, React, Tailwind CSS, feature-based modules under `src/features/`. Keep App Router pages thin and preserve existing layout, API, state, and validation conventions. Backend uses layered API routes/controllers/services/repositories, Prisma, and MongoDB.
- Business invariants: PKR, Rs. 360 flat shipping, Stripe and Cash on Delivery, dynamic category/product records, current product/category relations, variant/SKU/inventory behavior, authentication and authorization, cart, checkout, payment verification/recovery, and order workflows. Follow the application's existing pricing calculation; do not copy Figma sample tax or free-shipping values.
- Do not modify schemas, APIs, backend business logic, auth, payment/inventory/order rules, React Query contracts/cache behavior, Zustand stores, or database content during frontend work. Do not hardcode catalog records or unsupported claims/features. Do not deploy without explicit authorization.
- Design source order: latest explicitly approved project instructions; actual local `design-reference/` screenshots/assets; project design-system documentation; existing application conventions and CB-3 tokens; approved Figma MCP evidence; then professional judgment for missing details. Business requirements, security, accessibility, and functional behavior remain protected.
- Before every UI implementation, inventory `design-reference/` and inspect all relevant complete-screen and component references, including typography, colors, spacing, dimensions, assets/icons, borders/shadows, states, and available responsive variants. Understand the full page composition before editing an individual component. If the directory or a required reference is missing, record the missing coverage and affected area; continue independent work and ask only when blocked. Figma MCP is supplementary: do not repeatedly retry unavailable or rate-limited access when local evidence is sufficient.
- For implementation, review the current working tree and relevant routes/components, map reference values to reusable tokens, implement in the existing architecture, run locally, capture desktop/mobile screenshots, compare against local references, refine mismatches, and verify behavior. Use approved mobile/tablet references when present; otherwise design responsive layouts independently without simply shrinking desktop. Report unverified views honestly and never claim exact fidelity without rendered comparison.
- Phase order: CB-1 documentation and instructions; CB-2 brand identity/art direction; CB-3 tokens/shared components; CB-4 navigation/footer/home; CB-5 listing/cards/details; CB-6 cart/checkout; CB-7 auth/account; CB-8 About/Contact; CB-9 admin branding; CB-10 responsive/regression verification. Do not start a later phase before it is requested.
