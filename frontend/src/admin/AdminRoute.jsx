import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { RdsBrandLoader } from '../components/RdsLoader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';

export default function AdminRoute() {
  const { admin, adminError, isSignedIn, loading, logout } = useAuth();
  const location = useLocation();
  const [logoutError, setLogoutError] = useState('');

  async function signOut() {
    setLogoutError('');
    try {
      await logout();
    } catch (error) {
      setLogoutError(getErrorMessage(error));
    }
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#040814] px-4">
        <RdsBrandLoader label="Verifying administrator access..." />
      </div>
    );
  }

  if (!isSignedIn) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/admin/login?redirect_url=${redirect}`} replace />;
  }

  if (adminError) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#040814] px-4 text-slate-100">
        <section className="glass-card w-full max-w-lg rounded-2xl p-7 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
            <ShieldAlert size={22} />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-white">Could not verify admin access</h1>
          <p role="alert" className="mt-2 text-sm text-rose-300">{adminError}</p>
          {logoutError && <p role="alert" className="mt-2 text-sm text-rose-300">{logoutError}</p>}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={signOut} className="btn-primary-tech px-5 py-2.5 text-xs">
              Sign out
            </button>
            <Link to="/" className="btn-ghost-tech px-5 py-2.5 text-xs">
              Back to storefront
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#040814] px-4 text-slate-100">
        <section className="glass-card w-full max-w-lg rounded-2xl p-7 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
            <ShieldAlert size={22} />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-white">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-400">
            This Clerk account is not authorized. Only the assigned administrator account
            in Supabase can access the RDS COMPUTER Admin Console.
          </p>
          {logoutError && <p role="alert" className="mt-2 text-sm text-rose-300">{logoutError}</p>}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={signOut} className="btn-primary-tech px-5 py-2.5 text-xs">
              Sign out
            </button>
            <Link to="/" className="btn-ghost-tech px-5 py-2.5 text-xs">
              Back to storefront
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return <Outlet />;
}
