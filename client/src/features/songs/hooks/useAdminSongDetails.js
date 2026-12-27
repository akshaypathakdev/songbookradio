import { useEffect, useState } from "react";
import {
  getSongBySlug,
  getSongLyrics,
} from "../services/songService.js";

function useAdminSongDetails(slug) {
  const [song, setSong] = useState(null);
  const [lyrics, setLyrics] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchSong = async () => {
      try {
        setLoading(true);
        setError("");
        setSong(null);
        setLyrics("");

        const [songData, lyricsData] = await Promise.all([
          getSongBySlug(slug, { signal: controller.signal }),
          getSongLyrics(slug, { signal: controller.signal }),
        ]);

        if (controller.signal.aborted) return;

        const fetchedSong = songData?.song;

        if (!fetchedSong) {
          throw new Error("Song details were not found.");
        }

        setSong(fetchedSong);
        setLyrics(typeof lyricsData === "string" ? lyricsData : "");
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message ||
          err.message ||
          "Failed to load song details.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSong();

    return () => controller.abort();
  }, [slug]);

  return { song, lyrics, loading, error };
}

export default useAdminSongDetails;
