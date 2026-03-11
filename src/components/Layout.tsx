import { Link, Outlet, useLocation } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function Layout() {
  const location = useLocation();

  const isPlayer = location.pathname.startsWith('/play');
  const isEditor = location.pathname.startsWith('/edit');

  return (
    <div className="layout">
      {/* Hide header in player mode for better immersion */}
      {!isPlayer && (
        <header className="navbar">
          <div className="navbar-content">
            <Link to="/" className="nav-brand">
              <BookOpen size={24} />
              <span>DynamicStory</span>
            </Link>

            <nav className="nav-links">
              <Link to="/" className={`nav-link ${!isEditor && location.pathname === '/' ? 'active' : ''}`}>
                Library
              </Link>
            </nav>
          </div>
        </header>
      )}

      <main className="main-content">
        <Outlet />
      </main>
      
      {/* Footer can be hidden in player/editor for full screen immersion */}
      {!isPlayer && !isEditor && (
        <footer className="footer">
          <p>Created with DynamicStory Engine</p>
        </footer>
      )}
    </div>
  );
}
