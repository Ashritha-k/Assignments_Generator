import { Outlet, Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

function Layout() {
  const { logout, user } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
  };

  const navLinkClass = (path) =>
    `px-4 py-2 rounded-xl text-sm font-medium transition ${
      location.pathname === path
        ? "bg-white/15 text-white"
        : "text-slate-200 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Assignment Generator
            </h1>
            <p className="text-sm text-slate-400">
              Manage assignments with ease
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/dashboard" className={navLinkClass("/dashboard")}>
              Dashboard
            </Link>
            <Link
              to="/create-assignment"
              className={navLinkClass("/create-assignment")}
            >
              Create Assignment
            </Link>

            <div className="hidden md:flex items-center gap-3 ml-4 pl-4 border-l border-slate-700">
              <div className="text-right">
                <p className="text-sm font-medium text-white">{user?.name || "User"}</p>
                <p className="text-xs text-slate-400 capitalize">{user?.role || "student"}</p>
              </div>
              <button
                onClick={handleLogout}
                className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;