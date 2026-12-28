# Frontend implementation rules

These rules apply to every Men’s Identity frontend implementation, modification, refinement, and new UI feature. Preserve existing business behavior, security, accessibility, APIs, validation, state management, and the feature-based architecture.

## Authority and required reading

Before each frontend task, read the complete installed `frontend-design` skill at `C:\Users\DELL\.codex\skills\frontend-design\SKILL.md`, `AGENTS.md`, `ai/skills/anti-generic-ui-design/SKILL.md`, and the relevant project design documentation. Report a missing required skill instead of claiming to have used it.

Use this visual priority: (1) latest explicitly approved project instructions, (2) actual local `design-reference/` screenshots and assets, (3) project design-system documentation, (4) existing application conventions and CB-3 tokens, (5) approved Figma MCP evidence, and (6) professional judgment for genuinely missing details. Identify conflicts. Never invent exact reference specifications. Figma MCP access is supplementary; work from sufficient local references when MCP is restricted.

## Before implementation

Reinspect the relevant complete screen, related components, design foundations, responsive references, and supplied logo, icon, illustration, and product assets for every task. Compare them with the existing screen. Analyze purpose, customer intent, content hierarchy, navigation, container and grid geometry, typography, color, image crops, spacing, controls, interaction states, loading/empty/error states, and responsive behavior. Record a concise implementation plan before coding. Inspect the current CB-3 `globals.css`, local fonts, Tailwind v4 tokens, shared controls, and spacing rules where applicable; preserve useful existing work.

Follow the approved desktop composition closely. Maintain its hierarchy and identity across laptop, tablet, and mobile. Use mobile/tablet references when available; otherwise adapt columns, navigation, spacing, typography, and images for usability without merely shrinking the desktop view or needlessly changing section order. Prevent overflow and preserve touch targets and keyboard access.

Reuse semantic tokens and existing components. Justify any necessary new token and document it in `DESIGN_SYSTEM.md`. Avoid arbitrary colors, fonts, spacing, extra containers, gradients, and decorative effects. Keep source architecture and business behavior intact.

## Brand and photography

The supplied MI monogram and Men’s Identity wordmark reference is at `design-reference/branding/mens-identity-logo-reference.png`. It shows light and dark presentations. Preserve its proportions and appearance; never replace it with the kit’s Ecommerce/DevCut branding or an invented mark. The supplied file is a combined raster reference, so obtain separate usable variants before placing the logo in application UI, favicon, or social exports. Do not crop, trace, redraw, or substitute text as the approved artwork.

Use supplied production fashion images when available and match the relevant reference’s crop, aspect ratio, and presentation. If an exact image is missing, identify it, use an approved alternative if available, or request the image/approval. Do not fill gaps with unrelated stock imagery or claim a substitute is an exact match. Product and category content remains dynamic.

## Workflow and completion gate

Skill inspection → reference research → existing code analysis → design-system review → complete screen analysis and short plan → implementation → responsive adaptation → browser verification → visual comparison → refinement → final verification and report.

When tools permit, run the application and capture rendered desktop, tablet, and mobile views. Compare them with local references, inspect hierarchy, geometry, type, colors, imagery, focus and interactive states, then fix in-scope differences and recheck. State exactly which viewports and interactions were tested. Never claim exact visual fidelity without an actual rendered comparison. Do not mark a task fully complete while important verification remains outstanding.

For every implementation report, list the skills and reference files inspected, screen/components changed, tokens and logo/images used, responsive decisions, files changed, preserved functionality, browser/viewport and technical checks, remaining visual differences, missing assets/references, and unverified behavior.

Business invariants: Men’s Identity branding, PKR, Rs. 360 flat shipping, Stripe and Cash on Delivery, dynamic products/categories, and existing inventory, pricing, authentication, cart, checkout, payment, and API behavior. Sample screenshots cannot override them.
