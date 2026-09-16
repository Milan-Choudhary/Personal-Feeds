import { Link, Outlet } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import StatsBar from '../components/StatsBar.jsx';
import api from '../services/api.js';

const DashboardLayout = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { data } = await api.get('/users/stats');
        setStats(data.stats);
      } catch {
        setStats(null);
      }
    };

    loadStats();
    window.addEventListener('user-stats-updated', loadStats);

    return () => window.removeEventListener('user-stats-updated', loadStats);
  }, []);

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
        {stats && <StatsBar stats={stats} />}
      </aside>

      <main className="dashboard-main">
        <Outlet />
      </main>
    </section>
  );
};

export default DashboardLayout;
