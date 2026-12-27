import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import useSongSearch from "../../features/songs/hooks/useSongSearch.js";
import useSearchCategories from "../../features/categories/hooks/useSearchCategories.js";
import SearchBar from "../../features/songs/components/SearchBar.jsx";
import SearchResults from "../../features/songs/components/SearchResults.jsx";
import CategoryCard from "../../features/categories/components/CategoryCard.jsx";
import AlphabetGrid from "../../features/alphabet/components/AlphabetGrid.jsx";
import Seo from "../../components/seo/Seo.jsx";
import {
  CategoryGridSkeleton,
  Skeleton,
} from "../../components/ui/skeleton/index.js";

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = (searchParams.get("q") || "").trim();

  const requestedPage = Number(searchParams.get("page"));
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [searchInput, setSearchInput] = useState(query);

  const { songs, pagination, loading, error } = useSongSearch(query, page);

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

  const totalPages = pagination?.totalPages || 1;
  const currentPage = pagination?.page || pagination?.currentPage || page;
  const totalSongs = pagination?.totalDocs ?? pagination?.totalSongs ?? 0;

  const updatePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;

    const params = { q: query };

    if (nextPage > 1) {
      params.page = String(nextPage);
    }

    setSearchParams(params);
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

      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Search Header */}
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
              {/* Search Results Header */}
              <div className="mb-6">
                <h2 className="text-xl font-bold text-foreground">
                  Search Results
                </h2>

                {loading ? (
                  <div
                    className="mt-1"
                    role="status"
                    aria-label="Searching songs"
                  >
                    <Skeleton className="h-4 w-48" />
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-muted">
                    {`${totalSongs} ${
                        totalSongs === 1 ? "song" : "songs"
                      } found for "${query}"`}
                  </p>
                )}
              </div>

              {/* Songs */}
              <SearchResults
                songs={songs}
                query={query}
                loading={loading}
                error={error}
              />

              {/* Pagination */}
              {!loading && !error && songs.length > 0 && totalPages > 1 && (
                <nav
                  aria-label="Search results pagination"
                  className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
                >
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => updatePage(currentPage - 1)}
                    className="rounded-lg border border-border px-4 py-2 text-sm text-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="text-sm text-muted">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => updatePage(currentPage + 1)}
                    className="rounded-lg border border-border px-4 py-2 text-sm text-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className="space-y-14">
              {/* Browse Songs Alphabetically */}
              <section>

                <AlphabetGrid />
              </section>

              {/* Category Recommendations */}
              {categoriesLoading ? (
                <div className="space-y-14">
                  <section>
                    <div className="mb-6 space-y-2">
                      <Skeleton className="h-7 w-48" />
                      <Skeleton className="h-4 w-72 max-w-full" />
                    </div>
                    <CategoryGridSkeleton
                      count={5}
                      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                    />
                  </section>
                </div>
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
      </main>
    </>
  );
}

export default SearchPage;
