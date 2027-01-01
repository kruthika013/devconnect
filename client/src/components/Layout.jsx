import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const LINKS = [
  ['/dashboard', 'Dashboard'],
  ['/explore', 'Explore'],
  ['/projects', 'Projects'],
  ['/requests', 'Requests'],
  ['/profile', 'Profile'],
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  // Detail pages (a developer, matches, a workspace) should open at the top.
  useEffect(() => {
    if (/^\/(developers|projects)\/./.test(pathname)) window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <header>
        <nav>
          <Link to="/" className="brand">DevConnect</Link>
          {user ? (
            <>
              {LINKS.map(([to, text]) => (
                <NavLink key={to} to={to}>{text}</NavLink>
              ))}
              <button className="secondary" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register">Sign up</NavLink>
            </>
          )}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
