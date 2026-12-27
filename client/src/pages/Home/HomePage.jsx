import HeroSection from "../../features/songs/components/HeroSection";
import RecentlyAdded from "../../features/songs/components/RecentlyAdded";
import RecentlyAddedCategories from "../../features/categories/components/RecentlyAddedCategories.jsx";
import AlphabetGrid from "../../features/alphabet/components/AlphabetGrid.jsx";
import Seo from "../../components/seo/Seo.jsx";
import { SITE_URL } from "../../components/seo/seoConstants.js";

function HomePage() {
  return (
    <>
      <Seo
        title="SongBookRadio | Discover Song Lyrics"
        description="Discover songs, explore lyrics, and find the words behind your favorite music on SongBookRadio."
        canonicalPath="/"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "SongBookRadio",
          url: `${SITE_URL}/`,
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <HeroSection />
      <RecentlyAdded />
      <AlphabetGrid />
      <RecentlyAddedCategories />
    </>
  );
}

export default HomePage;
