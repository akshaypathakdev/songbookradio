import { Link } from "react-router-dom";
import { Music2, ArrowUpRight } from "lucide-react";
import api from "../../../services/api.js";

function CategoryCard({ category }) {
  const artworkUrl =
    category.artwork?.source === "external"
      ? category.artwork.url
      : category.artwork?.key
        ? `${api.defaults.baseURL}/categories/${encodeURIComponent(category.slug)}/artwork`
        : "";

  const createdDate = category.createdAt
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(category.createdAt))
    : null;

  return (
    <Link
      to={`/categories/${encodeURIComponent(category.slug)}`}
      className="group overflow-hidden rounded-2xl border border-border bg-surface p-3 transition duration-300 hover:-translate-y-1 hover:border-primary/50"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-secondary">
        {artworkUrl ? (
          <img
            src={artworkUrl}
            alt={`${category.name} artwork`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Music2 size={48} className="text-muted" aria-hidden="true" />
          </div>
        )}

        <div className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white opacity-0 shadow-lg transition group-hover:opacity-100">
          <ArrowUpRight size={18} />
        </div>
      </div>

      <div className="px-1 pb-1 pt-4">
        <h3 className="truncate font-semibold text-foreground transition group-hover:text-primary">
          {category.name}
        </h3>

        <p className="mt-1 text-xs text-muted">
          {category.songCount ?? 0} songs
        </p>

        {createdDate && (
          <p className="mt-1 text-xs text-muted">Created on {createdDate}</p>
        )}
      </div>
    </Link>
  );
}

export default CategoryCard;
