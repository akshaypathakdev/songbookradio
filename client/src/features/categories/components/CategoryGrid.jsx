import CategoryCard from "./CategoryCard.jsx";

function CategoryGrid({ categories = [] }) {
  if (!categories.length) {
    return (
      <div className="rounded-xl border border-border bg-surface px-4 py-12 text-center sm:rounded-2xl sm:px-6 sm:py-16">
        <h3 className="text-base font-semibold text-foreground sm:text-lg">
          No categories found
        </h3>

        <p className="mt-2 text-xs text-muted sm:text-sm">
          Check back later for new music collections.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5">
      {categories.map((category) => (
        <CategoryCard key={category._id} category={category} />
      ))}
    </div>
  );
}

export default CategoryGrid;
