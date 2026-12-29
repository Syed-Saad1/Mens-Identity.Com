import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function CartPageHeader() {
  return (
    <header className="w-full bg-surface-container-low">
      <div className="content-frame py-6 lg:py-8">
        <h1 className="font-headline text-2xl font-bold leading-8 text-on-surface">
          Cart
        </h1>
        <nav aria-label="Breadcrumb" className="mt-2 flex items-center gap-1 text-sm font-medium leading-6">
          <Link href="/" className="text-on-surface-variant hover:underline">Home</Link>
          <ChevronRight size={16} aria-hidden="true" className="text-text-muted" />
          <span aria-current="page" className="text-on-surface">Cart</span>
        </nav>
      </div>
    </header>
  );
}
