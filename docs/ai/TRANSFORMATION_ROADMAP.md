# Clothing brand transformation roadmap

Only the phase explicitly requested by the user is in scope. Preserve business behavior in every phase.

| Phase | Scope                                                                                              | Gate                                                                                                |
| ----- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| CB-1  | Project overview, agent instructions, design intelligence, Figma evidence, and roadmap             | Documentation only; no application behavior changes                                                 |
| CB-2  | Establish Men’s Identity brand guidance and fashion art direction from available Figma evidence | Name spelling is confirmed; record the official logo/wordmark as pending and exclude sample-kit branding |
| CB-3  | Map approved global tokens and modernize shared components | Implemented; scoped lint and desktop browser review passed. Full lint has unrelated existing errors; build page-data collection is blocked by denied Stripe network access; mobile viewport review is pending |
| CB-4  | Navigation, footer and homepage | Implemented: responsive announcement/header and keyboard-aware mobile drawer, dynamic category discovery, editorial hero fallback, existing product sections, support facts, and responsive footer. Validation and rendered review recorded in the CB-4 completion report. |
| CB-5  | Product listing, cards and details                                                                 | Keep existing filters, sorting, pagination, APIs, galleries, variants and inventory behavior        |
| CB-6  | Cart and checkout                                                                                  | Preserve cart state, validation, PKR totals, Rs. 360 shipping, Stripe/COD and payment recovery      |
| CB-7  | Authentication and customer account                                                                | Preserve routes, authorization, validation, order history and tracking                              |
| CB-8  | About and Contact                                                                                  | Use supportable brand copy; retain existing forms, FAQ and policy destinations                      |
| CB-9  | Admin branding consistency                                                                         | Preserve admin permissions, data management and operational workflows                               |
| CB-10 | Responsive and regression verification                                                             | Inspect 320/390/768/1024/1440 CSS px, loading/empty/error states, and customer/admin journeys       |

## CB-1 findings to carry forward

- Display name Men’s Identity is confirmed; approved logo/wordmark remains unresolved against the supplied Figma sample branding.
- Use actual business requirements: PKR, Rs. 360 flat shipping, Stripe and Cash on Delivery, live catalog, and current pricing calculation. Ignore sample Figma tax/free-shipping/USD content.
- Full Figma token/variant/mobile coverage is incomplete; see [FIGMA_REFERENCE.md](FIGMA_REFERENCE.md).
- Existing live catalog must be converted through admin workflows. No database records were changed during CB-1.

## CB-4 implementation notes

- Storefront branding uses the approved text name “Men’s Identity”; no logo artwork or favicon was introduced.
- Existing search query, account destinations, cart count, mini-cart callback, product/category query hooks, product cards, and checkout shell exclusion remain in place.
- Desktop layout uses the documented 1116px content frame and the recorded 40px announcement bar, 84px header, and asymmetric 440px hero composition. A fresh Figma MCP request was blocked by the connected Starter plan call limit, so no new node measurements or screenshot comparison were available for CB-4.
- No approved campaign photography was present in the local assets. The hero and category image slots use explicit neutral pending-asset treatments; existing electronic imagery was not reused.
- Mobile uses a compact two-row header, visible search, and a modal navigation drawer with focus handling and scroll lock. The footer uses native disclosure groups at narrow widths.
- The category and product records remain dynamic. Any legacy electronics or general-merchandise entries in the live database require manual replacement or editing through the existing admin product/category workflows; no records were changed.
