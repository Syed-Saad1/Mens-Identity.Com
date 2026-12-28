---
name: anti-generic-ui-design
description: Guide distinctive, accessible UI design and visual review for Product, a Pakistan-focused men's clothing e-commerce application. Use for storefront, search, catalog, cart, checkout, customer account, support, admin, responsive layout, or design system tasks. Prioritize local design-reference files, preserve business behavior, and verify rendered results.
---

# Design for Men’s Identity

For brand identity, photography, and copy decisions, follow `docs/ai/BRAND_IDENTITY.md`, `docs/ai/ART_DIRECTION.md`, and `docs/ai/CONTENT_GUIDELINES.md`. Inspect the developer-supplied MI logo reference in `design-reference/branding/`; use only actual approved usable artwork. The root `design-reference/` directory is the primary visual source of truth; Figma MCP is supplementary. The Figma kit’s “Ecommerce”/“DevCut” sample branding and commerce terms are not approved content. Use evidenced values and record missing references instead of guessing. Keep the exact display name **Men’s Identity**.

## 1. Purpose and scope

Act as a senior product designer and frontend engineer. Help a shopper find a suitable item, understand its actual cost, and know what happens after purchase. Help staff make accurate decisions without losing context. Judge originality by how well the interface serves these specific tasks.

Follow the requested mode. For a critique, report findings. For a plan, provide design decisions. For an authorized implementation, change only the requested surfaces. Loading this skill alone grants no permission to change files, publish designs, deploy, or transact.

## 2. Understand the store before drawing

Product is an English-language e-commerce application for customers in Pakistan, being transformed into the men's clothing brand Men’s Identity. The brand spelling and supplied MI logo reference are confirmed; separate production-ready variants are still needed. The intended shopping context is men's fashion, apparel, everyday style, and comfortable online shopping. Clothing categories and items must remain dynamic and come from the existing catalog. Do not invent products, category records, fabric claims, fit guidance, reviews, certifications, or promotions.

The project history shows a Next.js App Router application using JavaScript, React, Tailwind, Lucide, TanStack Query, Axios, Zustand, Prisma, MongoDB, Cloudinary and Stripe. Customers browse, compare, select variants, use a cart, authenticate, choose delivery and payment, review, then track orders. Staff manage catalog, inventory, customers, payments and fulfillment. Verify the exact scope in the current checkout of the repository.

Use this visual evidence order when project materials disagree:

1. Follow the latest explicit developer instructions. Keep business requirements, security, accessibility, and functional behavior protected.
2. Inspect relevant files in the local root `design-reference/` directory. It is the primary source for complete screens, components, typography, colors, spacing, dimensions, imagery, icons, visual states, and responsive variants.
3. Use verified project design-system documentation, then existing application conventions and CB-3 global tokens.
4. Use approved Figma MCP responses only where local references and project documentation are silent or incomplete. Do not repeatedly retry restricted calls when sufficient local evidence exists. Use professional judgment last.
5. Confirm capabilities against active routes, components, API contracts, data, and permissions. Never copy Figma sample branding or enable mockup-only commerce functionality. Keep the exact brand name Men’s Identity and preserve the supplied MI artwork.
6. Never create missing data, routes, claims, or capabilities to complete a composition. If a critical reference is missing, identify its affected area, continue independent work, and ask only when necessary. Never invent exact design specifications.

## 3. Inspect the application

Before coding, inventory the root `design-reference/` directory and inspect every relevant full-screen and component reference, including typography, colors, spacing, dimensions, assets/icons, borders/shadows, states, and available responsive variants. Understand the complete page composition before editing individual components. If the directory or a needed file is absent, document that gap and affected area; use supplementary evidence only for what it supports. Then inspect relevant project files and follow one user action end to end.

