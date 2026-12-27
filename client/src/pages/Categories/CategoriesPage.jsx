import { Link, useSearchParams } from "react-router-dom";

import useCategoryList from "../../features/categories/hooks/useCategoryList.js";
import CategoryGrid from "../../features/categories/components/CategoryGrid.jsx";
import Seo from "../../components/seo/Seo.jsx";
import { SITE_URL } from "../../components/seo/seoConstants.js";

function CategoriesPage() {
  const [searchParams] = useSearchParams();

  const requestedPage = Number(searchParams.get("page"));
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const { categories, pagination, loading, error, fetchCategories } =
    useCategoryList(page);

  return (
    <>
      <Seo
        title={
          page > 1
            ? `Browse Song Categories - Page ${page} | SongBookRadio`
            : "Browse Song Categories | SongBookRadio"
        }
        description="Explore curated song collections on SongBookRadio and discover lyrics from artists and music you love."
        canonicalPath={page > 1 ? `/categories?page=${page}` : "/categories"}
        structuredData={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${SITE_URL}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Categories",
              item: `${SITE_URL}/categories`,
            },
          ],
        }}
      />

      <main className="mx-auto min-h-screen max-w-7xl px-3 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Header */}
        <section className="mb-7 sm:mb-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary sm:mb-3 sm:text-sm">
            Explore collections
          </p>

          <h1 className="text-2xl font-bold text-foreground sm:text-4xl">
            Browse Categories
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:mt-3 sm:text-base sm:leading-7">
            Discover songs through carefully curated collections and explore the
            stories behind their lyrics.
          </p>

          {!loading && !error && pagination && (
            <p className="mt-2 text-xs text-muted sm:mt-3 sm:text-sm">
              Explore {pagination.totalDocs}{" "}
              {pagination.totalDocs === 1 ? "collection" : "collections"}.
            </p>
          )}
        </section>

        {/* Content */}
        {loading ? (
          <div className="py-16 text-center text-sm text-muted sm:py-20">
            Loading categories...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-border bg-surface p-4 text-center sm:p-6">
            <p className="text-sm text-red-400">{error}</p>

            <button
              type="button"
              onClick={fetchCategories}
              className="mt-4 text-sm font-medium text-primary transition hover:text-accent"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <CategoryGrid categories={categories} />

            {/* Pagination */}
            {pagination?.totalPages > 1 && (
              <nav
                aria-label="Category pagination"
                className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-10 sm:gap-5"
              >
                {pagination.hasPrevPage ? (
                  <Link
                    to={
                      page === 2
                        ? "/categories"
                        : `/categories?page=${page - 1}`
                    }
                    className="rounded-lg border border-border px-3 py-2 text-xs transition hover:border-primary sm:px-4 sm:text-sm"
                  >
                    Previous
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    className="rounded-lg border border-border px-3 py-2 text-xs opacity-40 sm:px-4 sm:text-sm"
                  >
                    Previous
                  </span>
                )}

                <span className="text-xs text-muted sm:text-sm">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                {pagination.hasNextPage ? (
                  <Link
                    to={`/categories?page=${page + 1}`}
                    className="rounded-lg border border-border px-3 py-2 text-xs transition hover:border-primary sm:px-4 sm:text-sm"
                  >
                    Next
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    className="rounded-lg border border-border px-3 py-2 text-xs opacity-40 sm:px-4 sm:text-sm"
                  >
                    Next
                  </span>
                )}
              </nav>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default CategoriesPage;
