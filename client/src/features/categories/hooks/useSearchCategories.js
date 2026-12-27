import { useEffect, useState } from "react";
import { getCategories } from "../services/categoryService.js";

function useSearchCategories(query) {
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");

  useEffect(() => {
    if (query) return;

    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoriesError("");

        const data = await getCategories(
          { limit: 100 },
          { signal: controller.signal },
        );

        if (controller.signal.aborted) return;

        setCategories(Array.isArray(data?.categories) ? data.categories : []);
      } catch (err) {
        if (controller.signal.aborted) return;

        setCategoriesError(
          err.response?.data?.message || "Failed to load collections.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false);
        }
      }
    };

    fetchCategories();

    return () => controller.abort();
  }, [query]);

  return { categories, categoriesLoading, categoriesError };
}

export default useSearchCategories;