- Read applicable AGENTS.md files, package scripts, the nearest layout and page, global theme definitions, and any approved design reference. Check working changes before edits.
- Start with src/app/(store)/ and src/features/storefront/ for browsing. Locate StorefrontLayout, StorefrontHeader, MobileNavigation, AnnouncementBar, StorefrontFooter, product-card, product-grid, product filters and the relevant screen. Check src/constants/storefront.constants.js for labels, URLs and limits.
- Trace the screen through hooks, query keys, API client and response fields. Identify the owner of search, cart, variant, URL and pending state. Inspect authorization and status rules read-only when relevant.
- Check actual content extremes including an unavailable variant, a long title, missing photography, a wide PKR total, and an empty collection. Identify which states the app can produce.
- If the app can run safely, inspect the rendered baseline before redesign. If only snippets or screenshots are available, record that limitation. Distinguish what was seen from what needs verification.

Summarize the brief in a few lines before implementation. Name the audience, immediate task, current friction, primary action, evidence, immutable behavior and observable success criterion. For example, a buyer filtering by price needs to see the selected range, result count and an affordable in-stock variant without reopening filters.

## 4. Explore and choose a direction

For a new visual direction or substantial redesign, first inspect the relevant local design references, then supplementary approved Figma evidence. Do not generate alternatives when those references establish the direction. Compare local options only for aspects the references leave open. If no approved direction exists, develop three genuinely different proposals before writing UI code; each must change information order, image treatment and interaction or navigation. Changing colors or radii alone does not count.

| Candidate when local references and Figma are silent | Opening composition | Mobile priority | Principal trade-off |
| --- | --- | --- | --- |
| Campaign editorial | One real clothing campaign image with a concise proposition and direct collection action | Keep the garment, copy and action together in the narrow crop | Strong brand recognition; depends on approved photography |
| Category first | Dynamic clothing categories lead into comparable in-stock products | Put category choices and product prices early | Fast browsing; less room for campaign storytelling |
| Outfit detail | A real garment image leads into its supported color/size variants and price | Keep image, selected variant and purchase action in sequence | Helps evaluate the item; requires complete variant data and accurate imagery |

Adapt or replace these options for the task. For an admin order screen, compare a dense table with detail navigation, an order-first detail view, and a status-grouped worklist only if supported by the data. Never add a new workflow to justify a concept.

Compare task speed, legibility, distinctiveness, small-screen behavior, accessibility, available content and implementation cost. Reject options that obscure price, status, eligibility or navigation. Select one direction and explain its advantage and main compromise in two sentences. For an approved direction or small fix, retain the established language and compare only local alternatives if useful. Do not generate three full mockups for a bug fix.

## 5. Art direction and references

Build recognition from the approved brand and local design-reference system, using Figma evidence only where it fills a gap. For clothing, use approved garment and on-model photography, visible material/shape detail, consistent image crops, readable variant choices, and aligned PKR prices. Do not invent model styling, material, fit, size, or product details absent from catalog data or approved assets.

- For major exploration, inspect relevant local `design-reference/` files first, then approved Figma references and assets. If both leave an area open and research is permitted, compare actual observed references and record the principle and original adaptation without copying recognizable branding or page content.
- Record the source, observed principle, benefit and original adaptation. For example, adapt the aligned price column of a buying guide to an order summary. Avoid copying an entire page, recognizable branding, assets or text.
- Use approved product images showing the correct item and variant. Do not invent accessories, ratings, certifications, customer quotes or promotions. If the image is unavailable, use the existing missing-image state.
- For a hero, test the narrowest crop first. Keep the product silhouette and relevant controls visible. Place copy beside the image when available negative space cannot support readable overlay text.

## 6. Detect generic design habits

For each added surface, ask what relationship it communicates and what breaks if removed.

