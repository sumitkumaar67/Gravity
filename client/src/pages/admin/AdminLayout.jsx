import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div>
          <h2>Admin Panel</h2>
          {user && <p className="admin-user">{user.name}</p>}
        </div>

        <nav className="admin-nav">
          <NavLink to="/admin/content">Content</NavLink>
          <NavLink to="/admin/notices">Notices</NavLink>
          <NavLink to="/admin/library">Library</NavLink>
          <NavLink to="/admin/mentors">Mentors</NavLink>
        </nav>

        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </aside>

      <section className="admin-main">
        <Outlet />
      </section>
    </div>
  );
}

export default AdminLayout;
