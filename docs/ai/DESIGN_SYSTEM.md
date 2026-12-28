# Design system evidence

## Visual source authority and reference availability

For new or changed UI, inspect relevant files in the root `design-reference/` directory first and use them as the primary visual source of truth. It now contains supplied homepage, component, and foundation screenshots plus a combined approved MI logo reference. Complete mobile/tablet storefront screens, production photography, and separate usable logo variants remain missing; see [FIGMA_REFERENCE.md](FIGMA_REFERENCE.md) for the inventory.

Use this priority for visual decisions: latest explicitly approved project instructions; relevant local `design-reference/` files; project design-system documentation; existing application conventions and CB-3 tokens; approved Figma MCP evidence; then professional judgment. Figma values recorded below are supplementary evidence. Do not infer exact values for missing screens or states. Business rules, security, accessibility, and working application behavior remain protected.

## Evidence status

The linked Figma file is titled **Ecommerce Web UI Kit — Community**. The homepage's screenshot and structured design context were retrieved successfully from child frame `1176:525` (under canvas node `92:229`). The confirmed brand name is Men’s Identity, but the file's sample “Ecommerce” branding and “DevCut” footer do not confirm an approved Men’s Identity logo.

Figma variables were retrieved for the homepage node only. A subsequent request for foundation variable sets was blocked by the Figma MCP plan call limit. No exact values below are inferred from screenshots. Existing app token values are read from `src/app/globals.css` and are not approved Figma values.

## Verified Figma color values

| Token name | Exact Figma value | Figma variable/node reference | Existing app token | Intended usage in retrieved context | Required implementation change |
| --- | --- | --- | --- | --- | --- |
| Neutral/Black/B900 | `#0E1422` | Homepage variables, `1176:525` | `--color-primary: #06141b` | Main dark ink, button and promo bar in homepage context | Map only after brand approval; current primary differs |
| Neutral/Black/B800 | `#202533` | Homepage variables, `1176:525` | No exact match | Heading text | Add/map semantic heading token if Figma is approved |
| Neutral/Black/B600 | `#474B57` | Homepage variables, `1176:525` | No exact match | Supporting text | Add/map semantic text token if approved |
| Neutral/Black/B500 | `#5C5F6A` | Homepage variables, `1176:525` | `--color-on-surface-variant: #4a5c6a` (different) | Navigation/body text | Replace or add a role token after contrast review |
| Neutral/Black/B300 | `#878A92` | Homepage variables, `1176:525` | No exact match | Muted labels and placeholders | Add/map a muted text token if approved |
| Neutral/Black/B100 | `#E6E7E8` | Homepage variables, `1176:525` | `--color-outline-variant: #dfe4e3` (different) | Input border and light divider | Align border token if approved |
| Neutral/White/W100 | `#F6F6F6` | Homepage variables, `1176:525` | `--color-background: #f6f7f6` (different) | Pale homepage section background | Align background token if approved |
| Neutral/White/W200 | `#E9E9EB` | Homepage variables, `1176:525` | `--color-surface-container: #e8ebea` (different) | Light neutral surface | Align surface token if approved |
| Neutral/White/W900 | `#FFFFFF` | Homepage variables, `1176:525` | `--color-surface: #ffffff` | White page/card surface | Existing surface is an exact value match |

No Figma semantic success/warning/error colors, hover/active/disabled colors, or opacity values were returned. Keep existing accessible app semantic colors until those Figma values are retrieved and approved; do not infer them from neutral swatches.

## Verified Figma typography

