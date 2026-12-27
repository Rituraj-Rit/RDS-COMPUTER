import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth as useClerkAuth } from '@clerk/react';
import api, { getErrorMessage } from '../services/api.js';
import { setClerkTokenProvider } from '../services/authToken.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { getToken, isLoaded, isSignedIn, signOut, userId } = useClerkAuth();
  const [admin, setAdmin] = useState(null);
  const [adminLoading, setAdminLoading] = useState(true);
  const [adminError, setAdminError] = useState('');

  useEffect(() => {
    setClerkTokenProvider(getToken);
    return () => setClerkTokenProvider(null);
  }, [getToken]);

  useEffect(() => {
    let active = true;
    if (!isLoaded) return () => { active = false; };

    if (!isSignedIn || !userId) {
      setAdmin(null);
      setAdminError('');
      setAdminLoading(false);
      return () => { active = false; };
    }

    setAdminLoading(true);
    setAdminError('');

    async function verifyAdmin() {
      try {
        const token = await getToken();
        if (!token) {
          throw Object.assign(new Error('Clerk session expired. Please sign in again.'), {
            response: { status: 401 }
          });
        }
        const { data } = await api.get('/admin/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!data?.admin?.id) {
          throw new Error('The backend returned an invalid admin verification response.');
        }
        if (active) setAdmin(data.admin);
      } catch (error) {
        if (!active) return;
        setAdmin(null);
        const status = error.response?.status;
        if (status === 401) {
          // Handle expired/invalid session gracefully by signing out of Clerk
          await signOut().catch(() => {});
          if (active) setAdminError('');
        } else if (status === 403) {
          setAdminError('');
        } else {
          setAdminError(getErrorMessage(error));
        }
      } finally {
        if (active) setAdminLoading(false);
      }
    }

    verifyAdmin();

    return () => { active = false; };
  }, [isLoaded, isSignedIn, userId, getToken, signOut]);

  const logout = useCallback(async () => {
    await signOut();
    setAdmin(null);
    setAdminError('');
  }, [signOut]);

  const value = useMemo(() => ({
    admin,
    adminError,
    loading: !isLoaded || (isSignedIn && adminLoading),
    isSignedIn,
    logout
  }), [admin, adminError, isLoaded, isSignedIn, adminLoading, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
