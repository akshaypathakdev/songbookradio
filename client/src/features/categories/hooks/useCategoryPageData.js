import { useCallback, useEffect, useState } from "react";
import {
  getCategoryBySlug,
  getCategorySongs,
} from "../services/categoryService.js";

const PAGE_LIMIT = 20;

function useCategoryPageData(slug, page) {
  const [category, setCategory] = useState(null);
  const [songs, setSongs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const fetchCategory = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");
      setNotFound(false);

      const categoryResponse = await getCategoryBySlug(slug, { signal });

      // Support the category response shapes used by the API.
      const categoryData =
        categoryResponse?.data?.category ??
        categoryResponse?.category ??
        categoryResponse?.data ??
        null;

      if (!categoryData?._id) {
        throw new Error("Category not found.");
      }

      const songsResponse = await getCategorySongs(
        categoryData._id,
        {
          page,
          limit: PAGE_LIMIT,
        },
        { signal },
      );

      if (signal?.aborted) return;
      setCategory(categoryData);
      setSongs(songsResponse?.data?.songs || []);
      setPagination(songsResponse?.data?.pagination || null);
    } catch (error) {
      if (signal?.aborted) return;
      setNotFound(
        error.response?.status === 404 || error.message === "Category not found.",
      );
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load this category.",
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [slug, page]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCategory(controller.signal);

    return () => controller.abort();
  }, [fetchCategory]);

  return { category, songs, pagination, loading, error, notFound, fetchCategory };
}

export default useCategoryPageData;