| Figma style | Exact retrieved properties | Figma variable/node | Existing app typography | Status/notes |
| --- | --- | --- | --- | --- |
| Body/Regular | Inter Regular, 14 px, weight 400, line-height `1.75`, letter-spacing 0 | `1176:525` | Plus Jakarta Sans body | Exact Figma value; typography change requires approved direction |
| Body/Medium | Inter Medium, 14 px, weight 500, line-height `1.75`, letter-spacing 0 | `1176:525` | Plus Jakarta Sans body | Exact Figma value |
| Label/Normal — Medium | Inter Medium, 12 px, weight 500, line-height 24, letter-spacing 0 | `1176:525` | Plus Jakarta Sans label | Exact raw values; MCP did not specify line-height unit |
| Label/Loose — Medium | Inter Medium, 12 px, weight 500, line-height 24, letter-spacing 5 | `1176:525` | No exact style match | Generated context represents this tracking as `5%`; confirm unit before implementation |
| Heading/H3/Nomal — Bold | Inter Bold, 24 px, weight 700, line-height 100, letter-spacing 0 | `1176:525` | Plus Jakarta Sans heading | Preserve the Figma style name as returned; line-height unit is unspecified |
| Heading/H5/Normal — Semi Bold | Inter Semi Bold, 16 px, weight 600, line-height 100, letter-spacing 0 | `1176:525` | Plus Jakarta Sans heading | Line-height unit is unspecified |
| Heading/H2/Tight — Semi Bold | Inter Semi Bold, 32 px, weight 600, line-height 100, letter-spacing -3.5 | `1176:525` | Plus Jakarta Sans heading | Generated context represents tracking as `-3.5%`; confirm unit |
| Header/footer wordmark sample | Manrope ExtraBold, 20 px | Homepage design context, `1176:525` | BrandMark currently uses app font tokens | Sample “Ecommerce”/“DevCut” wordmark only; not an approved Product logo |

Exact pricing typography, complete heading levels, font assets, and type styles outside the homepage variables remain unverified.

## Verified layout and spacing

| Figma evidence | Exact value | Reference | Existing app relationship / action |
| --- | --- | --- | --- |
| Homepage desktop frame | 1440 × 3502 px | `1176:525` | This is the only homepage screen size retrieved |
| Desktop content container | 1116 px; centered at x=162 in homepage | Homepage `1176:525`; desktop grid `95:237` | App uses responsive max-width frames; exact fit needs visual comparison |
| Desktop grid annotation | 12 columns, 71 px columns, 24 px gutters, 12 px outer margin, 8 px baseline | `95:237`, spacing/grid node `80:52` | Exact annotations as returned by Figma metadata |
| Tablet grid frame | 1024 × 1194 px; 12 columns, 56 px columns, 24 px gutters, 12 px margin, 8 px baseline | `797:56` / `99:246`, node `80:52` | Grid guide only; no matching tablet website page was verified |
| Mobile grid frames | 390 × 844 px, 24 px gutter and 12 px margin | `814:568` / `96:241`, node `80:52` | Metadata annotation says “Column number: 4px”; likely ambiguous. Do not treat as a confirmed 4-column value until inspected |
| Figma spacing steps | 4, 6, 8, 12, 16, 24, 32, 40, 48 px | Spacing chart under `80:52` | App already has spacing utilities, but not this exact step set |
| Promo bar | 1440 × 40 px | Homepage child `1176:583` | Full-width top band |
| Header | 1116 × 84 px at x=162, y=40 | Homepage `2136:3920` | Contains wordmark, navigation, search, cart and account icons |
| Hero | 1440 × 440 px at y=126 | `1176:577` | Asymmetric copy/CTA left, portrait image right |
| Hero image / backdrop | 255 × 382 px image; 340 × 340 px circle | `2101:1666`, `2122:1213` | Portrait image ratio is approximately 2:3 |
| Feature row | 1092 × 266 px at x=174, y=654; three 328 × 218 px items | `1176:573`–`1176:576` | Equal peer benefits in desktop row |
| Best-selling section | 1092 × 568 px at x=174, y=992 | `1176:563` | Four product cards, each about 256–264 × 434 px |
| Category CTA | 1440 × 304 px at y=1728 | `1176:558` | Full-width split text/image promotion |
| Product list | 1116 × 497 px at x=163, y=2184 | `1176:547` | “Featured”/“Latest” tabs and four cards |
| Footer | 1440 × 629 px at y=2873 | `1771:19893` | Newsletter band plus multi-column footer |
| Checkout desktop content | Checkout frame 1440 × 1422 px; summary 372 × 504 px | `1420:1916`, `1420:1918` | Figma sample shows free shipping, tax and USD; conflicts with actual PKR, Rs. 360 shipping and existing application calculation. Preserve Stripe/COD |
| Authentication desktop | Login 1440 × 1447; sign-up 1440 × 1559; inputs 320 × 69; buttons 318 × 44 | `973:275`, `1205:164` | Desktop design evidence only |
| Admin dashboard | 1440 × 925; sidebar 260 px; top header 72 px | `1613:1827`, `1846:691`, `1846:644` | Sample dashboard uses dollar values; adapt only layout where approved |

