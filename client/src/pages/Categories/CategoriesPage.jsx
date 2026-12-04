import { useCallback, useEffect, useState } from "react";

import CategoryGrid from "../../features/categories/components/CategoryGrid.jsx";
import { getCategories } from "../../features/categories/services/categoryService.js";

const PAGE_LIMIT = 12;

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [page, setPage] = useState(1);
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
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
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
            <div className="mt-10 flex items-center justify-center gap-5">
              <button
                type="button"
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-border px-4 py-2 text-sm transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-muted">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-border px-4 py-2 text-sm transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default CategoriesPage;
