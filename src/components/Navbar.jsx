import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect, useRef } from 'react';

const NAV_LINKS = [
  {
    to: '/quiz',
    label: 'Take Quiz',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    to: '/results',
    label: 'My Results',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    to: '/roadmaps',
    label: 'My Roadmaps',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
    ),
  },
];

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pictureFailed, setPictureFailed] = useState(false);
  const showPicture = user?.picture && !pictureFailed;
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close dropdown and mobile menu on route change
  useEffect(() => {
    setShowUserMenu(false);
    setMobileOpen(false);
  }, [location.pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    // Go home first, so the sign-in page doesn't offer to return the next person to this user's page
    navigate('/');
    logout();
    setShowUserMenu(false);
    setMobileOpen(false);
  };

  return (
    <header className="bg-ink-50/90 backdrop-blur-md border-b border-ink-200/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-0">
        <div className="flex items-center justify-between h-16">

          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <img
              src="/logo.png"
              alt="PathPrism logo"
              className="h-8 w-8 object-contain opacity-90 group-hover:opacity-100 transition-opacity"
            />
            <span className="font-display text-xl font-bold tracking-[-0.03em] text-ink-950 hidden sm:block">
              PathPrism
            </span>
          </Link>

          {/* Desktop nav links — authenticated only */}
          {isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-primary-500/10 text-primary-600 border border-primary-500/20'
                        : 'text-ink-600 hover:text-ink-800 hover:bg-ink-200/60'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          )}

          {/* Right side */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                {/* User dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2.5 hover:bg-ink-200/70 rounded-xl px-2.5 py-1.5 transition-colors"
                    aria-expanded={showUserMenu}
                  >
                    {showPicture ? (
                      <img
                        src={user.picture}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        onError={() => setPictureFailed(true)}
                        className="w-8 h-8 rounded-full ring-1 ring-primary-500/30"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-ink-50 font-semibold text-sm">
                        {user?.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="text-sm font-medium text-ink-700 hidden sm:block max-w-[120px] truncate">
                      {user?.name}
                    </span>
                    <svg
                      className={`w-3.5 h-3.5 text-ink-500 transition-transform duration-150 ${showUserMenu ? 'rotate-180' : ''}`}
                      fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-60 bg-ink-100 rounded-xl border border-ink-200 py-1.5 shadow-2xl animate-fade-in">
                      {/* Profile block */}
                      <div className="px-4 py-3 border-b border-ink-200">
                        <div className="flex items-center gap-3">
                          {showPicture ? (
                            <img src={user.picture} alt={user.name} referrerPolicy="no-referrer" onError={() => setPictureFailed(true)} className="w-9 h-9 rounded-full ring-1 ring-primary-500/30 shrink-0" />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-primary-500 flex items-center justify-center text-ink-50 font-bold text-sm shrink-0">
                              {user?.name?.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink-900 truncate">{user?.name}</p>
                            <p className="text-xs text-ink-500 truncate">{user?.email}</p>
                          </div>
                        </div>
                        {user?.role === 'admin' && (
                          <span className="inline-block mt-2.5 badge-accent">Admin</span>
                        )}
                      </div>

                      {/* Sign out */}
                      <div className="pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-ink-200/80 transition-colors flex items-center gap-2.5"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile hamburger */}
                <button
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg hover:bg-ink-200/70 text-ink-600 hover:text-ink-800 transition-colors"
                  aria-label="Toggle menu"
                >
                  {mobileOpen ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  )}
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary text-sm">
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {isAuthenticated && mobileOpen && (
          <div className="md:hidden border-t border-ink-200/60 pb-3 pt-2 animate-fade-in">
            <nav className="space-y-0.5">
              {NAV_LINKS.map(({ to, label, icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-primary-500/10 text-primary-600'
                        : 'text-ink-600 hover:text-ink-800 hover:bg-ink-200/50'
                    }`
                  }
                >
                  <span className="text-current opacity-70">{icon}</span>
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
