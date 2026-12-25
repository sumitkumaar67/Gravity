import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "./BrandLogo";

function ChevronDownIcon({ open }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function getNavLinks() {
    if (!user) {
      return [
        { to: "/", label: "Home" },
        { to: "/exams", label: "Exams" },
        { to: "/mentors", label: "Mentors" },
        { to: "/notices", label: "Notices" },
        { to: "/#faqs", label: "FAQs", isHash: true },
      ];
    }

    if (user.role === "student") {
      return [
        { to: "/home", label: "Main" },
        { to: "/exams", label: "Exams" },
        { to: "/library", label: "Library" },
        { to: "/mentors", label: "Mentors" },
        { to: "/notices", label: "Notices" },
      ];
    }

    if (user.role === "mentor") {
      return [
        { to: "/mentor", label: "Dashboard" },
        { to: "/exams", label: "Exams" },
        { to: "/library", label: "Library" },
        { to: "/notices", label: "Notices" },
      ];
    }

    return [
      { to: "/admin/content", label: "Admin Panel" },
      { to: "/exams", label: "Exams" },
      { to: "/library", label: "Library" },
      { to: "/notices", label: "Notices" },
    ];
  }

  function getProfileMenuItems() {
    if (user?.role === "student") {
      return [
        // {
        //   to: "/home",
        //   label: "Student Home",
        //   subtitle: "Recent chapters & quick links",
        // },
        {
          to: "/profile",
          label: "My Profile",
          subtitle: "Your details, exam and goal",
        },
        {
          to: "/connections",
          label: "My Connections",
          subtitle: "Your mentor requests & contacts",
        },
        {
          to: "/help",
          label: "Help & Support",
          subtitle: "Answers and ways to reach us",
        },
      ];
    }

    if (user?.role === "mentor") {
      return [
        {
          to: "/mentor",
          label: "Mentor Dashboard",
          subtitle: "Profile, requests & resources",
        },
        {
          to: "/help",
          label: "Help & Support",
          subtitle: "Answers and ways to reach us",
        },
      ];
    }

    return [
      {
        to: "/admin/content",
        label: "Admin Panel",
        subtitle: "Content, notices, library & mentors",
      },
      {
        to: "/help",
        label: "Help & Support",
        subtitle: "Answers and ways to reach us",
      },
    ];
  }

  function handleLogout() {
    logout();
    setIsProfileOpen(false);
    setIsMenuOpen(false);
    navigate("/login", { replace: true });
  }

  function closeAll() {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  }

  const navLinks = getNavLinks();
  const profileItems = getProfileMenuItems();

  function renderNavLinks() {
    return navLinks.map((item) => {
      if (item.isHash) {
        return (
          <a
            key={item.to}
            href={item.to}
            onClick={closeAll}
            className="text-sm font-medium text-navy-alt transition hover:text-primary"
          >
            {item.label}
          </a>
        );
      }

      return (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={closeAll}
          className={({ isActive }) =>
            `text-sm font-medium transition ${
              isActive
                ? "font-semibold text-primary"
                : "text-navy-alt hover:text-primary"
            }`
          }
        >
          {item.label}
        </NavLink>
      );
    });
  }

  function renderAuthActions(isMobile = false) {
    if (!user) {
      return (
        <>
          <NavLink
            to="/login"
            onClick={closeAll}
            className="rounded-btn border border-primary/20 px-4 py-2 text-center text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-white/60"
          >
            Log in
          </NavLink>
          <Link
            to="/register"
            onClick={closeAll}
            className={`rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3559cc] ${
              isMobile ? "text-center" : ""
            }`}
          >
            Sign up
          </Link>
        </>
      );
    }

    if (isMobile) {
      return (
        <div className="flex flex-col gap-2">
          {profileItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={closeAll}
              className="rounded-btn px-2 py-1.5 text-sm font-medium text-navy-alt hover:bg-cream-alt"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 rounded-btn border border-navy-alt/20 px-4 py-2 text-left text-sm font-semibold text-navy-alt hover:border-red-400 hover:text-red-700"
          >
            Log out
          </button>
        </div>
      );
    }

    return (
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsProfileOpen((prev) => !prev)}
          aria-expanded={isProfileOpen}
          className="inline-flex items-center gap-1.5 rounded-btn border border-navy-alt/20 bg-white/70 px-3.5 py-2 text-sm font-semibold text-navy-alt transition hover:border-primary/40"
        >
          <span>{user.name?.split(" ")[0] || "Account"}</span>
          <ChevronDownIcon open={isProfileOpen} />
        </button>

        {isProfileOpen && (
          <div className="absolute right-0 mt-2 w-64 rounded-lg border border-[#04070e]/15 bg-cream p-2 shadow-lg">
            {profileItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeAll}
                className="block rounded-btn px-3 py-2 transition hover:bg-cream-alt"
              >
                <p className="text-sm font-semibold text-navy-alt">
                  {item.label}
                </p>
                <p className="text-xs text-[#394256]/75">{item.subtitle}</p>
              </Link>
            ))}

            <div className="my-1.5 border-t border-[#04070e]/10" />

            <button
              type="button"
              onClick={handleLogout}
              className="block w-full rounded-btn px-3 py-2 text-left text-sm font-semibold text-red-700 transition hover:bg-red-50"
            >
              Log out
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#04070e]/20 bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Left: Brand */}
        <div className="flex items-center md:flex-1">
          <Link to="/" onClick={closeAll}>
            <BrandLogo size="md" />
          </Link>
        </div>

        {/* Center: Main navigation */}
        <nav
          className="hidden items-center justify-center gap-7 md:flex"
          aria-label="Main navigation"
        >
          {renderNavLinks()}
        </nav>

        {/* Right: Auth / Profile */}
        <div className="hidden items-center justify-end gap-3 md:flex md:flex-1">
          {renderAuthActions(false)}
        </div>

        <button
          type="button"
          className="rounded-btn border border-[#04070e]/20 px-3 py-1.5 text-sm font-semibold text-navy-alt md:hidden"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation menu"
        >
          {isMenuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {isMenuOpen && (
        <nav
          className="flex flex-col gap-3 border-t border-[#04070e]/15 bg-cream px-4 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          {renderNavLinks()}
          <div className="mt-2 flex flex-col gap-3 border-t border-[#04070e]/15 pt-3">
            {renderAuthActions(true)}
          </div>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