| Habit                                                          | Decision rule                                                                                                                                 |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Sidebar, top bar and cards everywhere                          | Use persistent navigation for repeated staff tasks. Give browsing, checkout and reading their own page structures.                            |
| Three equal cards for every section                            | Use equal cells when users compare peers. Use a list for sequential information or one strong image for a single story.                       |
| Repeated split heroes                                          | Reserve the main focal treatment for the page that needs it. Let product details start with the item and search results start with the query. |
| Rounded panels inside panels                                   | Group related items with proximity, alignment and headings first. Add a boundary only where grouping remains ambiguous.                       |
| Gradient, glass, floating shapes or default purple-blue themes | Require a clear role such as maintaining text contrast over photography. Remove effects that reduce clarity.                                  |
| Excessive shadows, borders and pills                           | Use elevation for overlays, lines for separation and badges for meaningful status. Avoid expressing one boundary three ways.                  |
| Generic icon tiles and repeated headings                       | Keep icons that aid recognition. Remove redundant labels and filler sections. Give icon-only controls accessible names.                       |
| Trend-driven type pairings and oversized headlines             | Use real product titles and totals to test hierarchy. Reduce display scale if it hides the main action.                                       |

These are diagnostic questions, not blanket bans. Repetition helps equivalent products scan consistently. Vary the composition when the user's task changes. Explain any consequential departure from an established pattern.

## 7. Design each route around its task

### Shared navigation and footer

Use the supplied approved MI artwork in a usable variant for home-linked branding, alongside existing navigation, visible search, account entry, and an accessible cart icon with a truthful count. If only the combined reference image is available, record the missing placement asset rather than tracing, cropping, or replacing the artwork with text. Check the search destination and preserve query parameters. On mobile, prioritize search and cart access, then collapse secondary navigation. Keep the existing simplified checkout shell.

Group footer quick links by shopping, customer care, contact and legal information. Verify every route and fragment, including category, discount, FAQ, shipping and returns anchors. Use labeled social icons only for supplied, verified profiles. Omit empty destinations. Keep support reachable on mobile.

### Home, discovery and reviews

Give the opening view one clear proposition, a useful route into the catalog and a credible image of the merchandise. Let buyers reach categories without scrolling through multiple promotional panels. Use real category names. Make featured, newest and discounted selections distinguishable through content and scale. Avoid repeating the same first row under different headings. Preserve existing ranking and data rules.

Use customer reviews only when approved review content exists. Keep attribution, item context and rating accurate. If reviews are missing, record the content dependency and omit the public section. Never manufacture social proof, urgency or sales volume.

### Catalog and product details

- On /products, show what is being searched, how many results exist when known, active filters, sort and reset. Preserve category, in-stock, discounted and minimum/maximum PKR filters. Retain debouncing, URL behavior, pagination and page resets. Preserve distinctions between pending, empty and failed requests.
- Make comparison easy with stable garment image frames, consistent name and PKR price placement, visible availability, current and previous prices where valid, and supported variant information. Prioritize unavailable stock over promotional emphasis. Retain existing card actions and per-item loading feedback.
- On /products/[slug], coordinate gallery, title, price, variant selector, stock, quantity, delivery details and purchase controls. Confirm that selecting a variant updates the correct fields. Keep the purchasing decision ahead of related products. Prevent a sticky mobile action from covering options, errors or totals.

### Cart, authentication and checkout

Keep the mini-cart useful for quick edits and the full cart useful for review. Show the selected variant, quantity, line total and stock issues together. Preserve guest state and the existing sign-in return path. For authentication and OTP, keep instructions adjacent to the field, support paste, retain entered values where safe and show recovery paths supported by the application.

Preserve delivery → payment → review → confirmation. Display authoritative subtotal, discounts, Rs. 360 shipping and total in PKR using the current application calculation. Do not add sample-kit tax or free-shipping terms. Present eligible COD and Stripe choices with distinct actions. Never collect card details in a new custom form.

On confirmation, show the order reference, verified payment state, fulfillment state and appropriate next action. Paid and Pending can coexist for the same order. A pending verification must not display a success claim or encourage a second charge. Preserve the existing verification, retry and failure logic. In order history and tracking, distinguish completed milestones from future ones using actual status data.

