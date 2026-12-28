import NewsletterConfirmation from "@/features/storefront/components/newsletter-confirmation";

export const metadata = {
  title: "Confirm newsletter subscription | Men’s Identity",
};

export default async function NewsletterConfirmPage({ searchParams }) {
  const { token } = await searchParams;

  return (
    <NewsletterConfirmation token={typeof token === "string" ? token : ""} />
  );
}
