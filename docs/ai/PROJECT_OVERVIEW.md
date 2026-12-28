# Project overview

## Purpose and brand status

Product is an existing full-stack e-commerce application for customers in Pakistan. The planned transformation is to a men's clothing and everyday-style storefront while preserving the current e-commerce operations.

The confirmed display name is **Men’s Identity**. The approved logo/wordmark remains unresolved: the currently accessible community Figma file is an apparel-oriented UI kit but its visible sample branding is “Ecommerce” and its footer content references “DevCut.” Treat neither as Men’s Identity brand art. Use the confirmed name; wait for an approved brand asset before replacing the logo.

## Audience and journeys

- **Customers:** discover live categories, search and filter live products, compare price/availability, select supported variants, add to guest or signed-in cart, manage delivery details, choose Stripe or Cash on Delivery, review the order, and track fulfillment/payment.
- **Admins:** authenticate and manage categories, products, product variants/SKUs, inventory and discounts; review customers, orders and payments; update permitted fulfillment/status details; and view dashboard/sales analytics.

## Existing features

- Customer registration, login, email verification, password recovery, and role-based access.
- Dynamic categories and products, search, price/category/stock/discount filters, sorting, pagination, product galleries, related items, and product variant selection.
- Product variants include SKU, name, optional color and size, optional image, price, discount, stock and active status. Product-to-category relationship is required.
- Guest and authenticated carts, customer addresses, multi-step checkout, order confirmation/tracking, Stripe verification/recovery and Cash on Delivery workflows.
- Admin catalog/customer/order/payment workflows, analytics, upload handling, order/payment audit data.

## Technology and architecture

- Next.js App Router, JavaScript, React, Tailwind CSS, Lucide React.
- TanStack React Query for server state and cache behavior; Axios API client; Zustand for guest cart state.
- Zod and existing form validation; Prisma ORM and MongoDB; Cloudinary; Stripe.
- App routes under `src/app/`; feature UI/API/hooks under `src/features/`; API handlers under `src/app/api/`; controllers, services and repositories under `src/controllers/`, `src/services/`, and `src/repositories/`.

See [FRONTEND.md](FRONTEND.md) for frontend conventions and [FIGMA_REFERENCE.md](FIGMA_REFERENCE.md) for inspected design evidence and gaps.

## Business invariants

- Pakistan market; currency is PKR; flat shipping is Rs. 360. Preserve the application's current subtotal/discount/shipping calculation and do not add a tax line or free-shipping rule from the Figma sample.
- Payment methods are Stripe and Cash on Delivery.
- Categories, products and variants remain backed by existing APIs and database records.
- Preserve auth/authorization, API shapes, category/product relationships, variant/SKU/inventory behavior, cart state, validation, checkout/order flows, payment verification/recovery, and admin permissions/workflows.
- Do not seed or hardcode clothing catalog data, change existing catalog records in code, alter Prisma/API/business logic, or introduce unsupported product attributes/features.

## Transformation scope

Replace old merchandise-oriented customer-facing identity and copy with approved men's clothing content and assets. Apply the approved Figma visual system to shared layout and screen surfaces while retaining existing application behavior. Admin branding may change without changing operational workflows. Catalog conversion is a separate manual admin task; no full production database inventory was inspected for this document.