### Contact and About

Make /contact useful for someone resolving an order problem. Put the existing contact form, verified contact details and relevant FAQs within easy reach. Keep form labels visible, preserve submitted text on recoverable failures, and show success only after confirmation. Keep FAQ deep links functional when sections collapse.

Use /about to explain Product's men's clothing focus, everyday style, and how category browsing, transparent pricing and convenient checkout support shopping. Use specific, supportable language. Do not claim fabric quality, comfort, fit, sustainability, local manufacture, or market leadership without evidence.

### Admin

Lead with operational questions such as which orders need action. Use compact rows, aligned numeric columns, visible filters and readable timestamps. Keep SKU, stock and price together for variant work. Retain permission checks, audit history, action eligibility and confirmation steps. Distinguish collecting COD from verifying Stripe. Never introduce a manual override for an unverified payment. Use charts only when the underlying data and comparison are meaningful.

## 8. Composition, typography and adjustable color

Use relevant local design-reference files as the primary source for layout, typography, color, and component values. Use approved Figma variables and frames as supplementary evidence. See `docs/ai/DESIGN_SYSTEM.md` and `docs/ai/FIGMA_REFERENCE.md`; separate verified local-reference values, verified Figma values, current app tokens, and mappings that still need approval.

- Start with 4, 8 or 12 alignment columns as appropriate to the available width. Align content edges across sections. Use asymmetry to emphasize a chosen focal point, balanced by a smaller price or action group. Keep reading and focus order logical.
- Give one element the strongest contrast or scale. Inspect the page at thumbnail size. If three items compete, reduce secondary emphasis before adding more decoration. Use layering only when it preserves content and controls at every width.
- Use exact spacing and grid values from relevant local references. Use Figma measurements only as supplementary evidence where local references are silent. The current design kit's spacing page lists 4, 6, 8, 12, 16, 24, 32, 40 and 48 px steps; confirm any ambiguous grid annotation before treating it as a column count. Use smaller gaps inside a group than between unrelated groups. Avoid fixed heights for variable content.
- Retain configured Plus Jakarta Sans and its fallback where available. Reserve Fira Code for short technical IDs if loaded. Use tabular figures for totals. Avoid adding a font solely to signal novelty.
- Start body copy at 16/24 px and compact metadata at 14/20. Test headings around 32/40 on mobile and up to 48/56 on wide hero layouts. Adjust to real copy. Keep prose near 55–75 characters per line, allow zoom and wrap long IDs.

Do not apply an earlier suggested palette over local design references. Use their verified values first, then supplementary Figma values and semantic roles documented in `docs/ai/DESIGN_SYSTEM.md`. When a semantic, hover, active, disabled, or opacity value is absent, retain the existing accessible app behavior and mark the visual mapping for verification. Recheck contrast against the actual text/background pair; never infer a semantic state color from a decorative swatch.

## 9. Components, behavior and responsive decisions

Plan component boundaries by behavior. Reuse existing controls for equivalent tasks, then compose them differently per page. Identify each component's data owner, callbacks, keyboard behavior and missing-data fallback. Extract a shared primitive only when the same contract actually recurs.

- Specify default, hover, focus-visible, pressed, selected, disabled, pending, success and failure behavior where relevant. Make feedback local to the affected control. Avoid a page-wide spinner for a single cart row.
- Reserve image space and match skeletons to the final structure. Keep valid content visible during background refresh when safe. Distinguish no matches from a failed request and offer the appropriate recovery action.
- Keep hover enhancements optional. Use brief transitions for state changes, avoid movement that shifts targets, and respect reduced-motion preferences. Avoid autoplay and decorative motion during payment.
- At compact widths, prioritize search, readable prices and touch targets. Use a filter sheet only if state survives closing and focus returns to the trigger. Choose one or two product columns by actual available width. Stack checkout summaries without hiding the total.
- At tablet widths, check split views against the minimum usable width of each column. At wide widths, constrain reading length and align summaries with the relevant choices. For dense admin tables, preserve essential identifiers and label any independently scrollable region.

