import { ClerkProvider } from '@clerk/react';
import { Outlet, useNavigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

export default function AdminAuthProvider() {
  const navigate = useNavigate();

  if (!publishableKey) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#040814] px-4 text-slate-100">
        <p role="alert" className="glass-card rounded-2xl p-6 text-sm text-rose-300">
          Set VITE_CLERK_PUBLISHABLE_KEY in frontend/.env to open the admin console.
        </p>
      </main>
    );
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      afterSignOutUrl="/"
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
    >
      <AuthProvider><Outlet /></AuthProvider>
    </ClerkProvider>
  );
}
