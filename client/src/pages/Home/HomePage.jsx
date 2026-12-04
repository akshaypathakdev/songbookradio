import HeroSection from "../../features/songs/components/HeroSection";
import RecentlyAdded from "../../features/songs/components/RecentlyAdded";
import RecentlyAddedCategories from "../../features/categories/components/RecentlyAddedCategories.jsx";

function HomePage() {
  return (
    <>
      <HeroSection />
      <RecentlyAdded />
      <RecentlyAddedCategories/>
    </>
  );
}

export default HomePage;
