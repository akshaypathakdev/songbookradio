import { useCallback, useEffect, useState } from "react";
import {
  deleteCategory,
  getCategories,
} from "../../categories/services/categoryService.js";

const PAGE_LIMIT = 10;

function useAdminCategories() {
  const [categories, setCategories] = useState([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCategories, setTotalCategories] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [managingCategory, setManagingCategory] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCategories({
        page,
        limit: PAGE_LIMIT,
        ...(search ? { search } : {}),
      });

      setCategories(data?.categories || []);
      setTotalPages(data?.pagination?.totalPages || 1);
      setTotalCategories(data?.pagination?.totalDocs || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load categories. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  const handleCreate = () => {
    setEditingCategory(null);
    setShowForm(true);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleFormSuccess = async () => {
    setShowForm(false);
    setEditingCategory(null);
    await fetchCategories();
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingCategory(null);
  };

  const handleManageSongs = (category) => {
    setManagingCategory(category);
    setError("");
  };

  const handleCloseSongManager = () => {
    setManagingCategory(null);
    fetchCategories();
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?\n\nThis will also remove its song memberships.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(category._id);
      setError("");

      await deleteCategory(category._id);

      if (categories.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await fetchCategories();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete category. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return {
    categories,
    page,
    setPage,
    totalPages,
    totalCategories,
    searchInput,
    setSearchInput,
    search,
    loading,
    error,
    setError,
    showForm,
    editingCategory,
    managingCategory,
    deletingId,
    fetchCategories,
    handleSearch,
    handleClearSearch,
    handleCreate,
    handleEdit,
    handleFormSuccess,
    handleCancelForm,
    handleManageSongs,
    handleCloseSongManager,
    handleDelete,
  };
}

export default useAdminCategories;
