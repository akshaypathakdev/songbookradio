import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

import { FolderOpen, LayoutDashboard, LogOut, Music2 } from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import Seo from "../components/seo/Seo.jsx";

function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);

  const navigationItems = [
    {
      label: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "Categories",
      path: "/admin/categories",
      icon: FolderOpen,
    },
  ];

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
    } finally {
      navigate("/admin/login", { replace: true });
    }
  };

  const getNavLinkClasses = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-primary/10 text-primary"
        : "text-muted hover:bg-secondary hover:text-foreground"
    }`;

  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="Admin | SongBookRadio"
        description="SongBookRadio administrator dashboard."
        canonicalPath="/admin"
        robots="noindex,nofollow"
      />
      {/* Admin Header */}
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          {/* Branding */}
          <Link to="/admin" className="flex shrink-0 items-center gap-2">
            <Music2 size={25} className="text-primary" aria-hidden="true" />

            <span className="text-xl font-bold text-foreground">SongBook</span>

            <span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-primary">
              Admin
            </span>
          </Link>

          {/* Navigation */}
          <nav
            aria-label="Admin navigation"
            className="flex flex-wrap items-center gap-2"
          >
            {navigationItems.map(({ label, path, icon: Icon, end }) => (
              <NavLink
                key={path}
                to={path}
                end={end}
                className={getNavLinkClasses}
              >
                <Icon size={17} aria-hidden="true" />
                {label}
              </NavLink>
            ))}

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Log out of admin account"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut size={17} aria-hidden="true" />

              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </nav>
        </div>
      </header>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
