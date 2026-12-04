import { useEffect, useState } from "react";
import { Search, Plus, Trash2, ArrowLeft, Music2 } from "lucide-react";

import api from "../../../services/api.js";

import {
  getCategorySongs,
  addSongToCategory,
  removeSongFromCategory,
} from "../../categories/services/categoryService.js";

import { getSongs } from "../../songs/services/songService.js";

const PAGE_LIMIT = 10;

// Reusable song artwork component.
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
    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-secondary">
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
          <Music2 size={24} className="text-primary/70" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

const CategorySongManager = ({ category, onClose }) => {
  const [assignedSongs, setAssignedSongs] = useState([]);
  const [availableSongs, setAvailableSongs] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");

  // Fetch songs already assigned to this category.
  const fetchAssignedSongs = async () => {
    try {
      const response = await getCategorySongs(category._id, {
        page: 1,
        limit: 100,
      });

      setAssignedSongs(response?.data?.songs || []);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to fetch category songs.",
      );
    }
  };

  // Fetch all songs available in the application.
  const fetchAvailableSongs = async () => {
    try {
      setLoading(true);

      const response = await getSongs({
        page,
        limit: PAGE_LIMIT,
        ...(search ? { search } : {}),
      });

      setAvailableSongs(response?.songs || []);
      setTotalPages(response?.pagination?.totalPages || 1);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to fetch available songs.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedSongs();
  }, [category._id]);

  useEffect(() => {
    fetchAvailableSongs();
  }, [category._id, page, search]);

  // Add a song to the category.
  const handleAddSong = async (songId) => {
    try {
      setActionId(songId);
      setError("");

      await addSongToCategory(category._id, songId);
      await fetchAssignedSongs();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add song.");
    } finally {
      setActionId(null);
    }
  };

  // Remove a song from the category.
  const handleRemoveSong = async (songId) => {
    try {
      setActionId(songId);
      setError("");

      await removeSongFromCategory(category._id, songId);
      await fetchAssignedSongs();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to remove song.");
    } finally {
      setActionId(null);
    }
  };

  // Search available songs.
  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <section className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-border p-2 text-muted transition hover:text-foreground"
          aria-label="Back to categories"
        >
          <ArrowLeft size={18} />
        </button>

        <div>
          <h2 className="text-xl font-semibold text-foreground">
            Manage Songs
          </h2>

          <p className="text-sm text-muted">Category: {category.name}</p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
        >
          {error}
        </p>
      )}

      {/* Songs already assigned */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">
          Songs in this category ({assignedSongs.length})
        </h3>

        {assignedSongs.length === 0 ? (
          <p className="text-sm text-muted">
            No songs have been added to this category yet.
          </p>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {assignedSongs.map(({ song, position }) => (
              <div
                key={song._id}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <SongArtwork song={song} />

                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {song.title}
                    </p>

                    <p className="mt-1 truncate text-sm text-muted">
                      {song.singers?.join(", ") ||
                        song.lyricist ||
                        "Unknown artist"}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      Position: {position + 1}
                      {song.language ? ` · ${song.language}` : ""}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveSong(song._id)}
                  disabled={actionId === song._id}
                  className="flex shrink-0 items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  <Trash2 size={15} />
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available songs */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Add Songs</h3>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search songs..."
              className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-4 text-foreground outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            Search
          </button>
        </form>

        {/* Available song list */}
        {loading ? (
          <p className="text-sm text-muted">Loading songs...</p>
        ) : availableSongs.length === 0 ? (
          <p className="text-sm text-muted">No songs found.</p>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {availableSongs.map((song) => {
              const isAssigned = assignedSongs.some(
                (item) => item.song._id === song._id,
              );

              return (
                <div
                  key={song._id}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <SongArtwork song={song} />

                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {song.title}
                      </p>

                      <p className="mt-1 truncate text-sm text-muted">
                        {song.singers?.join(", ") ||
                          song.lyricist ||
                          "Unknown artist"}
                      </p>

                      <p className="mt-1 truncate text-xs text-muted">
                        {song.language || "Unknown language"}
                        {song.albumOrMovie ? ` · ${song.albumOrMovie}` : ""}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddSong(song._id)}
                    disabled={isAssigned || actionId === song._id}
                    className="flex shrink-0 items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus size={15} />
                    {isAssigned ? "Added" : "Add"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPage((current) => current - 1)}
              disabled={page === 1}
              className="rounded-lg border border-border px-4 py-2 text-sm text-foreground disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-muted">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={page === totalPages}
              className="rounded-lg border border-border px-4 py-2 text-sm text-foreground disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default CategorySongManager;
