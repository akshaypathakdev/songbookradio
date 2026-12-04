import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  FolderPlus,
  ImagePlus,
  LoaderCircle,
  Music2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
  ListMusic,
} from "lucide-react";

import api from "../../../services/api.js";

import {
  deleteCategory,
  getCategories,
} from "../../categories/services/categoryService.js";

import CategoryForm from "./CategoryForm.jsx";
import CategorySongManager from "./CategorySongManager.jsx";

const PAGE_LIMIT = 10;

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function CategoryManager() {
  const [categories, setCategories] = useState([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCategories, setTotalCategories] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [managingCategory, setManagingCategory] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCategories({
        page,
        limit: PAGE_LIMIT,
        ...(search ? { search } : {}),
      });

      setCategories(data?.categories || []);
      setTotalPages(data?.pagination?.totalPages || 1);
      setTotalCategories(data?.pagination?.totalDocs || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load categories. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  const handleCreate = () => {
    setEditingCategory(null);
    setShowForm(true);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleFormSuccess = async () => {
    setShowForm(false);
    setEditingCategory(null);
    await fetchCategories();
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingCategory(null);
  };

  const handleManageSongs = (category) => {
    setManagingCategory(category);
    setError("");
  };

  const handleCloseSongManager = () => {
    setManagingCategory(null);
    fetchCategories();
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?\n\nThis will also remove its song memberships.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(category._id);
      setError("");

      await deleteCategory(category._id);

      if (categories.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await fetchCategories();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete category. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const getArtworkUrl = (category) => {
    if (category.artwork?.source === "external") {
      return category.artwork.url || "";
    }

    if (category.artwork?.key) {
      const baseURL = (api.defaults.baseURL || "").replace(/\/+$/, "");

      return `${baseURL}/categories/${encodeURIComponent(category.slug)}/artwork`;
    }

    return "";
  };

  if (managingCategory) {
    return (
      <CategorySongManager
        category={managingCategory}
        onClose={handleCloseSongManager}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Manage Categories
          </h1>

          <p className="mt-1 text-sm text-muted">
            Create, edit, and organize your song categories.
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition hover:bg-accent"
          >
            <Plus size={18} aria-hidden="true" />
            Add Category
          </button>
        )}
      </div>

      {/* Category Form */}
      {showForm && (
        <section className="rounded-xl border border-border bg-surface p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                {editingCategory ? "Edit Category" : "Create Category"}
              </h2>

              <p className="mt-1 text-sm text-muted">
                {editingCategory
                  ? "Update the category information and artwork."
                  : "Add a new category to your collection."}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCancelForm}
              className="rounded-lg p-2 text-muted transition hover:bg-secondary hover:text-foreground"
              aria-label="Close category form"
            >
              <X size={20} />
            </button>
          </div>

          <CategoryForm
            key={editingCategory?._id || "new-category"}
            category={editingCategory}
            onSuccess={handleFormSuccess}
            onCancel={handleCancelForm}
          />
        </section>
      )}

      {/* Search */}
      {!showForm && (
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />

            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search categories..."
              className="w-full rounded-lg border border-border bg-surface py-3 pl-11 pr-4 text-sm text-foreground outline-none transition focus:border-primary"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-secondary px-5 py-3 text-sm font-medium text-foreground transition hover:bg-border"
          >
            Search
          </button>

          {search && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm text-muted transition hover:text-foreground"
            >
              <X size={16} />
              Clear
            </button>
          )}
        </form>
      )}

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p>{error}</p>

            <button
              type="button"
              onClick={fetchCategories}
              className="mt-2 inline-flex items-center gap-2 font-medium underline"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Category List */}
      {!showForm && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">
              Categories
            </h2>

            {!loading && (
              <span className="text-sm text-muted">
                {totalCategories} total
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <LoaderCircle
                size={28}
                className="animate-spin text-primary"
                aria-label="Loading categories"
              />
            </div>
          ) : categories.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-5 text-center">
              <FolderPlus
                size={36}
                className="mb-3 text-muted"
                aria-hidden="true"
              />

              <h3 className="font-semibold text-foreground">
                {search ? "No matching categories" : "No categories yet"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-muted">
                {search
                  ? "Try searching with a different category name."
                  : "Create your first category to start organizing songs."}
              </p>

              {!search && (
                <button
                  type="button"
                  onClick={handleCreate}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent"
                >
                  <Plus size={16} />
                  Create Category
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border">
              <div className="divide-y divide-border">
                {categories.map((category) => {
                  const artworkUrl = getArtworkUrl(category);

                  return (
                    <div
                      key={category._id}
                      className="flex flex-col gap-4 bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      {/* Category Information */}
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
                          {artworkUrl ? (
                            <img
                              src={artworkUrl}
                              alt={`${category.name} artwork`}
                              loading="lazy"
                              className="h-full w-full object-cover"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ImagePlus
                                size={24}
                                className="text-muted"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-semibold text-foreground">
                            {category.name}
                          </h3>

                          <p className="mt-1 truncate text-sm text-muted">
                            /{category.slug}
                          </p>

                          {category.description && (
                            <p className="mt-1 line-clamp-1 text-xs text-muted">
                              {category.description}
                            </p>
                          )}

                          {/* Category Metadata */}
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                            <span className="inline-flex items-center gap-1.5">
                              <Music2 size={14} />
                              {category.songCount ?? 0}{" "}
                              {category.songCount === 1 ? "song" : "songs"}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays size={14} />
                              Created {formatDate(category.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleManageSongs(category)}
                          disabled={deletingId === category._id}
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted transition hover:border-primary hover:text-primary disabled:opacity-50"
                        >
                          <ListMusic size={15} aria-hidden="true" />
                          Manage Songs
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEdit(category)}
                          disabled={deletingId === category._id}
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted transition hover:border-primary hover:text-primary disabled:opacity-50"
                        >
                          <Pencil size={15} aria-hidden="true" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          disabled={deletingId === category._id}
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-red-400 transition hover:border-red-400 hover:bg-red-400/10 disabled:opacity-50"
                        >
                          {deletingId === category._id ? (
                            <LoaderCircle size={15} className="animate-spin" />
                          ) : (
                            <Trash2 size={15} aria-hidden="true" />
                          )}
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && !loading && (
            <div className="flex items-center justify-between gap-4 pt-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-muted transition hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-muted">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-muted transition hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default CategoryManager;
