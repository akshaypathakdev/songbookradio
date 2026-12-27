import { useEffect, useState } from "react";
import { getCategories } from "../services/categoryService.js";

function useRecentlyAddedCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        const data = await getCategories(
          { limit: 5 },
          { signal: controller.signal },
        );

        if (controller.signal.aborted) return;

        setCategories(
          Array.isArray(data?.categories) ? data.categories : [],
        );
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message ||
            "Failed to load recently added categories.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCategories();

    return () => controller.abort();
  }, []);

  return { categories, loading, error };
}

export default useRecentlyAddedCategories;
