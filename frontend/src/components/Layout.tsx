import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "./ui";

function navClass({ isActive }: { isActive: boolean }) {
  return [
    "rounded-md px-3 py-2 text-sm font-medium transition",
    isActive
      ? "bg-indigo-50 text-indigo-700"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  ].join(" ");
}

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <NavLink to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span>🎓</span>
          <span>StageConnect</span>
        </NavLink>

        <div className="flex items-center gap-1">
          <NavLink to="/offres" className={navClass}>
            Offres
          </NavLink>

          {!user && (
            <>
              <NavLink to="/login" className={navClass}>
                Connexion
              </NavLink>
              <NavLink to="/register" className={navClass}>
                Inscription
              </NavLink>
            </>
          )}

          {user?.role === "STUDENT" && (
            <>
              <NavLink to="/student/dashboard" className={navClass}>
                Tableau de bord
              </NavLink>
              <NavLink to="/student/applications" className={navClass}>
                Mes candidatures
              </NavLink>
              <NavLink to="/student/profile" className={navClass}>
                Profil
              </NavLink>
            </>
          )}

          {user?.role === "COMPANY" && (
            <>
              <NavLink to="/company/dashboard" className={navClass}>
                Tableau de bord
              </NavLink>
              <NavLink to="/company/offers" className={navClass}>
                Mes offres
              </NavLink>
              <NavLink to="/company/profile" className={navClass}>
                Profil
              </NavLink>
            </>
          )}

          {user && (
            <Button variant="outline" size="sm" onClick={handleLogout} className="ml-2">
              Déconnexion
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
}

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} StageConnect — Plateforme de gestion des stages
      </footer>
    </div>
  );
}
