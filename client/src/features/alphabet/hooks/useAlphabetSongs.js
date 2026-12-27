import { useCallback, useEffect, useState } from "react";
import { getAlphabetSongs } from "../services/alphabetService.js";

const PAGE_LIMIT = 20;

function useAlphabetSongs(letter, page) {
    const [songs, setSongs] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchSongs = useCallback(async (signal) => {
        try {
            setLoading(true);
            setError("");

            const response = await getAlphabetSongs(
                letter,
                {
                    page,
                    limit: PAGE_LIMIT,
                },
                { signal },
            );

            if (signal?.aborted) return;

            setSongs(response?.data?.songs || []);
            setPagination(response?.data?.pagination || null);
        } catch (error) {
            if (signal?.aborted) return;

            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to load songs.",
            );
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [letter, page]);

    useEffect(() => {
        const controller = new AbortController();

        fetchSongs(controller.signal);

        return () => controller.abort();
    }, [fetchSongs]);

    return { songs, pagination, loading, error, fetchSongs };
}

export default useAlphabetSongs;