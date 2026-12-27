import { useCallback, useEffect, useState } from "react";
import { getCategories } from "../services/categoryService.js";

const PAGE_LIMIT = 12;

function useCategoryList(page) {
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCategories({
        page,
        limit: PAGE_LIMIT,
      });

      setCategories(response.categories || []);
      setPagination(response.pagination || null);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { categories, pagination, loading, error, fetchCategories };
}

export default useCategoryList;
