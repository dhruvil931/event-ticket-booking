import { createContext, useContext, useState } from 'react';
import { loginRequest, registerRequest } from '../api/authApi.js';

export const AuthContext = createContext(null);

// Reads saved user profile from localStorage safely.
function loadSavedUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Provides authenticated user state, JWT token, and auth actions to the app.
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(loadSavedUser);

  // Authenticates a user and persists their token and profile.
  async function login(credentials) {
    const data = await loginRequest(credentials);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  }

  // Creates a new user account and immediately signs them in.
  async function register(payload) {
    await registerRequest(payload);
    return login({ email: payload.email, password: payload.password });
  }

  // Syncs updated user profile fields in memory and localStorage.
  function updateUser(nextUser) {
    localStorage.setItem('user', JSON.stringify(nextUser));
    setUser(nextUser);
  }

  // Clears the active user session from state and localStorage.
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to access authentication state and actions from any component.
export function useAuth() {
  return useContext(AuthContext);
}
