import CategoryCard from "./CategoryCard.jsx";

function CategoryGrid({ categories = [] }) {
  if (!categories.length) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
        <h3 className="text-lg font-semibold text-foreground">
          No categories found
        </h3>

        <p className="mt-2 text-sm text-muted">
          Check back later for new music collections.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {categories.map((category) => (
        <CategoryCard key={category._id} category={category} />
      ))}
    </div>
  );
}

export default CategoryGrid;
