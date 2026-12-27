import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import useAdminSongDetails from "../../features/songs/hooks/useAdminSongDetails.js";
import SongUploadForm from "../../features/admin/components/SongUploadForm.jsx";

function EditSongPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { song, lyrics, loading, error } = useAdminSongDetails(slug);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <Link
          to="/admin/songs"
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to All Lyrics
        </Link>

        <h1 className="text-2xl font-bold text-foreground">Edit Song</h1>

        <p className="mt-1 text-sm text-muted">
          Update song information, artwork, and lyrics.
        </p>
      </div>

      {loading ? (
        <div
          className="rounded-xl border border-border bg-surface px-6 py-16 text-center"
          role="status"
        >
          <p className="text-sm text-muted">Loading song details...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-border bg-surface px-6 py-16 text-center">
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>

          <Link
            to="/admin/songs"
            className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
          >
            Return to All Lyrics
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <SongUploadForm
            song={song}
            lyrics={lyrics}
            onSuccess={() => navigate("/admin/songs", { replace: true })}
          />
        </div>
      )}
    </div>
  );
}

export default EditSongPage;
