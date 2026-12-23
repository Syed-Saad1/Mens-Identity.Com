import HomeHero from "../components/home-hero";
import HomeCategories from "../components/home-categories";
import HomeProductSection from "../components/home-product-section";
import HomeSupport from "../components/home-support";
export default function HomeScreen() {
  return (
    <main className="flex-1">
      <HomeHero />
      <HomeCategories />
      <HomeProductSection
        id="featured"
        title="Featured Products"
        description="Explore our featured products."
        params={{ sort: "featured" }}
        featuredOnly
        viewAllHref="/products?sort=featured"
      />
      <HomeProductSection
        id="new-arrivals"
        title="New Arrivals"
        description="Discover the latest additions to our collection."
        params={{ sort: "newest" }}
        viewAllHref="/products?sort=newest"
      />
      <HomeProductSection
        id="discounted"
        title="Discounted Picks"
        description="Shop your favorite products at reduced prices."
        params={{
          discounted: "true",
          sort: "discount",
        }}
        viewAllHref="/products?discounted=true&sort=discount"
      />
      <HomeSupport />
    </main>
  );
}