## Component and visual properties

- Homepage header includes a 40 px announcement bar; logo; Home/Categories/About/Contact links; 264 px search; cart and account icons.
- Homepage primary button is 44 px high with 24 px horizontal padding, 4 px radius and `#0E1422` fill in the retrieved context. Input field uses a 1 px `#E6E7E8` border, 6 px radius, 15 px horizontal and 10 px vertical padding.
- Benefit icons are 24 px inside 48 px pale icon areas. Retrieved examples include delivery, star, and shield icons.
- Listing metadata includes category, color, size and price filters, applied-filter badges, result count/sort, and product cards. Existing app has category/price/stock/discount filters; it does not currently expose size/color listing filters. Do not add those filters without a separately authorized API/business change.
- No verified hover/pressed/focus/disabled states, component transition timings, motion specs, complete shadow values, or semantic color styles were returned.

## Brand usage and CB-3 implementation mapping

Follow [BRAND_IDENTITY.md](BRAND_IDENTITY.md), [ART_DIRECTION.md](ART_DIRECTION.md), and [CONTENT_GUIDELINES.md](CONTENT_GUIDELINES.md) for the Men’s Identity application of the visual language. The combined approved logo reference is local; separate usable exports remain needed. The Figma values above are evidence from the retrieved homepage; missing states and screens remain unresolved. Do not treat sample branding or sample checkout terms as approved.

| Implementation area | Current source / observed convention | CB-3 mapping work (not implemented here) | Constraint or gap |
| --- | --- | --- | --- |
| Global CSS and Tailwind theme | `src/app/globals.css`, Tailwind v4 `@theme` and `@theme inline` | Map verified Figma neutral roles to semantic CSS tokens, then review utility compatibility and contrast | Existing navy/slate semantic palette differs from Figma neutral values; no code changes in CB-2 |
| Font loading | `src/app/layout.js` imports Plus Jakarta Sans and Fira Code; CSS aliases use Plus Jakarta Sans for sans/display/headline/body | Align approved Inter typography roles only after resolving Figma line-height/tracking units and loading strategy in the authorized phase | Figma homepage lists Inter styles; Manrope ExtraBold is only sample wordmark typography. No font installation in CB-2 |
| Typography tokens | `--text-*` and `--font-*` theme variables in `src/app/globals.css`; headings also use local Tailwind classes | Map Figma body and heading hierarchy to reusable semantic tokens; audit local overrides | Complete hierarchy and product-pricing style are not verified; some Figma raw line-height and tracking units are ambiguous |
| Spacing and layout | `--spacing-stitch-*`, custom spacing utilities, `page-frame`, `page-flow`, `checkout-frame`, `admin-frame` | Reconcile the current spacing steps and frame widths with verified Figma desktop values; define responsive mappings only from inspected references | Figma lists 4/6/8/12/16/24/32/40/48 px steps; mobile screen layouts are not verified |
| Radius and interaction | `--radius-*`, custom `rounded`, state durations, global focus-visible rule and reduced-motion rule | Align button/input radii and interaction states to verified Figma values while retaining keyboard and reduced-motion behavior | Homepage context has 4 px button and 6 px input radius; focus, hover, disabled, animation and semantic-state Figma values are absent |
| Shared buttons and fields | `src/components/ui/submit-button.jsx`, `form-input.jsx`, `otp-input.jsx`, `logout-button.jsx` | Audit dimensions, typography, borders, focus and disabled states against verified component evidence | Full Figma component variants/states were not retrieved |
| Storefront shared UI | `src/components/layout/BrandMark.jsx`, `PageHeading.jsx`; `src/features/storefront/components/StorefrontHeader.jsx`, `StorefrontFooter.jsx` | Align header/footer spacing and navigation to local references; use the approved logo only when separate usable variants are available | Do not reuse sample logo; complete mobile screen references and separate logo exports are missing |
| Product surfaces | `src/features/storefront/components/product-card.jsx`, product grid/gallery and feature product screens | Align image frame, product typography, price hierarchy and supported variant presentation | Product/listing full contexts and universal product ratio are not available; keep data-driven behavior |
| Checkout/admin | Existing checkout components and `src/app/admin/layout.jsx`, admin feature tables/sidebar | Apply the same semantic tokens to dense operational UI; check readable status/table states | Keep PKR, Rs. 360 shipping, current pricing, Stripe/COD and all workflows. Admin status colors/states need evidence and contrast review |

