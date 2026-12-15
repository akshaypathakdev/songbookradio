import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import CategoryGrid from "../../features/categories/components/CategoryGrid.jsx";
import { getCategories } from "../../features/categories/services/categoryService.js";
import Seo from "../../components/seo/Seo.jsx";
import { SITE_URL } from "../../components/seo/seoConstants.js";

const PAGE_LIMIT = 12;

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [searchParams] = useSearchParams();
  const requestedPage = Number(searchParams.get("page"));
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCategories({
        page,
        limit: PAGE_LIMIT,
      });

      setCategories(response.categories || []);
      setPagination(response.pagination || null);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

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
      <div className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="mb-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Explore collections
        </p>

        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
          Browse Categories
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-base">
          Discover songs through carefully curated collections and explore the
          stories behind their lyrics.
        </p>

        {!loading && !error && pagination && (
          <p className="mt-3 text-sm text-muted">
            Explore {pagination.totalDocs}{" "}
            {pagination.totalDocs === 1 ? "collection" : "collections"}.
          </p>
        )}
      </section>

      {/* Content */}
      {loading ? (
        <div className="py-20 text-center text-sm text-muted">
          Loading categories...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-border bg-surface p-6 text-center">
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
              className="mt-10 flex flex-wrap items-center justify-center gap-5"
            >
              {pagination.hasPrevPage ? (
                <Link
                  to={page === 2 ? "/categories" : `/categories?page=${page - 1}`}
                  className="rounded-lg border border-border px-4 py-2 text-sm transition hover:border-primary"
                >
                  Previous categories
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="rounded-lg border border-border px-4 py-2 text-sm opacity-40"
                >
                  Previous categories
                </span>
              )}

              <span className="text-sm text-muted">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              {pagination.hasNextPage ? (
                <Link
                  to={`/categories?page=${page + 1}`}
                  className="rounded-lg border border-border px-4 py-2 text-sm transition hover:border-primary"
                >
                  Next categories
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="rounded-lg border border-border px-4 py-2 text-sm opacity-40"
                >
                  Next categories
                </span>
              )}
            </nav>
          )}
        </>
      )}
      </div>
    </>
  );
}

export default CategoriesPage;
