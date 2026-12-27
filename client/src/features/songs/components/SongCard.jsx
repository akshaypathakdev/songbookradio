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
      className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-4 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary">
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
          <Music2 size={32} className="text-primary" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="max-h-12 overflow-y-auto pr-1 font-semibold text-foreground transition group-hover:text-primary scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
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
