import { createContext, useContext, useEffect, useState } from 'react';
import { api, errorMessage, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));
  const [error, setError] = useState('');

  // Restore the session after a page reload.
  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  async function authenticate(path, values) {
    const { data } = await api.post(path, values);
    tokenStore.set(data.token);
    setError('');
    setUser(data.user);
  }

  const value = {
    user,
    setUser,
    loading,
    error,
    login: (values) => authenticate('/auth/login', values),
    register: (values) => authenticate('/auth/register', values),
    logout: () => {
      tokenStore.clear();
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
