import { SHIPPING_CHARGE } from "@/constants/cart.constants";

export default function ProductDeliveryInfo() {
  return (
    <p className="text-xs font-medium uppercase tracking-wide text-on-surface-variant">
      — Flat Rs. {SHIPPING_CHARGE} shipping across Pakistan
    </p>
  );
}
