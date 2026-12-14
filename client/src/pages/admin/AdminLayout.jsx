import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <main className="admin-layout">
      <aside className="admin-sidebar">
        <div>
          <h2>Admin Panel</h2>
          {user && <p className="admin-user">{user.name}</p>}
        </div>

        <nav className="admin-nav">
          <NavLink to="/admin/content">Content</NavLink>
          <span>Notices — coming later</span>
          <span>Library — coming later</span>
          <span>Mentors — coming later</span>
        </nav>

        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </aside>

      <section className="admin-main">
        <Outlet />
      </section>
    </main>
  );
}

export default AdminLayout;
