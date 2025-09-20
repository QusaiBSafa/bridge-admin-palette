import { createContext, useContext, useEffect, useState } from "react";
import { User, getAuthToken, removeAuthToken, setGlobalLogoutHandler } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  logout: () => void;
  setUser: (user: User) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  logout: () => {},
  setUser: () => {},
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    removeAuthToken();
    setUser(null);
    setIsAuthenticated(false);
    window.location.href = "/";
  };

  useEffect(() => {
    // Set global logout handler for API client
    setGlobalLogoutHandler(logout);
    
    const token = getAuthToken();
    if (token) {
      setIsAuthenticated(true);
      // You could fetch user data here if needed
    }
    setLoading(false);
  }, []);

  const handleSetUser = (userData: User) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      logout,
      setUser: handleSetUser,
      loading,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  return context;
};