import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function getLinks() {
    if (!user) {
      return [
        {to:'/',label:"Home"},
        { to: "/#notices", label: "Notices", isHash: true },
        { to: "/login", label: "Login" },
        { to: "/register", label: "Sign up", isPrimary: true },
      ];
    }

    if (user.role === "student") {
      return [
        { to: "/", label: "Home" },
        { to: "/exams", label: "Exam" },
        { to: "/library", label: "Library" },
        { to: "/allMentors", label: "Connect mentor" },
        { to: "/getMyProfile", label: "Profile" },
      ];
    }

    if (user.role === "mentor") {
      return [
        { to: "/mentor", label: "Dashboard" },
        { to: "/exams", label: "Exam" },
        { to: "/library", label: "Library" },
      ];
    }

    return [
      { to: "/admin/content", label: "Admin Panel" },
      { to: "/library", label: "Library" },
    ];
  }

  function handleLogout() {
    logout();
    setIsMenuOpen(false);
    navigate("/login", { replace: true });
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  const links = getLinks();

  function renderLinks(isMobile = false) {
    return (
      <>
        {links.map((item) => {
          if (item.isHash) {
            return (
              <a
                key={item.to}
                href={item.to}
                onClick={closeMenu}
                className="text-sm font-medium text-slate-700 hover:text-primary"
              >
                {item.label}
              </a>
            );
          }

          if (item.isPrimary) {
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={`rounded-btn bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark ${
                  isMobile ? "text-center" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={closeMenu}
              className={({ isActive }) =>
                `text-sm font-medium ${
                  isActive
                    ? "text-primary font-semibold"
                    : "text-slate-700 hover:text-primary"
                }`
              }
            >
              {item.label}
            </NavLink>
          );
        })}

        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className={`rounded-btn border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-red-300 hover:text-red-600 ${
              isMobile ? "w-full text-left" : ""
            }`}
          >
            Logout
          </button>
        )}
      </>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 text-lg font-bold text-slate-900"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-btn bg-primary text-sm font-bold text-white">
            ED
          </span>
          <span>EDLOCITY</span>
        </Link>

        {/* Desktop links */}
        <nav
          className="hidden items-center gap-6 md:flex"
          aria-label="Main navigation"
        >
          {renderLinks(false)}
        </nav>

        {/* Mobile hamburger button */}
        <button
          type="button"
          className="rounded-btn border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 md:hidden"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation menu"
        >
          {isMenuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {isMenuOpen && (
        <nav
          className="flex flex-col gap-3 border-t border-slate-200 bg-surface px-4 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          {renderLinks(true)}
        </nav>
      )}
    </header>
  );
}

export default Navbar;