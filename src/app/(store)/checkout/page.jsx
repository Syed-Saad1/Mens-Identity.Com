import { redirect } from "next/navigation";

export const metadata = {
  title: "Checkout",
};

export default function CheckoutPage() {
  redirect("/checkout/delivery");
}
