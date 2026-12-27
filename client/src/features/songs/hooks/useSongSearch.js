import { useEffect, useState } from "react";
import { getSongs } from "../services/songService.js";

function useSongSearch(query) {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query) {
      setSongs([]);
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
          { search: query },
          { signal: controller.signal },
        );

        if (controller.signal.aborted) return;

        setSongs(Array.isArray(data?.songs) ? data.songs : []);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(err.response?.data?.message || "Failed to search songs.");
        setSongs([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSongs();

    return () => controller.abort();
  }, [query]);

  return { songs, loading, error };
}

export default useSongSearch;
