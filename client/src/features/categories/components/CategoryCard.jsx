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
      className="group min-w-0 overflow-hidden rounded-xl border border-border bg-surface p-2 transition duration-300 hover:-translate-y-1 hover:border-primary/50 sm:rounded-2xl sm:p-3"
    >
      <div className="relative aspect-[4/4.5] overflow-hidden rounded-lg bg-secondary sm:aspect-[4/5] sm:rounded-xl">
        {artworkUrl ? (
          <img
            src={artworkUrl}
            alt={`${category.name} artwork`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Music2
              size={32}
              className="text-muted sm:size-12"
              aria-hidden="true"
            />
          </div>
        )}

        <div className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white opacity-0 shadow-lg transition group-hover:opacity-100 sm:bottom-3 sm:right-3 sm:h-9 sm:w-9">
          <ArrowUpRight size={16} />
        </div>
      </div>

      <div className="px-1 pb-1 pt-2 sm:pt-4">
        <h3 className="truncate text-sm font-semibold text-foreground transition group-hover:text-primary sm:text-base">
          {category.name}
        </h3>

        <p className="mt-1 text-[11px] text-muted sm:text-xs">
          {category.songCount ?? 0} songs
        </p>

        {createdDate && (
          <p className="mt-1 text-[11px] text-muted sm:text-xs">
            Created on {createdDate}
          </p>
        )}
      </div>
    </Link>
  );
}

export default CategoryCard;
