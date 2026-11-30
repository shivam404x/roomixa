import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [badges, setBadges] = useState({ pendingConnections: 0, unreadMessages: 0 });
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem('flatmate_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await authApi.me();
      setUser(data.user);
      setBadges(data.badges || { pendingConnections: 0, unreadMessages: 0 });
      return data.user;
    } catch {
      localStorage.removeItem('flatmate_token');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const setSession = (token, nextUser) => {
    localStorage.setItem('flatmate_token', token);
    setUser(nextUser);
    refreshMe();
  };

  const logout = () => {
    authApi.logout().catch(() => {});
    localStorage.removeItem('flatmate_token');
    setUser(null);
    setBadges({ pendingConnections: 0, unreadMessages: 0 });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        badges,
        loading,
        refreshMe,
        setSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
