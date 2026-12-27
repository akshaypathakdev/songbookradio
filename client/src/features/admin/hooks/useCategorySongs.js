import { useCallback, useEffect, useState } from "react";
import {
  getCategorySongs,
  addSongToCategory,
  removeSongFromCategory,
} from "../../categories/services/categoryService.js";
import { getSongs } from "../../songs/services/songService.js";

const PAGE_LIMIT = 10;

function useCategorySongs(categoryId) {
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
  const fetchAssignedSongs = useCallback(async () => {
    try {
      const response = await getCategorySongs(categoryId, {
        page: 1,
        limit: 100,
      });

      setAssignedSongs(response?.data?.songs || []);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to fetch category songs.",
      );
    }
  }, [categoryId]);

  // Fetch all songs available in the application.
  const fetchAvailableSongs = useCallback(async () => {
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
  }, [page, search]);

  useEffect(() => {
    fetchAssignedSongs();
  }, [fetchAssignedSongs]);

  useEffect(() => {
    fetchAvailableSongs();
  }, [categoryId, fetchAvailableSongs]);

  // Add a song to the category.
  const handleAddSong = async (songId) => {
    try {
      setActionId(songId);
      setError("");

      await addSongToCategory(categoryId, songId);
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

      await removeSongFromCategory(categoryId, songId);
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

  return {
    assignedSongs,
    availableSongs,
    searchInput,
    setSearchInput,
    page,
    setPage,
    totalPages,
    loading,
    actionId,
    error,
    handleAddSong,
    handleRemoveSong,
    handleSearch,
  };
}

export default useCategorySongs;
