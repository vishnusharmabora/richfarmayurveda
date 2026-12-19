import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, ApiError, restoreSession, setAccessToken } from '../lib/api';
import { Profile } from '../lib/types';

export interface AuthUser {
  id: string;
  email: string;
}

interface Session {
  accessToken: string;
}

interface AuthResult {
  user: AuthUser;
  profile: Profile;
  accessToken: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null; profile: Profile | null }>;
  signUp: (
    email: string,
    password: string,
    name: string,
    phone: string,
  ) => Promise<{ error: string | null; needsOtp?: boolean }>;
  verifySignupOtp: (email: string, token: string) => Promise<{ error: string | null }>;
  resendSignupOtp: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function message(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  function applySession(result: AuthResult) {
    setAccessToken(result.accessToken);
    setSession({ accessToken: result.accessToken });
    setUser(result.user);
    setProfile(result.profile);
  }

  async function refreshProfile() {
    if (!user) return;
    const data = await api<{ user: AuthUser; profile: Profile }>('/auth/me');
    setUser(data.user);
    setProfile(data.profile);
  }

  useEffect(() => {
    restoreSession<{ user: AuthUser; profile: Profile }>()
      .then((data) => {
        if (data) {
          setUser(data.user);
          setProfile(data.profile);
          setSession({ accessToken: 'cookie' });
        }
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  async function signIn(email: string, password: string) {
    try {
      const data = await api<AuthResult>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      applySession(data);
      return { error: null, profile: data.profile };
    } catch (error) {
      return { error: message(error, 'Could not sign in'), profile: null };
    }
  }

  async function signUp(email: string, password: string, name: string, phone: string) {
    try {
      const data = await api<{ needsOtp: boolean }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name, phone }),
      });
      return { error: null, needsOtp: data.needsOtp };
    } catch (error) {
      return { error: message(error, 'Could not create the account') };
    }
  }

  async function verifySignupOtp(email: string, token: string) {
    try {
      const data = await api<AuthResult>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email, otp: token }),
      });
      applySession(data);
      return { error: null };
    } catch (error) {
      return { error: message(error, 'Could not verify the code') };
    }
  }

  async function resendSignupOtp(email: string) {
    try {
      await api('/auth/resend-otp', { method: 'POST', body: JSON.stringify({ email }) });
      return { error: null };
    } catch (error) {
      return { error: message(error, 'Could not resend the code') };
    }
  }

  async function signOut() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // Clearing the local session is enough if the cookie is already gone.
    }
    setAccessToken(null);
    setSession(null);
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, signIn, signUp, verifySignupOtp, resendSignupOtp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
