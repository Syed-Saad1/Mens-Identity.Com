# Product reviews

Customers can open Reviews on a product page, sign in, and submit one 1–5 star review per product. Comments must contain 10–2,000 characters. Customers can edit or remove their own review. Editing returns it to pending approval.

Only approved reviews appear publicly. The rating summary and distribution use approved reviews only. Public attribution uses the customer's first name. Reviews carry no verified-purchase badge.

Administrators can open **Reviews** in the admin navigation to approve or reject submissions and change the status of previously moderated reviews. A revision check prevents an administrator from approving content that changed after it was loaded.

## Setup

The Prisma schema adds the ProductReview collection and a unique product/customer index. Before enabling the feature in an environment, review the schema and synchronize its indexes using the project's approved MongoDB deployment procedure. Prisma's `db push` can affect other schema indexes, so review the target and existing indexes before running it.

Generate the Prisma client with `npx prisma generate` and restart the application. On Windows, stop the development server first if it holds the Prisma engine DLL open. No database synchronization or deployment is performed by this feature's implementation.

Run the local validation tests with `node --test tests/product-reviews.test.mjs`. End-to-end testing requires a reachable MongoDB and the configured authentication and rate-limit services.
