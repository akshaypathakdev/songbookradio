import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Music2 } from "lucide-react";

import api from "../../../services/api.js";

function SongArtwork({ song }) {
  const [imageError, setImageError] = useState(false);

  const apiBaseUrl = (api.defaults.baseURL || "").replace(/\/+$/, "");

  const artworkUrl =
    song.artwork?.source === "external" && song.artwork?.url
      ? song.artwork.url
      : song.artwork?.key
        ? `${apiBaseUrl}/songs/${encodeURIComponent(song.slug)}/artwork`
        : "";

  useEffect(() => {
    setImageError(false);
  }, [artworkUrl]);

  return (
    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
      {artworkUrl && !imageError ? (
        <img
          src={artworkUrl}
          alt={`${song.title} artwork`}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Music2 size={25} className="text-primary/70" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

function CategorySongs({ songs = [] }) {
  if (!songs.length) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
        <Music2
          size={40}
          className="mx-auto mb-4 text-muted"
          aria-hidden="true"
        />

        <h3 className="font-semibold text-foreground">
          No songs in this category yet.
        </h3>

        <p className="mt-2 text-sm text-muted">
          New songs will appear here when added.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="divide-y divide-border">
        {songs.map(({ song, position }) => (
          <Link
            key={song._id}
            to={`/lyrics/${song.slug}`}
            className="group flex items-center gap-4 p-4 transition hover:bg-secondary/70"
          >
            {/* Position */}
            <span className="w-7 shrink-0 text-center text-sm tabular-nums text-muted">
              {position + 1}
            </span>

            {/* Song artwork */}
            <SongArtwork song={song} />

            {/* Song information */}
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-medium text-foreground transition group-hover:text-primary">
                {song.title}
              </h3>

              <p className="mt-1 truncate text-sm text-muted">
                {song.singers?.length
                  ? song.singers.join(", ")
                  : song.lyricist || "Unknown artist"}
              </p>

              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                {song.albumOrMovie && (
                  <span className="truncate">{song.albumOrMovie}</span>
                )}

                {song.language && <span>{song.language}</span>}
              </div>
            </div>

            {/* Navigation */}
            <span className="shrink-0 text-xl text-primary transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default CategorySongs;
