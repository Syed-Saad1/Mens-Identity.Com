# Frontend architecture and implementation rules

## Existing organization

- `src/app/` owns App Router routes/layouts: `(store)`, `(auth)`, `admin`, and `api`.
- `src/features/storefront/`, `auth/`, `cart/`, `category/`, `product/`, and `admin/` group UI, hooks, API wrappers, schemas, and feature-specific helpers.
- Shared checkout, order, and layout pieces live under `src/components/`; global Tailwind theme and utilities are in `src/app/globals.css`.
- Backend API route handlers are in `src/app/api/v1/`; controllers, services, repositories, utilities, and validators are layered under `src/`.

## Reusable frontend pieces

- Storefront: `StorefrontLayout`, `StorefrontHeader`, `MobileNavigation`, `AnnouncementBar`, `StorefrontFooter`, `HomeHero`, `HomeCategories`, `HomeProductSection`, `HomeSupport`, `ProductCard`, filters, pagination, gallery, variant selector, quantity selector, purchase actions, delivery info, and related products.
- Cart/checkout: cart item/summary/quantity, mini-cart drawer, address forms, payment selection, order review, confirmation, and tracking components.
- Auth/account: login, registration, verification, password reset/recovery, account order history/details/tracking.
- Admin: sidebar, dashboard/analytics, category/product/variant forms and tables, customer/order/payment tables and detail actions.
- Shared primitives include `BrandMark`, `PageHeading`, UI form/OTP/submit controls, status badges, and dialogs.

## Data and state patterns

- Feature API modules call the shared Axios `api` client and unwrap existing response fields; preserve endpoint paths and response contracts.
- TanStack React Query hooks own server state, query keys, stale-time, pending/error states, and invalidation. Preserve keys/cache behavior.
- Zustand owns guest cart persistence/sync; customer cart state merges through existing hooks. Do not replace this with local-only UI state.
- Existing Zod/React Hook Form and feature validators define form behavior. Keep required fields and payloads unchanged.
- Categories/products are live API data. Use category/product/variant image fields and existing Cloudinary upload flows; never add fake catalog records or external image URLs as substitutes.

## Styling and responsive rules

- Align storefront content with the header wordmark using `content-frame` for full-width sections and `page-frame` for standard pages. Both share the same horizontal edges. Keep section backgrounds full width and avoid extra outer horizontal margins on their content.

- Reuse the existing Tailwind v4 theme, semantic color utilities, spacing utilities, and responsive layout frames in `src/app/globals.css`.
- Approved Figma values take precedence when retrieved. Record exact values and node references before mapping them. Keep classes semantic; do not spread one-off palette values across components.
- Follow actual supported content: long product names, missing imagery, unavailable variants, discounts, PKR totals, empty/error states.
- Preserve keyboard focus, labels, accessible names, status text, reduced-motion support, 320 px reflow, and touch target requirements from the design skill.
- Do not invent category filters, fit advice, size charts, collection semantics, or product attributes absent from APIs/data. Optional variant `color` and `size` can be presented when present.

## Figma-to-code workflow for later phases

1. Read repository instructions and the relevant design skills.
2. Load the Figma `figma-design-to-code` skill before `get_design_context`; create/reuse a task session and pass its returned session ID.
3. Inspect the exact requested frame, structured context, variables, components, metadata and screenshot. Note gaps and business conflicts.
4. Inspect the route/component and its current data/API/state behavior before edits.
5. Map Figma values to reusable tokens; preserve app contracts and component behavior.
6. Implement only the approved screen in the feature architecture.
7. Run the application, capture reference and implementation desktop/mobile renders, compare, refine, and verify interactions/states.
8. Report what was visually/behaviorally checked and what remains unverified. Never call it pixel-perfect without a real comparison.
