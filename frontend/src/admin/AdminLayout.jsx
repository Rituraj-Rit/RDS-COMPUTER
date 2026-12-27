import { Boxes, LayoutDashboard, LogOut, Menu, Package, Store, UserCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Brand from '../components/Brand.jsx';
import { getErrorMessage } from '../services/api.js';

function SidebarContent({ admin, signOut, onNavigate }) {
  const navClass = ({ isActive }) =>
    `flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${isActive
      ? 'border border-cyan-400/25 bg-blue-600/20 text-cyan-300'
      : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <div className="flex h-full flex-col">
      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 px-3">
        Workspace
      </div>

      <nav className="mt-2 flex flex-col gap-1" aria-label="Admin navigation">
        <NavLink end to="/admin/dashboard" onClick={onNavigate} className={navClass}>
          <LayoutDashboard size={17} />
          <span>Overview</span>
        </NavLink>
        <NavLink to="/admin/products" onClick={onNavigate} className={navClass}>
          <Package size={17} />
          <span>Products</span>
        </NavLink>
        <NavLink to="/admin/profile" onClick={onNavigate} className={navClass}>
          <UserCircle size={17} />
          <span>My Profile</span>
        </NavLink>
      </nav>

      <div className="mt-6 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 px-3">
        Catalogue
      </div>
      <nav className="mt-2 flex flex-col gap-1" aria-label="Catalogue management">
        <NavLink to="/admin/categories" onClick={onNavigate} className={navClass}>
          <Boxes size={17} />
          <span>Categories</span>
        </NavLink>
      </nav>

      <div className="mt-auto pt-6">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:border-cyan-400/30 hover:text-white"
        >
          <Store size={16} className="text-cyan-400" />
          <span>View Storefront</span>
        </Link>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-[#040814]/80 p-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-bold text-white">
            {admin?.name?.slice(0, 1) || 'A'}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-white">{admin?.name || 'Administrator'}</div>
            <div className="truncate text-[10px] text-slate-400">{admin?.email || 'Store Admin'}</div>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  async function signOut() {
    setLogoutError('');
    try {
      await logout();
      navigate('/', { replace: true });
    } catch (error) {
      setLogoutError(getErrorMessage(error));
    }
  }

  return (
    <div className="min-h-screen bg-[#040814] text-slate-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-white/10 lg:bg-[#060d20] lg:p-5">
        <div className="mb-8">
          <Brand compact />
        </div>
        <SidebarContent admin={admin} signOut={signOut} />
      </aside>

      {/* Mobile / Tablet Topbar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-[#060d20]/95 px-4 backdrop-blur-xl lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-200 hover:border-cyan-400/40"
            aria-label="Open admin menu"
          >
            <Menu size={19} />
          </button>
          <Brand compact />
        </div>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-300 hover:text-white"
          aria-label="Sign out"
        >
          <LogOut size={15} />
          <span className="hidden min-[400px]:inline">Sign out</span>
        </button>
      </header>

      {/* Mobile / Tablet Slide-over Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-[#02050d]/80 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-white/10 bg-[#060d20] p-5 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between gap-2">
                <Brand compact />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white"
                  aria-label="Close admin menu"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SidebarContent
                  admin={admin}
                  signOut={signOut}
                  onNavigate={() => setDrawerOpen(false)}
                />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="min-w-0 flex-1">
        {logoutError && (
          <div role="alert" className="mx-4 mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300 lg:mx-8">
            {logoutError}
          </div>
        )}
        <header className="hidden h-14 items-center justify-between border-b border-white/10 bg-[#060d20]/60 px-8 text-xs font-semibold backdrop-blur-md lg:flex">
          <span className="tracking-wider text-slate-400">
            RDS COMPUTER <span className="text-cyan-400">/ ADMIN CONSOLE</span>
          </span>
          <span className="text-slate-500">Authenticated Session</span>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
