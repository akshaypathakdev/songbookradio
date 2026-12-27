import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import useRecentlyAddedCategories from "../hooks/useRecentlyAddedCategories.js";
import CategoryCard from "./CategoryCard.jsx";
import { CategoryGridSkeleton } from "../../../components/ui/skeleton/index.js";

function RecentlyAddedCategories() {
  const { categories, loading, error } = useRecentlyAddedCategories();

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
        <CategoryGridSkeleton
          count={5}
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
        />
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
