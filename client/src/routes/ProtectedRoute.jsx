import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { PageSkeleton } from "../components/ui/skeleton/index.js";

function ProtectedRoute() {
  const { isAuthenticated, loading, authError, checkAuth } = useAuth();

  const location = useLocation();
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);

    try {
      await checkAuth();
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return <PageSkeleton />;
  }

  if (authError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
        <p className="text-sm text-muted">{authError}</p>

        <button
          type="button"
          onClick={handleRetry}
          disabled={retrying}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {retrying ? "Retrying..." : "Try Again"}
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
