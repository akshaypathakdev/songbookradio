import { useEffect, useState } from "react";
import { getSongs } from "../services/songService.js";

function useSongSearch(query, page = 1) {
  const [songs, setSongs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query) {
      setSongs([]);
      setPagination(null);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchSongs = async () => {
      try {
        setLoading(true);
        setError("");
        setSongs([]);

        const data = await getSongs(
          { search: query, page, limit: 20 },
          { signal: controller.signal },
        );

        if (controller.signal.aborted) return;

        // Support both wrapped and direct aggregatePaginate responses.
        const result = data?.data || data;

        setSongs(
          Array.isArray(result?.songs)
            ? result.songs
            : Array.isArray(result?.docs)
              ? result.docs
              : [],
        );

        setPagination(
          result?.pagination || {
            totalDocs: result?.totalDocs ?? 0,
            totalPages: result?.totalPages ?? 1,
            page: result?.page ?? page,
            limit: result?.limit ?? 20,
            hasNextPage: result?.hasNextPage ?? false,
            hasPrevPage: result?.hasPrevPage ?? false,
          },
        );
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(err.response?.data?.message || "Failed to search songs.");
        setSongs([]);
        setPagination(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSongs();

    return () => controller.abort();
  }, [query, page]);

  return { songs, pagination, loading, error };
}

export default useSongSearch;
