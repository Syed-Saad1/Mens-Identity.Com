import { Truck, Banknote } from "lucide-react";

import { SHIPPING_CHARGE } from "@/constants/cart.constants";

export default function ProductDeliveryInfo({ className = "" }) {
  return (
    <section
      className={`flex flex-col gap-sm rounded-md border border-outline-variant bg-surface p-md lg:bg-background ${className}`}
    >
      {              }
      <div className="flex items-start gap-sm">
        <Truck size={20} className="shrink-0 text-primary" />

        <div>
          <p className="font-label text-label-md text-on-surface">
            Flat Rs. {SHIPPING_CHARGE} Nationwide Delivery
          </p>

          <p className="text-body-sm text-on-surface-variant">
            Delivery across Pakistan.
          </p>
        </div>
      </div>

      {             }
      <div className="flex items-start gap-sm border-t border-outline-variant pt-sm">
        <Banknote size={20} className="shrink-0 text-primary" />

        <div>
          <p className="font-label text-label-md text-on-surface">
            Cash on Delivery &amp; Bank Transfer
          </p>

          <p className="text-body-sm text-on-surface-variant">
            Pay cash at delivery or submit bank transfer proof at checkout.
          </p>
        </div>
      </div>
    </section>
  );
}
