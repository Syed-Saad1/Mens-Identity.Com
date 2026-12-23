import Link from "next/link";
import { Mail, Package, Truck } from "lucide-react";

import ContactForm from "../components/contact-form";
import StorePolicies from "../components/store-policies";
export default function ContactScreen() {
  const supportEmail = process.env.SUPPORT_EMAIL ?? "";

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-xl px-md py-xl lg:px-xl">
      <div>
        <h1 className="font-headline text-headline-lg text-on-surface">
          Contact & Support
        </h1>

        <p className="mt-xs text-body-md text-on-surface-variant">
          Need help with an order, payment, or delivery? We are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-xl lg:grid-cols-[1fr_1.5fr]">
        <div className="flex flex-col gap-md">
          <section className="flex flex-col gap-sm rounded-lg border border-outline-variant bg-surface p-lg">
            <Mail size={24} className="text-primary" />

            <h2 className="font-title text-title-md">Support Email</h2>

            {supportEmail ? (
              <a
                href={`mailto:${supportEmail}`}
                className="break-all text-body-md text-primary hover:underline"
              >
                {supportEmail}
              </a>
            ) : (
              <p className="text-body-sm text-on-surface-variant">
                Currently unavailable.
              </p>
            )}
          </section>

          <section className="flex flex-col gap-sm rounded-lg border border-outline-variant bg-surface p-lg">
            <Package size={24} className="text-primary" />

            <h2 className="font-title text-title-md">Order Tracking</h2>

            <p className="text-body-sm text-on-surface-variant">
              View your order history and delivery progress.
            </p>

            <Link
              href="/orders"
              className="font-label text-label-md text-primary hover:underline"
            >
              Track Your Order
            </Link>
          </section>

          <section className="flex flex-col gap-sm rounded-lg border border-outline-variant bg-surface p-lg">
            <Truck size={24} className="text-primary" />

            <h2 className="font-title text-title-md">Delivery Support</h2>

            <p className="text-body-sm text-on-surface-variant">
              Flat Rs. 360 nationwide shipping.
            </p>
          </section>
        </div>

        <ContactForm supportEmail={supportEmail} />
      </div>
      <StorePolicies />
    </main>
  );
}