No Tailwind JavaScript configuration was found in the inspected root paths; the current theme is authored in `src/app/globals.css`. Confirm repository configuration before CB-3 edits. No token or component changes are authorized by this CB-2 mapping.

### Proposed semantic mapping for verification

These are role proposals based on the verified homepage swatches, not new Figma variable names and not implemented token values:

| Proposed role | Candidate verified swatch | Evidence | Check before use |
| --- | --- | --- | --- |
| Main text / primary action | `#0E1422` | `Neutral/Black/B900`, homepage `1176:525` | Contrast against each surface and focus states |
| Heading text | `#202533` | `Neutral/Black/B800`, homepage `1176:525` | Contrast and hierarchy |
| Body/supporting text | `#474B57` or `#5C5F6A` | `B600` / `B500`, homepage `1176:525` | Select by verified component role and contrast |
| Muted text | `#878A92` | `B300`, homepage `1176:525` | Check contrast; do not use for essential small text if insufficient |
| Border/divider | `#E6E7E8` | `B100`, homepage `1176:525` | Confirm component and focus separation |
| Pale background | `#F6F6F6` | `Neutral/White/W100`, homepage `1176:525` | Confirm section usage |
| Light surface | `#E9E9EB` | `Neutral/White/W200`, homepage `1176:525` | Confirm surface role |
| White surface | `#FFFFFF` | `Neutral/White/W900`, homepage `1176:525` | Verified exact value match with current surface |

Keep the existing semantic success/warning/error tokens until Figma semantic values are available and contrast is checked. Do not infer semantic colors from neutral swatches.

### Accessibility contrast note

Approximate WCAG contrast ratios calculated from the verified swatches against white: `#0E1422` 18.39:1, `#474B57` 8.71:1, `#5C5F6A` 6.36:1, and `#878A92` 3.45:1. The muted `#878A92` swatch does not meet 4.5:1 for normal text on white; reserve it for non-essential text or larger text there, or verify another approved pairing before using it for essential small labels. Check every actual text/background pair in CB-3, including interactive states. These calculated ratios are accessibility analysis, not a claim about Figma-specified semantic pairings.

## CB-3 implementation record

### Implemented semantic colors

The Tailwind v4 `@theme` in `src/app/globals.css` now uses the verified homepage neutral swatches for core roles: primary `#0E1422`, heading/on-surface `#202533`, secondary `#474B57`, accent/body-muted `#5C5F6A`, subtle text/outline `#878A92`, light border/divider `#E6E7E8`, light surface `#E9E9EB`, background `#F6F6F6`, and white surface `#FFFFFF`. Existing `slate-*` utility names remain as compatibility aliases into this neutral ramp; some neighboring shade aliases resolve to the same verified swatch because Figma does not define a complete ramp.

Existing success, warning, and error semantic values were retained because no corresponding Figma values were retrieved. Information colors (`#1D4ED8`, `#EFF6FF`, `#1E3A8A`) are provisional application semantics because Figma did not provide an information state. Input boundaries use `#878A92`, rather than the verified Figma divider `#E6E7E8`, to meet non-text contrast against white and `#F6F6F6` surfaces. Keep `#E6E7E8` for light dividers where a 3:1 boundary is not required.

