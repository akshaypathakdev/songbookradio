import { Link, useParams, useSearchParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import useAlphabetSongs from "../../features/alphabet/hooks/useAlphabetSongs.js";
import SongCard from "../../features/songs/components/SongCard.jsx";
import Seo from "../../components/seo/Seo.jsx";
import { SITE_URL } from "../../components/seo/seoConstants.js";

function AlphabetSongsPage() {
  const { letter: paramLetter } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const letter = paramLetter?.toUpperCase();
  const isValidLetter = /^[A-Z]$/.test(letter || "");

  const requestedPage = Number(searchParams.get("page"));
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const { songs, pagination, loading, error, fetchSongs } = useAlphabetSongs(
    isValidLetter ? letter : "",
    page,
  );

  const totalPages = pagination?.totalPages || 1;
  const currentPage = pagination?.currentPage || pagination?.page || page;

  const updatePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;

    if (nextPage === 1) {
      setSearchParams({});
    } else {
      setSearchParams({ page: String(nextPage) });
    }
  };

  if (!isValidLetter) {
    return (
      <>
        <Seo
          title="Page Not Found | SongBookRadio"
          description="The requested alphabet page could not be found."
          noindex
        />

        <div className="mx-auto max-w-7xl px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-foreground">
            Invalid alphabet
          </h1>

          <p className="mt-2 text-muted">
            Please choose a letter between A and Z.
          </p>

          <Link
            to="/"
            className="mt-5 inline-block text-primary hover:underline"
          >
            Back to Home
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Seo
        title={`Songs Starting With ${letter} | SongBookRadio`}
        description={`Browse song lyrics starting with the letter ${letter} on SongBookRadio.`}
        canonicalPath={
          currentPage > 1
            ? `/songs/alphabet/${letter}?page=${currentPage}`
            : `/songs/alphabet/${letter}`
        }
      />

      <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="text-sm text-muted transition hover:text-primary"
          >
            Home
          </Link>

          <h1 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl">
            Songs Starting With {letter}
          </h1>

          <p className="mt-2 text-sm text-muted">
            Explore song lyrics beginning with the letter {letter}.
          </p>

          {!loading && !error && pagination && (
            <p className="mt-3 text-sm text-muted">
              {pagination.totalSongs}{" "}
              {pagination.totalSongs === 1 ? "song" : "songs"} found
            </p>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div
            className="flex min-h-60 items-center justify-center"
            role="status"
          >
            <LoaderCircle className="animate-spin text-primary" size={28} />
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm text-muted">{error}</p>

            <button
              type="button"
              onClick={() => fetchSongs()}
              className="mt-4 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white"
            >
              Try Again
            </button>
          </div>
        ) : songs.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-muted">No songs found starting with {letter}.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {songs.map((song) => (
                <SongCard key={song._id} song={song} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav
                aria-label="Song pagination"
                className="mt-10 flex items-center justify-center gap-4"
              >
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => updatePage(currentPage - 1)}
                  className="rounded-lg border border-border px-4 py-2 text-sm text-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-muted">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => updatePage(currentPage + 1)}
                  className="rounded-lg border border-border px-4 py-2 text-sm text-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default AlphabetSongsPage;
