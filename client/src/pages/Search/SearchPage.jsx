import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import useSongSearch from "../../features/songs/hooks/useSongSearch.js";
import useSearchCategories from "../../features/categories/hooks/useSearchCategories.js";
import SearchBar from "../../features/songs/components/SearchBar.jsx";
import SearchResults from "../../features/songs/components/SearchResults.jsx";
import CategoryCard from "../../features/categories/components/CategoryCard.jsx";
import Seo from "../../components/seo/Seo.jsx";

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = (searchParams.get("q") || "").trim();

  const [searchInput, setSearchInput] = useState(query);
  const { songs, loading, error } = useSongSearch(query);
  const { categories, categoriesLoading, categoriesError } =
    useSearchCategories(query);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  const handleSearch = (event) => {
    event.preventDefault();

    const trimmedQuery = searchInput.trim();

    if (trimmedQuery) {
      setSearchParams({ q: trimmedQuery });
    } else {
      setSearchParams({});
    }
  };

  const latestCategories = categories.slice(0, 5);

  const popularCategories = [...categories]
    .filter((category) => (category.songCount ?? 0) > 0)
    .sort((a, b) => (b.songCount ?? 0) - (a.songCount ?? 0))
    .slice(0, 5);

  const renderCategories = (items) => (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((category) => (
        <CategoryCard key={category._id} category={category} />
      ))}
    </div>
  );

  return (
    <>
      <Seo
        title={
          query
            ? `Search results for "${query}" | SongBookRadio`
            : "Search Songs | SongBookRadio"
        }
        description="Search songs by title or artist and discover lyrics and curated music collections on SongBookRadio."
        canonicalPath="/search"
        robots={query ? "noindex,follow" : "index,follow"}
      />
      <div className="mx-auto min-h-[70vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Search Songs
        </h1>

        <p className="mt-2 text-muted">
          Find your favorite songs and explore their lyrics.
        </p>

        <div className="mt-7">
          <SearchBar
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            onSubmit={handleSearch}
          />
        </div>
      </div>

      <section className="mt-12" aria-live="polite">
        {query ? (
          <>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-foreground">
                Search Results
              </h2>

              <p className="mt-1 text-sm text-muted">
                {loading
                  ? "Searching..."
                  : `${songs.length} ${
                      songs.length === 1 ? "song" : "songs"
                    } found for "${query}"`}
              </p>
            </div>

            <SearchResults
              songs={songs}
              query={query}
              loading={loading}
              error={error}
            />
          </>
        ) : (
          <div className="space-y-14">
            {categoriesLoading ? (
              <p className="py-8 text-center text-muted" role="status">
                Loading collections...
              </p>
            ) : categoriesError ? (
              <p className="py-8 text-center text-red-600" role="alert">
                {categoriesError}
              </p>
            ) : categories.length === 0 ? (
              <p className="py-8 text-center text-muted">
                No collections available yet.
              </p>
            ) : (
              <>
                {latestCategories.length > 0 && (
                  <section>
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-foreground">
                        Latest Collections
                      </h2>
                      <p className="mt-1 text-sm text-muted">
                        Discover the newest song collections.
                      </p>
                    </div>

                    {renderCategories(latestCategories)}
                  </section>
                )}

                {popularCategories.length > 0 && (
                  <section>
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-foreground">
                        Popular Collections
                      </h2>
                      <p className="mt-1 text-sm text-muted">
                        Explore collections with the most songs.
                      </p>
                    </div>

                    {renderCategories(popularCategories)}
                  </section>
                )}
              </>
            )}
          </div>
        )}
      </section>
      </div>
    </>
  );
}

export default SearchPage;