### Typography, spacing, and shared controls

- Inter is loaded locally through `@fontsource-variable/inter` (OFL-1.1; installed package `6.0.0`) and is the sans, display, headline, title, body, and label family. The Latin variable WOFF2 was verified non-empty (46,628 bytes). Fira Code remains the locally loaded monospace face for identifiers and technical data. No external runtime font request or Google font request is used.
- Body text uses verified Inter 14 px regular/medium with the retrieved `1.75` line-height ratio. Other existing scales remain where Figma measurements are missing. Heading line-height/tracking and label line-height/tracking values remain provisional because the MCP output's units were ambiguous. Product price styling also remains unverified.
- Added the missing Figma spacing steps 6, 12, and 40 px and explicit 15 px horizontal / 10 px vertical control padding. The shared `page-frame` uses the verified 1116 px desktop max width and responsive gutters from 12 to 40 px. Checkout/admin frame widths remain unchanged because their approved measurements are incomplete or conflict with sample content.
- `SubmitButton` uses the retrieved 44 px height, 24 px horizontal padding, 4 px radius, and primary color. `FormInput` uses a 44 px minimum height, 15 × 10 px padding, 6 px radius, and accessible input border. `LogoutButton` follows the shared secondary control geometry. OTP cells use the 6 px control radius and a visible focus outline. Component APIs, handlers, validation, and submission behavior are unchanged.
- No general-purpose button library or unused component primitives were added. Feature-local badges, alerts, drawers, and modals continue consuming semantic utilities; their Figma states were not sufficiently documented to restyle in this phase.

### Responsive, accessibility, and visual limitations

The global page frame follows the verified 1116 px desktop content width and 12 px minimum gutter; checkout and admin frames keep their existing responsive rules. Figma mobile evidence is a grid guide only, so 320/390/768/1024/1440 px behavior still requires browser review. No shadow tokens were changed or added because the available shadow definitions were not retrieved; existing Tailwind shadow utilities remain unchanged.

Contrast review: on white, `#202533` is 15.29:1, `#474B57` is 8.71:1, `#5C5F6A` is 6.36:1, and `#878A92` is 3.45:1. On `#F6F6F6`, `#878A92` is 3.20:1. `text-subtle` is reserved for non-essential or large text on light surfaces; `text-muted` is the readable normal-size alternative. White on primary `#0E1422` is 18.39:1 and white on secondary `#474B57` is 8.71:1. Retained success/warning/error foregrounds against their containers are 7.09:1, 7.58:1, and 7.83:1 respectively; provisional info foreground on its container is 9.52:1. Input boundary `#878A92` exceeds 3:1 against white and `#F6F6F6`. The focus outline uses `#0E1422`, 3 px width, and 3 px offset. Disabled controls use explicit surface/text tokens and retain native disabled state.

`src/app/fonts/FiraCode-Variable.ttf` is a pre-existing zero-byte, unreferenced file. It was not integrated; Fira Code continues to load from its validated Fontsource package. Browser-rendered visual comparison and viewport checks remain pending; report them only after execution.

### CB-3 verification outcome

- Scoped ESLint passed for `src/app/layout.js` and the four changed shared controls. Repository-wide `npm run lint` still reports four pre-existing errors in unrelated checkout/admin files and two hook dependency warnings; those files were not changed in CB-3.
- `next build` compiled successfully and passed its TypeScript stage. Page-data collection then failed because the existing payment reconciliation module calls Stripe `accounts.retrieve()` during route-module evaluation; outbound Stripe access is denied in this environment. The build was not made to contact a live Stripe account.
- Browser review confirmed desktop rendering of the existing storefront and login form, local font appearance, shared field/button styling, and visible keyboard focus. Mobile viewport rendering and 320/390/768/1024 px visual checks remain unverified because the available browser surface did not expose a viewport override.
- No business workflows, API contracts, authentication, payment, inventory, query, or cart logic were changed. Figma shadow, semantic-state, and mobile component references remain incomplete.
