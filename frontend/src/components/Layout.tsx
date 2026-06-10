import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button, FluidParticlesBackground } from "./ui";
import { cn } from "../lib/cn";

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    "text-sm transition-colors duration-300 relative group",
    isActive ? "text-foreground" : "text-foreground/70 hover:text-foreground"
  );
}

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const publicLinks = isHome
    ? [
        { to: "/#features", label: "Fonctionnalités", external: true },
        { to: "/#how-it-works", label: "Comment ça marche", external: true },
        { to: "/offres", label: "Offres" },
      ]
    : [{ to: "/offres", label: "Offres" }];

  const renderLink = (to: string, label: string, external?: boolean) => {
    if (external) {
      return (
        <a key={to} href={to} className={navLinkClass({ isActive: false })}>
          {label}
          <span className="absolute -bottom-1 left-0 h-px w-0 bg-foreground transition-all duration-300 group-hover:w-full" />
        </a>
      );
    }
    return (
      <NavLink key={to} to={to} className={navLinkClass}>
        {label}
        <span className="absolute -bottom-1 left-0 h-px w-0 bg-foreground transition-all duration-300 group-hover:w-full" />
      </NavLink>
    );
  };

  return (
    <header
      className={cn(
        "fixed z-50 transition-all duration-500",
        isScrolled ? "left-4 right-4 top-4" : "left-0 right-0 top-0"
      )}
    >
      <nav
        className={cn(
          "mx-auto transition-all duration-500",
          isScrolled || isMobileMenuOpen
            ? "max-w-[1200px] rounded-2xl border border-foreground/10 bg-background/80 shadow-lg backdrop-blur-xl"
            : "max-w-[1400px] bg-transparent"
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between px-6 transition-all duration-500 lg:px-8",
            isScrolled ? "h-14" : "h-20"
          )}
        >
          <Link to="/" className="group flex items-center gap-2">
            <span
              className={cn(
                "font-display tracking-tight transition-all duration-500",
                isScrolled ? "text-xl" : "text-2xl"
              )}
            >
              StageConnect
            </span>
            <span
              className={cn(
                "font-mono text-muted-foreground transition-all duration-500",
                isScrolled ? "mt-0.5 text-[10px]" : "mt-1 text-xs"
              )}
            >
              MA
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {publicLinks.map((link) =>
              renderLink(link.to, link.label, link.external)
            )}

            {user?.role === "STUDENT" && (
              <>
                {renderLink("/student/dashboard", "Tableau de bord")}
                {renderLink("/student/applications", "Candidatures")}
              </>
            )}

            {user?.role === "COMPANY" && (
              <>
                {renderLink("/company/dashboard", "Tableau de bord")}
                {renderLink("/company/offers", "Mes offres")}
              </>
            )}

            {!user && (
              <>
                {renderLink("/login", "Connexion")}
                <Link to="/register">
                  <Button
                    size="sm"
                    className={cn(
                      "transition-all duration-500",
                      isScrolled ? "h-8 px-4 text-xs" : "px-6"
                    )}
                  >
                    S&apos;inscrire
                  </Button>
                </Link>
              </>
            )}

            {user && (
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Déconnexion
              </Button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 md:hidden"
            aria-label="Menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </nav>

      <div
        className={cn(
          "fixed inset-0 z-40 bg-background transition-all duration-500 md:hidden",
          isMobileMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
      >
        <div className="flex h-full flex-col px-8 pb-8 pt-28">
          <div className="flex flex-1 flex-col justify-center gap-8">
            {[...publicLinks, ...(user ? [] : [{ to: "/login", label: "Connexion" }])].map(
              (link, i) =>
                link.external ? (
                  <a
                    key={link.to}
                    href={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "font-display text-5xl text-foreground transition-all duration-500 hover:text-muted-foreground",
                      isMobileMenuOpen
                        ? "translate-y-0 opacity-100"
                        : "translate-y-4 opacity-0"
                    )}
                    style={{
                      transitionDelay: isMobileMenuOpen ? `${i * 75}ms` : "0ms",
                    }}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "font-display text-5xl text-foreground transition-all duration-500 hover:text-muted-foreground",
                      isMobileMenuOpen
                        ? "translate-y-0 opacity-100"
                        : "translate-y-4 opacity-0"
                    )}
                    style={{
                      transitionDelay: isMobileMenuOpen ? `${i * 75}ms` : "0ms",
                    }}
                  >
                    {link.label}
                  </Link>
                )
            )}
          </div>

          {!user && (
            <div
              className={cn(
                "flex gap-4 border-t border-foreground/10 pt-8 transition-all duration-500",
                isMobileMenuOpen
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              )}
              style={{ transitionDelay: isMobileMenuOpen ? "300ms" : "0ms" }}
            >
              <Link to="/login" className="flex-1" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="outline" className="h-14 w-full text-base">
                  Connexion
                </Button>
              </Link>
              <Link to="/register" className="flex-1" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="h-14 w-full text-base">S&apos;inscrire</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function Layout() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const isOffersList = location.pathname === "/offres";
  const isOfferDetail = /^\/offres\/[^/]+$/.test(location.pathname);
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  return (
    <div className="relative flex min-h-screen flex-col">
      {isOffersList && (
        <FluidParticlesBackground
          className="pointer-events-none fixed inset-0 z-0"
          particleCount={1400}
        />
      )}
      <Navbar />
      {isAuthPage ? (
        <Outlet />
      ) : (
        <>
          <main
            className={cn(
              "relative z-10 flex-1",
              isHome && "flex w-full flex-col",
              isOfferDetail && "w-full p-0",
              !isHome &&
                !isOfferDetail &&
                "mx-auto w-full max-w-7xl px-6 pb-8 pt-24 lg:px-12"
            )}
          >
            <Outlet />
          </main>
          {!isHome && !isOfferDetail && (
            <footer className="relative z-10 border-t border-foreground/10 py-8 text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} StageConnect — Plateforme de gestion
              des stages
            </footer>
          )}
        </>
      )}
    </div>
  );
}
