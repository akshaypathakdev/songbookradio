import { useEffect, useState } from "react";
import {
  deleteSong,
  getSongs,
} from "../../songs/services/songService.js";

function useAdminSongs() {
  const [songs, setSongs] = useState([]);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalSongs: 0,
    limit: 10,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingSongId, setDeletingSongId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchSongs = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getSongs(
          {
            page: pagination.currentPage,
            limit: pagination.limit,
            search,
          },
          { signal: controller.signal },
        );

        if (!controller.signal.aborted) {
          setSongs(data.songs || []);

          if (data.pagination) {
            setPagination(data.pagination);
          }
        }
      } catch (err) {
        if (!controller.signal.aborted && err.code !== "ERR_CANCELED") {
          setSongs([]);
          setError(err.response?.data?.message || "Failed to load songs.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSongs();

    return () => controller.abort();
  }, [pagination.currentPage, pagination.limit, search, refreshKey]);

  const handleSearch = (event) => {
    event.preventDefault();

    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));

    setSearch(query.trim());
  };

  const handleDelete = async (song) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${song.title}"? This action cannot be undone.`,
    );

    if (!confirmed || deletingSongId) return;

    try {
      setDeletingSongId(song._id);
      setError("");

      await deleteSong(song._id);

      if (songs.length === 1 && pagination.currentPage > 1) {
        setPagination((previous) => ({
          ...previous,
          currentPage: previous.currentPage - 1,
        }));
      }

      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete song.");
    } finally {
      setDeletingSongId(null);
    }
  };

  return {
    songs,
    query,
    setQuery,
    search,
    pagination,
    setPagination,
    loading,
    error,
    deletingSongId,
    handleSearch,
    handleDelete,
  };
}

export default useAdminSongs;
