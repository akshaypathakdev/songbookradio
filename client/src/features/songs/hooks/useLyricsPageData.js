import { useEffect, useState } from "react";
import {
  getSongBySlug,
  getSongLyrics,
} from "../services/songService.js";

function useLyricsPageData(slug) {
  const [song, setSong] = useState(null);
  const [lyrics, setLyrics] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchSong = async () => {
      try {
        setLoading(true);
        setError("");
        setNotFound(false);
        setSong(null);
        setLyrics("");

        const [songData, lyricsData] = await Promise.all([
          getSongBySlug(slug, { signal: controller.signal }),
          getSongLyrics(slug, { signal: controller.signal }),
        ]);

        if (controller.signal.aborted) return;

        const fetchedSong = songData?.song;

        if (!fetchedSong) {
          setNotFound(true);
          return;
        }

        setSong(fetchedSong);
        setLyrics(typeof lyricsData === "string" ? lyricsData : "");
      } catch (err) {
        if (controller.signal.aborted) return;

        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(
            err.response?.data?.message || "Failed to load song lyrics.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSong();

    return () => controller.abort();
  }, [slug]);

  return { song, lyrics, loading, notFound, error };
}

export default useLyricsPageData;
