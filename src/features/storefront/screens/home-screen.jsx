import HomeHero from "../components/home-hero";
import HomeCategories from "../components/home-categories";
import HomeProductSection from "../components/home-product-section";
import HomeSupport from "../components/home-support";
import HomeBestSelling from "../components/home-best-selling";
import HomeFashionParadise from "../components/home-fashion-paradise";
import HomeFeaturedProducts from "../components/home-featured-products";
export default function HomeScreen() {
  return (
    <main className="flex-1">
      <HomeHero />
      <HomeSupport />
      <HomeBestSelling />
      <HomeFashionParadise />
      <HomeCategories />
      <HomeFeaturedProducts />
      <HomeProductSection
        id="discounted"
        title="On sale"
        description="See current products with an active discount."
        params={{
          discounted: "true",
          sort: "discount",
        }}
        viewAllHref="/products?discounted=true&sort=discount"
      />
    </main>
  );
}
