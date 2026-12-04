import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import api from "../../../services/api.js";
import CategoryCard from "./CategoryCard.jsx";

function RecentlyAddedCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        const { data } = await api.get("/categories", {
          params: { limit: 5 },
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setCategories(Array.isArray(data?.categories) ? data.categories : []);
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

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      aria-labelledby="recently-added-categories-heading"
    >
      <div className="mb-7 flex items-center justify-between">
        <div>
          <h2
            id="recently-added-categories-heading"
            className="text-2xl font-bold text-foreground"
          >
            Recently Added Collections
          </h2>

          <p className="mt-1 text-sm text-muted">
            Discover the latest song collections on SongBook.
          </p>
        </div>

        <Link
          to="/categories"
          className="flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-accent"
        >
          Explore all
          <ArrowRight size={16} />
        </Link>
      </div>

      {loading ? (
        <p className="py-8 text-center text-muted" role="status">
          Loading collections...
        </p>
      ) : error ? (
        <p className="py-8 text-center text-red-600" role="alert">
          {error}
        </p>
      ) : categories.length === 0 ? (
        <p className="py-8 text-center text-muted">
          No collections have been added yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {categories.map((category) => (
            <CategoryCard key={category._id} category={category} />
          ))}
        </div>
      )}
    </section>
  );
}

export default RecentlyAddedCategories;
