import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-slate-600 md:flex-row">
        <p className="font-medium text-slate-800">
          EDLOCITY &copy; {new Date().getFullYear()}
        </p>

        <nav className="flex flex-wrap items-center justify-center gap-6" aria-label="Footer navigation">
          <Link to="/help" className="hover:text-primary">
            Help / Support
          </Link>
          <Link to="/about" className="hover:text-primary">
            About us
          </Link>
          <Link to="/privacy" className="hover:text-primary">
            Privacy policy
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;