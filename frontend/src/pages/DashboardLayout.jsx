import { Link, Outlet } from 'react-router-dom';
import { UserRound } from 'lucide-react';

const DashboardLayout = () => {
  return (
    <section className="dashboard-layout">
      <aside className="sidebar">
        <h1>Dashboard</h1>
        <Link to="/profile" className="sidebar-link">
          <UserRound size={18} aria-hidden="true" />
          Profile
        </Link>
        <Link to="/preferences" className="sidebar-link">
          Preferences
        </Link>
        <Link to="bookmarks" className="sidebar-link">
          Bookmarks
        </Link>
        <Link to="liked" className="sidebar-link">
          Liked
        </Link>
      </aside>

      <main className="dashboard-main">
        <Outlet />
      </main>
    </section>
  );
};

export default DashboardLayout;
