# Figma reference and coverage

## Primary local design-reference inventory

The project's visual source of truth is the root `design-reference/` directory. It contains 31 supplied kit screenshots plus the developer-supplied combined MI logo reference at `branding/mens-identity-logo-reference.png`. The misspelled `design-refrence/` directory was moved to the required path without altering its images.

For CB-4, inspect `pages/Home.png`, `components/Header.png`, `components/Footer.png`, `components/Products.png`, `components/ButtonandPlaceHolderGeneral.png`, and the relevant color, typography, spacing, grid, iconography, and shadow screenshots. The kit covers desktop composition and grid guides, but no complete mobile or tablet storefront screens. The logo file combines light/dark presentations; separate usable variants and production fashion images are not present. Reinspect relevant files for each task and do not treat screenshot estimates as exact measurements.

Follow this visual source order: latest explicitly approved project instructions; relevant files in `design-reference/`; project design-system documentation; existing application conventions and CB-3 tokens; approved Figma MCP evidence; then professional judgment. Preserve business rules, security, accessibility, and existing functionality across all sources. If a critical reference is missing, record its affected area and continue independent work without inventing exact specifications.

## File and identity status

- Supplementary Figma reference supplied: [Ecommerce Web UI Kit — Community](https://www.figma.com/design/FwPt2vvh6RR71NlhhyjrcE/Ecommerce-Web-UI-Kit--Community-?node-id=92-229). Figma MCP is supplementary to local references and may be unavailable or rate-limited.
- The confirmed brand name is **Men’s Identity**. The kit visibly uses “Ecommerce” and “DevCut” sample branding. The approved MI/wordmark reference is supplied separately in `design-reference/branding/`; usable individual variants remain needed.
- The file appears to be an apparel-capable community UI kit. Its sample products/images are clothing, but the content includes unsupported business claims, USD prices, free shipping and tax. Actual application requirements remain PKR, Rs. 360 flat shipping, Stripe/COD, dynamic catalog data and the current existing pricing calculation. Do not adopt the sample's tax/free-shipping content.

## MCP inspection record

- `get_design_context` on outer canvas `92:229` first returned that no layer was selected. `get_metadata` identified child frame `1176:525` (`Homepage`); `get_design_context` on that frame then returned structured reference code and a screenshot successfully.
- Retrieved full homepage frame: `1176:525`, 1440 × 3502 px. Its visible sections and measurements are documented in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
- Top-level Figma pages listed by metadata: Foundations (`80:50`, including Colors `0:1`, Spacing & Grid `80:52`, Typography `315:76`, Iconography `797:72`, Shadows & Blurs `810:509`); Components (`127:332`); Website Pages (`65:150`: Sitemap `3579:6006`, Homepage `92:229`, Product `123:313`, Listing `127:330`, Cart `123:314`, Checkout `123:315`, After Payment `127:333`, Authentication `201:341`, Profile `127:331`); Admin Pages (`1303:2`: Login `1303:302`, Dashboard `1305:649`, Products `1305:644`, Add Product `1978:3270`, Orders `1305:645`, Customers `1305:646`, Reviews `1305:647`, Settings `1305:648`); About `1679:188`.
- Frame metadata was returned for the homepage, listing, checkout, authentication and admin dashboard. Homepage variables were returned. Cart and Profile metadata calls did not return node metadata.
- Further Figma variable requests hit the connected plan's MCP call limit. Colors, spacing, typography, iconography, shadows and additional page contexts are therefore not fully inspected. Do not represent this reference as complete.

## Responsive evidence

- The Spacing & Grid foundation includes desktop 1440 px, tablet 1024 px, and mobile 390 × 844 px grid-guide frames. Metadata describes 12 columns for desktop/tablet and a mobile label ending “Column number: 4px”; the mobile column annotation is ambiguous and needs visual inspection.
- No mobile homepage, product, listing, cart, checkout, auth, account, or admin screen render was retrieved. The 390 px frame is a grid guide, not a verified responsive storefront screen.

## Component/page mapping

| Figma area | Available evidence | Coverage / conflict |
| --- | --- | --- |
| Homepage | Full context and screenshot; node `1176:525` | Desktop hero, header, benefits, product sections, category CTA and footer; sample brand/content only |
| Product | Page listed as `123:313` | Detailed frame not verified in this CB-1 pass |
| Listing | Metadata at `127:330` | Filter sidebar includes category, color, size and price; app only supports existing category/price/stock/discount filters |
| Cart | Page listed as `123:314` | Metadata call did not return a frame; inspect in a future Figma pass if accessible |
| Checkout | Metadata at `123:315` | Sample shows USD, free shipping and tax; conflicts with PKR, Rs. 360 and the existing pricing calculation. Preserve Stripe/COD |
| After Payment | Page listed as `127:333` | Detailed frame not verified |
| Authentication | Metadata at `201:341` | Desktop login/signup/recovery frames visible in metadata; sample social-login elements must not create unsupported auth behavior |
| Profile | Page listed as `127:331` | Metadata call did not return a frame |
| Admin | Dashboard metadata at `1305:649` | Desktop dashboard only; sample dollar values; admin subpages not verified |
| Components | Component page listed as `127:332` | Full component library and states not retrieved |

## Assets

The homepage context included temporary Figma asset URLs for sample marks, icons, clothing photography, product imagery, payment marks and hero decoration. Those URLs are intentionally not stored here. The approved Men’s Identity logo reference is local; no production fashion photography or separate logo export is available. Do not reuse template social/payment marks without verification.
