import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ArticleView from './pages/ArticleView.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DashboardLayout from './pages/DashboardLayout.jsx';
import Bookmarks from './pages/Bookmarks.jsx';
import Liked from './pages/Liked.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Preferences from './pages/Preferences.jsx';
import Profile from './pages/Profile.jsx';
import Register from './pages/Register.jsx';

const App = () => {
  return (
    <div className="app-shell">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/articles/:id" element={<ArticleView />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="bookmarks" element={<Bookmarks />} />
              <Route path="liked" element={<Liked />} />
            </Route>
            <Route path="/preferences" element={<Preferences />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Routes>
      </main>
      <footer className="footer">Personal Feed</footer>
    </div>
  );
};

export default App;

