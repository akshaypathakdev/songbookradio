import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Link as LinkIcon,
  Upload,
  X,
} from "lucide-react";

import api from "../../../services/api.js";

import {
  createCategory,
  updateCategory,
} from "../../categories/services/categoryService.js";

const API_BASE_URL = (api.defaults.baseURL || "").replace(/\/+$/, "");

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function CategoryForm({ category = null, onSuccess, onCancel }) {
  const isEditing = Boolean(category);

  const [name, setName] = useState(category?.name || "");
  const [description, setDescription] = useState(category?.description || "");

  const [artwork, setArtwork] = useState(null);

  const [artworkUrl, setArtworkUrl] = useState(
    category?.artwork?.source === "external" ? category.artwork.url || "" : "",
  );

  const [artworkMode, setArtworkMode] = useState(
    category?.artwork?.source === "external" ? "url" : "upload",
  );

  const [artworkRemoved, setArtworkRemoved] = useState(false);
  const [artworkPreview, setArtworkPreview] = useState("");
  const [previewError, setPreviewError] = useState(false);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const artworkInputRef = useRef(null);

  // Existing artwork preview URL
  const existingArtworkPreview = category?.artwork
    ? category.artwork.source === "external"
      ? category.artwork.url
      : `${API_BASE_URL}/categories/${encodeURIComponent(category.slug)}/artwork`
    : "";

  // Create and clean up temporary image preview URLs
  useEffect(() => {
    if (!artwork) {
      setArtworkPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(artwork);

    setArtworkPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [artwork]);

  useEffect(() => {
    setPreviewError(false);
  }, [artworkPreview, artworkUrl, artworkMode, existingArtworkPreview]);

  const inputClasses =
    "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

  // Determine which image should be displayed
  const previewImage =
    artworkPreview ||
    (artworkMode === "url" && artworkUrl.trim()
      ? artworkUrl.trim()
      : !artworkRemoved
        ? existingArtworkPreview
        : "");

  const clearFileInput = () => {
    if (artworkInputRef.current) {
      artworkInputRef.current.value = "";
    }
  };

  const handleArtworkChange = (event) => {
    const file = event.target.files?.[0] || null;

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setStatus({
        type: "error",
        message: "Only JPG, PNG, and WEBP images are allowed.",
      });

      clearFileInput();
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setStatus({
        type: "error",
        message: "Artwork must be smaller than 5 MB.",
      });

      clearFileInput();
      return;
    }

    setArtwork(file);
    setArtworkRemoved(false);
    setPreviewError(false);
    setStatus(null);
  };

  const handleArtworkModeChange = (mode) => {
    if (artworkMode === mode) return;

    setArtworkMode(mode);
    setArtwork(null);
    setArtworkUrl("");
    setArtworkRemoved(false);
    setPreviewError(false);
    setStatus(null);

    clearFileInput();
  };

  const handleRemoveArtwork = () => {
    setArtwork(null);
    setArtworkUrl("");
    setArtworkRemoved(true);
    setPreviewError(false);
    setStatus(null);

    clearFileInput();
  };

  const handleRemoveSelectedImage = () => {
    setArtwork(null);
    setStatus(null);
    clearFileInput();
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setArtwork(null);
    setArtworkUrl("");
    setArtworkMode("upload");
    setArtworkRemoved(false);
    setArtworkPreview("");
    setPreviewError(false);

    clearFileInput();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (!name.trim()) {
      setStatus({
        type: "error",
        message: "Please enter a category name.",
      });

      return;
    }

    const formData = new FormData();

    formData.set("name", name.trim());
    formData.set("description", description.trim());

    if (artworkRemoved) {
      formData.set("removeArtwork", "true");
    } else if (artworkMode === "upload" && artwork) {
      formData.set("artwork", artwork);
    } else if (artworkMode === "url" && artworkUrl.trim()) {
      formData.set("artworkUrl", artworkUrl.trim());
    }

    try {
      setLoading(true);
      setStatus(null);

      const response = isEditing
        ? await updateCategory(category._id, formData)
        : await createCategory(formData);

      setStatus({
        type: "success",
        message:
          response.message ||
          (isEditing
            ? "Category updated successfully!"
            : "Category created successfully!"),
      });

      if (!isEditing) {
        resetForm();
      }

      onSuccess?.(response);
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          (isEditing
            ? "Failed to update category. Please try again."
            : "Failed to create category. Please try again."),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Category Information */}
      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-foreground">
          Category Information
        </h2>

        <div className="space-y-5">
          <div>
            <label
              htmlFor="category-name"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Category Name *
            </label>

            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setStatus(null);
              }}
              required
              maxLength={100}
              disabled={loading}
              placeholder="e.g. Romantic Songs"
              className={inputClasses}
            />
          </div>

          <div>
            <label
              htmlFor="category-description"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Description
            </label>

            <textarea
              id="category-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setStatus(null);
              }}
              rows={4}
              maxLength={500}
              disabled={loading}
              placeholder="Write a short description for this category..."
              className={`${inputClasses} resize-y leading-7`}
            />

            <p className="mt-1 text-xs text-muted">
              {description.length}/500 characters
            </p>
          </div>
        </div>
      </section>

      <div className="border-t border-border" />

      {/* Category Artwork */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Category Artwork
          </h2>

          <p className="mt-1 text-sm text-muted">
            Optional. Upload an image or provide an external image URL.
          </p>
        </div>

        {/* Artwork Mode */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            aria-pressed={artworkMode === "upload"}
            onClick={() => handleArtworkModeChange("upload")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${
              artworkMode === "upload"
                ? "bg-primary text-on-primary"
                : "border border-border text-muted hover:text-foreground"
            }`}
          >
            <Upload size={16} aria-hidden="true" />
            Upload Image
          </button>

          <button
            type="button"
            disabled={loading}
            aria-pressed={artworkMode === "url"}
            onClick={() => handleArtworkModeChange("url")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${
              artworkMode === "url"
                ? "bg-primary text-on-primary"
                : "border border-border text-muted hover:text-foreground"
            }`}
          >
            <LinkIcon size={16} aria-hidden="true" />
            Image URL
          </button>
        </div>

        {/* Upload Image */}
        {artworkMode === "upload" ? (
          <label
            htmlFor="category-artwork"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background px-6 py-10 text-center transition hover:border-primary"
          >
            {previewImage && !previewError ? (
              <img
                src={previewImage}
                alt="Category artwork preview"
                width="160"
                height="160"
                className="mb-4 h-40 w-40 rounded-xl object-cover"
                onError={() => setPreviewError(true)}
              />
            ) : (
              <ImagePlus
                size={32}
                className="mb-3 text-primary"
                aria-hidden="true"
              />
            )}

            <span className="font-medium text-foreground">
              {artwork
                ? artwork.name
                : category?.artwork && !artworkRemoved
                  ? "Current artwork"
                  : "Choose category artwork"}
            </span>

            <span className="mt-2 text-xs text-muted">
              PNG, JPG or WEBP · Maximum 5 MB
            </span>

            <input
              ref={artworkInputRef}
              id="category-artwork"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleArtworkChange}
              disabled={loading}
              className="sr-only"
            />
          </label>
        ) : (
          <div className="space-y-3">
            <label
              htmlFor="category-artwork-url"
              className="block text-sm font-medium text-foreground"
            >
              Artwork URL
            </label>

            <input
              id="category-artwork-url"
              type="url"
              value={artworkUrl}
              onChange={(event) => {
                setArtworkUrl(event.target.value);
                setArtworkRemoved(false);
                setPreviewError(false);
                setStatus(null);
              }}
              disabled={loading}
              maxLength={2048}
              placeholder="https://example.com/category-artwork.jpg"
              className={inputClasses}
            />

            {previewImage && !previewError && (
              <img
                src={previewImage}
                alt="Category artwork preview"
                width="160"
                height="160"
                className="h-40 w-40 rounded-xl border border-border object-cover"
                onError={() => setPreviewError(true)}
              />
            )}
          </div>
        )}

        {/* Remove Current Artwork */}
        {category?.artwork && !artworkRemoved && (
          <button
            type="button"
            disabled={loading}
            onClick={handleRemoveArtwork}
            className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-foreground disabled:opacity-60"
          >
            <X size={15} aria-hidden="true" />
            Remove current artwork
          </button>
        )}

        {/* Remove Selected Image */}
        {artwork && (
          <button
            type="button"
            disabled={loading}
            onClick={handleRemoveSelectedImage}
            className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-foreground disabled:opacity-60"
          >
            <X size={15} aria-hidden="true" />
            Remove selected image
          </button>
        )}
      </section>

      <div className="border-t border-border" />

      {/* Status Notification */}
      {status && (
        <div
          role={status.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            status.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2
              size={20}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
          )}

          <div>
            <p className="font-semibold">
              {status.type === "success" ? "Success!" : "Something went wrong"}
            </p>

            <p className="mt-1">{status.message}</p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-border px-5 py-3 text-sm font-medium text-muted transition hover:text-foreground disabled:opacity-60"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-on-primary transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Upload size={17} aria-hidden="true" />

          {loading
            ? isEditing
              ? "Saving Changes..."
              : "Creating..."
            : isEditing
              ? "Update Category"
              : "Create Category"}
        </button>
      </div>
    </form>
  );
}

export default CategoryForm;
