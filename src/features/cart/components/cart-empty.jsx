import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export default function CartEmpty() {
  return (
    <section className="flex min-h-87.5 flex-col items-center justify-center gap-md rounded-md border border-outline-variant bg-surface p-xl text-center">
      <ShoppingBag size={48} className="text-on-surface-variant" />

      <h2 className="font-headline text-headline-md">Your cart is empty</h2>

      <p className="text-body-md text-on-surface-variant">
        Explore our products and add your favorite items to your cart.
      </p>

      <Link
        href="/products"
        className="inline-flex min-h-11 items-center rounded bg-primary px-lg font-label text-label-lg text-on-primary"
      >
        Continue Shopping
      </Link>
    </section>
  );
}
