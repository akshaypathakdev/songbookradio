import { useEffect, useState } from "react";
import { getSongs } from "../services/songService.js";

function useRecentlyAddedSongs() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchSongs = async () => {
      try {
        const data = await getSongs(
          { limit: 6 },
          { signal: controller.signal },
        );

        if (controller.signal.aborted) return;

        setSongs(Array.isArray(data?.songs) ? data.songs : []);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message || "Failed to load recently added songs.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSongs();

    return () => controller.abort();
  }, []);

  return { songs, loading, error };
}

export default useRecentlyAddedSongs;
