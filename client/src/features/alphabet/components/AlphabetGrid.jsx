import { Link } from "react-router-dom";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function AlphabetGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
          Browse Songs A–Z
        </h2>

        <p className="mt-2 text-sm text-muted">
          Explore song lyrics alphabetically.
        </p>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-7 sm:gap-2.5 md:grid-cols-9 lg:grid-cols-[repeat(13,minmax(0,1fr))]">
        {ALPHABET.map((letter) => (
          <Link
            key={letter}
            to={`/songs/alphabet/${letter}`}
            aria-label={`Browse songs starting with ${letter}`}
            className="flex aspect-square items-center justify-center rounded-lg border border-border bg-surface text-base font-semibold text-foreground transition hover:border-primary hover:bg-secondary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {letter}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default AlphabetGrid;
