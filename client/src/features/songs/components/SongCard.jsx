import { useState } from "react";
import { Link } from "react-router-dom";
import { Music2 } from "lucide-react";

import api from "../../../services/api.js";

function SongCard({ song }) {
  const [imageError, setImageError] = useState(false);

  const encodedSlug = encodeURIComponent(song.slug);
  const artworkUrl = `${api.defaults.baseURL}/songs/${encodedSlug}/artwork`;

  const singers = Array.isArray(song.singers) ? song.singers.join(", ") : "";

  const createdDate = song.createdAt
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(song.createdAt))
    : null;

  return (
    <Link
      to={`/lyrics/${encodedSlug}`}
      className="group flex min-w-0 items-center gap-3 rounded-xl border border-border bg-surface p-3 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:gap-4 sm:p-4"
    >
      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary sm:size-20">
        {song.artwork && !imageError ? (
          <img
            src={artworkUrl}
            alt={`${song.title} artwork`}
            width="80"
            height="80"
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
            onError={() => setImageError(true)}
          />
        ) : (
          <Music2
            size={28}
            className="text-primary sm:size-8"
            aria-hidden="true"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 break-words font-semibold text-foreground transition group-hover:text-primary">
          {song.title}
        </h3>

        <p className="mt-1 truncate text-sm text-muted">
          {singers || "Unknown artist"}
        </p>

        <p className="mt-1 truncate text-xs text-muted">
          {song.albumOrMovie || "Single"}
        </p>

        {createdDate && (
          <p className="mt-2 text-xs text-muted">Added on {createdDate}</p>
        )}
      </div>
    </Link>
  );
}

export default SongCard;