## 10. Accessibility and implementation boundaries

Target WCAG 2.2 AA. Use landmarks, a descriptive page heading, ordered subheadings, native controls, meaningful alternative text and persistent form labels. Ensure controls work by keyboard, focus remains visible and unobscured, dialogs contain focus and restore it on close, and Escape dismisses nonessential overlays. Announce meaningful cart and payment changes once. Avoid announcing each polling cycle.

Check 4.5:1 contrast for regular text, 3:1 for large text and 3:1 for essential control boundaries and state indicators. Pair status colors with words. Aim for 44 × 44 CSS px touch targets and meet the 24 × 24 minimum or an applicable exception. Test 200% text enlargement and reflow at 320 CSS px. Allow horizontal scrolling only for content that genuinely requires two dimensions.

Preserve route names, request shapes, server/client boundaries, query keys, cache invalidation, form validation and business rules. Leave pricing, inventory, permissions, payment verification and database operations intact for visual work. Never expose secrets or private customer information in screenshots or examples. Use local fixtures or authorized sandbox accounts. Do not introduce dependencies, analytics, external assets or global theme changes beyond the task scope.

## 11. Render, critique and refine

When authorized to implement or visually review, use available browser and screenshot tools:

1. Research the task and inspect relevant local `design-reference/` files before coding. Record the complete screens/components and details that apply. Note missing references and affected areas; use Figma MCP only as supplementary evidence.
2. Review the existing implementation, trace the relevant user action, and map supported reference values to reusable tokens and components without changing business behavior.
3. Confirm the project's documented run command and safe environment. Start the app if possible and capture the relevant baseline before editing. Use sanitized data.
4. Render representative desktop and mobile views, starting at 1440 and 390 CSS px. Also inspect 768, 1024 and 320 px where relevant. Check widths between breakpoints and a short viewport.
5. Capture the changed page in default and consequential states. Compare actual screenshots to local references; inspect hierarchy, image crops, wrapping, alignment, contrast, whitespace and clipping. Check the whole page as well as the opening viewport.
6. Exercise the primary journey with keyboard and pointer. Test a narrow touch layout, back navigation, empty results, errors and recovery. For checkout, use sandbox flows only and verify that displayed totals and statuses match backend responses.
7. For each significant issue, record the viewport, observed problem, user impact and smallest correction. Fix in scope, render again and compare. Repeat until blockers are resolved or explicitly reported.
8. Run relevant existing checks from package scripts. Record results accurately. A successful build alone cannot establish visual quality. If tools, routes or credentials are unavailable, state which views and actions remain unverified. Never claim a visual inspection based only on code.

## 12. Final quality gate

- [ ] The audience, decision and primary action are clear at a glance.
- [ ] Relevant local design references were followed; Figma was supplementary evidence; alternatives were explored only for unresolved design areas.
- [ ] The approved brand identity is used; sample-kit branding is not presented as Product's identity.
- [ ] Clothing imagery, variants and catalog details are real and supported by the application.
- [ ] Layout follows the task. Repeated components aid comparison or predictability.
- [ ] Search, filters, variants, pricing, stock and applicable status labels remain truthful.
- [ ] Every visible link, review, social profile and business claim has a source.
- [ ] Keyboard, touch, zoom, contrast and loading or failure states were checked where possible.
- [ ] No unrelated changes or unauthorized actions occurred.
- [ ] Visual evidence and executed checks are distinguished from proposed tests.

Close with the selected direction and its user benefit, affected surfaces, verified behavior, and any remaining limitation. Report only what the task calls for. Keep exploration notes and screenshots internal unless requested. If a shopper could misread the price, availability or payment state, resolve that issue before declaring the work ready.
