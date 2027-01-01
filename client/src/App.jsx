import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { ErrorMessage } from './components/Status.jsx';
import { useAuth } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Developer from './pages/Developer.jsx';
import Explore from './pages/Explore.jsx';
import Landing from './pages/Landing.jsx';
import Matches from './pages/Matches.jsx';
import Profile from './pages/Profile.jsx';
import Projects from './pages/Projects.jsx';
import Requests from './pages/Requests.jsx';
import Workspace from './pages/Workspace.jsx';

/** Pages nested under this route require a logged-in user. */
function Protected() {
  const { user, loading, error } = useAuth();
  if (loading) return <p className="muted">Loading…</p>;
  if (error && !user) return <ErrorMessage>{error}</ErrorMessage>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

const SECTIONS = { dashboard: Dashboard, explore: Explore, projects: Projects, requests: Requests, profile: Profile };

/** All main screens on one page; the nav bar scrolls to the matching section. */
function OnePage() {
  const { pathname, key } = useLocation();

  useEffect(() => {
    const scroll = () => document.getElementById(pathname.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    // Scroll again once the data above has loaded and moved the section.
    const timers = [50, 600].map((delay) => setTimeout(scroll, delay));
    return () => timers.forEach(clearTimeout);
  }, [pathname, key]);

  // Highlight the nav link for the section currently on screen.
  useEffect(() => {
    const highlight = () => {
      const ids = Object.keys(SECTIONS);
      const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 5;
      const current = atBottom
        ? ids.at(-1)
        : ids.filter((id) => document.getElementById(id)?.getBoundingClientRect().top <= 150).at(-1) ?? ids[0];
      document.querySelectorAll('header nav a').forEach((link) => {
        link.classList.toggle('spy', link.getAttribute('href') === `/${current}`);
      });
    };
    document.body.classList.add('one-page');
    window.addEventListener('scroll', highlight);
    highlight();
    return () => {
      window.removeEventListener('scroll', highlight);
      document.body.classList.remove('one-page');
      document.querySelectorAll('header nav a').forEach((link) => link.classList.remove('spy'));
    };
  }, [key]);

  // A new key on each nav click reloads the data, so the sections stay up to date.
  return (
    <div key={key}>
      {Object.entries(SECTIONS).map(([id, Section]) => (
        <section key={id} id={id} className="page-section"><Section /></section>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        <Route element={<Protected />}>
          <Route path="/dashboard" element={<OnePage />} />
          <Route path="/explore" element={<OnePage />} />
          <Route path="/developers/:id" element={<Developer />} />
          <Route path="/projects" element={<OnePage />} />
          <Route path="/projects/:id/matches" element={<Matches />} />
          <Route path="/projects/:id/workspace" element={<Workspace />} />
          <Route path="/requests" element={<OnePage />} />
          <Route path="/profile" element={<OnePage />} />
        </Route>
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  );
}
