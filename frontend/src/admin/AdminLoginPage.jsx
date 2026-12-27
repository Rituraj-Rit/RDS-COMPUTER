import { SignIn, useAuth } from '@clerk/react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import Brand from '../components/Brand.jsx';

const appearance = {
  variables: {
    colorPrimary: '#22d3ee',
    colorBackground: '#060d20',
    colorText: '#e2e8f0',
    colorTextSecondary: '#94a3b8',
    colorInputBackground: '#050a18',
    colorInputText: '#f8fafc'
  },
  elements: {
    rootBox: 'w-full',
    card: '!border-0 !bg-transparent !p-0 !shadow-none',
    headerTitle: '!text-white',
    headerSubtitle: '!text-slate-400',
    formFieldLabel: '!text-slate-300',
    formFieldInput: '!border-white/10',
    footerAction: '!hidden'
  }
};

function sanitizeRedirect(raw) {
  if (typeof raw === 'string' && raw.startsWith('/admin') && !raw.startsWith('//')) {
    return raw;
  }
  return '/admin/dashboard';
}

function AuthShell({ title, children }) {
  return (
    <main className="relative grid min-h-screen place-items-center bg-[#040814] px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-tech-grid opacity-50" />
      <section className="relative z-10 w-full max-w-md">
        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <Brand />
          <h1 className="mt-7 font-display text-2xl font-extrabold text-white">{title}</h1>
          <p className="mt-1 text-xs text-slate-400">
            Authorized administrator sign-in only.
          </p>
          <div className="mt-5 overflow-x-auto [&_.cl-rootBox]:!w-full [&_.cl-cardBox]:!max-w-full">
            {children}
          </div>
          <Link
            to="/"
            className="mt-6 block text-center text-xs font-medium text-slate-400 transition-colors hover:text-cyan-300"
          >
            ← Back to showroom
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function AdminLoginPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const [searchParams] = useSearchParams();
  const redirectTo = sanitizeRedirect(searchParams.get('redirect_url'));

  if (isLoaded && isSignedIn) return <Navigate to={redirectTo} replace />;

  return (
    <AuthShell title="Admin Console">
      <SignIn
        routing="path"
        path="/admin/login"
        fallbackRedirectUrl={redirectTo}
        appearance={appearance}
      />
    </AuthShell>
  );
}
