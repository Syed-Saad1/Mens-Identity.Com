import Link from "next/link";

const POLICY_NAVIGATION = [
  { label: "FAQ", href: "#faq" },
  { label: "Shipping Policy", href: "#shipping" },
  { label: "Return Policy", href: "#returns" },
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
];

const FAQS = [
  {
    question: "What payment methods are available?",
    answer: "We support Cash on Delivery and Stripe Card Payment.",
  },
  {
    question: "How much does delivery cost?",
    answer: "A flat shipping charge of Rs. 360 applies to orders.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Visit the Orders page to view your order details and delivery progress.",
  },
  {
    question: "Why is email verification required?",
    answer:
      "Email OTP verification helps protect your account and ensures that your email address is valid.",
  },
];

function PolicyCard({ id, title, children }) {
  return (
    <article
      id={id}
      className="scroll-mt-24 rounded-lg border border-outline-variant bg-surface p-lg"
    >
      <h3 className="mb-sm font-title text-title-md text-on-surface">
        {title}
      </h3>

      <div className="flex flex-col gap-sm text-body-md text-on-surface-variant">
        {children}
      </div>
    </article>
  );
}

export default function StorePolicies() {
  return (
    <section className="flex flex-col gap-xl border-t border-outline-variant pt-xl">
      <div>
        <h2 className="font-headline text-headline-md text-on-surface">
          Store Policies & FAQ
        </h2>

        <p className="mt-xs text-body-md text-on-surface-variant">
          Information about shopping, payments, shipping, and customer support.
        </p>
      </div>

      <nav
        aria-label="Store policies"
        className="flex gap-sm overflow-x-auto pb-xs"
      >
        {POLICY_NAVIGATION.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="shrink-0 rounded border border-outline-variant bg-surface px-md py-sm font-label text-label-md transition-colors hover:bg-primary hover:text-on-primary"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div id="faq" className="scroll-mt-24">
        <h3 className="mb-md font-headline text-headline-sm">
          Frequently Asked Questions
        </h3>

        <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
          {FAQS.map((faq) => (
            <PolicyCard key={faq.question} title={faq.question}>
              <p>{faq.answer}</p>
            </PolicyCard>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
        <PolicyCard id="shipping" title="Shipping Policy">
          <p>A flat shipping charge of Rs. 360 applies to nationwide orders.</p>

          <p>You can track your delivery progress from your Orders page.</p>

          <Link
            href="/orders"
            className="font-medium text-primary hover:underline"
          >
            Track Your Order
          </Link>
        </PolicyCard>

        <PolicyCard id="returns" title="Return & Refund Policy">
          <p>
            For return or refund inquiries, contact our support team with your
            order number.
          </p>

          <Link
            href="#support-contact"
            className="font-medium text-primary hover:underline"
          >
            Contact Support
          </Link>

          <p className="text-body-sm">
            Full return and refund terms are pending publication.
          </p>
        </PolicyCard>

        <PolicyCard id="privacy" title="Privacy Policy">
          <p>Our complete privacy policy is pending publication.</p>
        </PolicyCard>

        <PolicyCard id="terms" title="Terms & Conditions">
          <p>Our complete terms and conditions are pending publication.</p>
        </PolicyCard>
      </div>
    </section>
  );
}
