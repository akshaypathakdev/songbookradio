import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LoaderCircle, Music2 } from "lucide-react";

import SongCard from "../../features/songs/components/SongCard.jsx";
import {
  getCategoryBySlug,
  getCategorySongs,
} from "../../features/categories/services/categoryService.js";
import api from "../../services/api.js";

const PAGE_LIMIT = 20;

function CategoryPage() {
  const { slug } = useParams();

  const [category, setCategory] = useState(null);
  const [songs, setSongs] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const categoryResponse = await getCategoryBySlug(slug);

      // Support the category response shapes used by the API.
      const categoryData =
        categoryResponse?.data?.category ??
        categoryResponse?.category ??
        categoryResponse?.data ??
        null;

      if (!categoryData?._id) {
        throw new Error("Category not found.");
      }

      const songsResponse = await getCategorySongs(categoryData._id, {
        page,
        limit: PAGE_LIMIT,
      });

      setCategory(categoryData);
      setSongs(songsResponse?.data?.songs || []);
      setPagination(songsResponse?.data?.pagination || null);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load this category.",
      );
    } finally {
      setLoading(false);
    }
  }, [slug, page]);

  useEffect(() => {
    fetchCategory();
  }, [fetchCategory]);

  const getArtworkUrl = () => {
    if (category?.artwork?.source === "external") {
      return category.artwork.url || "";
    }

    if (category?.artwork?.key) {
      const baseURL = (api.defaults.baseURL || "").replace(/\/+$/, "");

      return `${baseURL}/categories/${encodeURIComponent(category.slug)}/artwork`;
    }

    return "";
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={28}
          className="animate-spin text-primary"
          aria-label="Loading category"
        />
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-sm text-red-400">{error || "Category not found."}</p>

        <button
          type="button"
          onClick={fetchCategory}
          className="text-sm font-medium text-primary hover:text-accent"
        >
          Try again
        </button>

        <Link
          to="/categories"
          className="text-sm text-muted hover:text-foreground"
        >
          Browse categories
        </Link>
      </div>
    );
  }

  const artworkUrl = getArtworkUrl();

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/categories"
        className="text-sm text-muted transition hover:text-primary"
      >
        ← All categories
      </Link>

      {/* Category Header */}
      <section className="mb-8 mt-8">
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Compact Artwork */}
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface sm:h-32 sm:w-32">
            {artworkUrl ? (
              <img
                src={artworkUrl}
                alt={`${category.name} artwork`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Music2 size={32} className="text-muted" />
              </div>
            )}
          </div>

          {/* Category Information */}
          <div className="min-w-0">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Song collection
            </p>

            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
              {category.name}
            </h1>

            {category.description && (
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">
                {category.description}
              </p>
            )}

            <p className="mt-2 text-xs text-muted">
              {category.songCount ?? pagination?.totalDocs ?? 0} songs
            </p>
          </div>
        </div>
      </section>

      {/* Songs */}
      <section>
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-foreground">
            Songs in this collection
          </h2>
        </div>

        {songs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface px-5 py-16 text-center">
            <Music2 size={32} className="mx-auto mb-3 text-muted" />

            <p className="font-medium text-foreground">
              No songs in this category yet.
            </p>

            <p className="mt-2 text-sm text-muted">
              Check back later for new additions.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {songs.map((item) => (
              <SongCard key={item.song._id} song={item.song} />
            ))}
          </div>
        )}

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
      </section>
    </main>
  );
}

export default CategoryPage;
