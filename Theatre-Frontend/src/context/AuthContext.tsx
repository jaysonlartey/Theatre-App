import React, { createContext, useState, useEffect, ReactNode } from "react";

// Define the shape of the AuthContext
interface AuthContextType {
    token: string | null;
    userRole: string | null;
    setToken: (token: string | null) => void; 
    setUserRole: (role: string | null) => void;  
    login: (token: string, role: string) => void;
    logout: () => void;
  }
 // Create the AuthContext with an undefined default value 
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// AuthProvider component to provide authentication context to its children
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
   // State variables for token and user role
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [userRole, setUserRole] = useState<string | null>(localStorage.getItem("role"));

  // Effect to load token and role from localStorage on component mount
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedRole = localStorage.getItem("role");
    if (savedToken) setToken(savedToken);
    if (savedRole) setUserRole(savedRole);
  }, []);

  // Function to handle login
  const login = (newToken: string, role: string) => {
    // Log the role for debugging
    console.log("Logging in with role:", role); 

    // Save token to localStorage
    localStorage.setItem("token", newToken);
    // Save role to localStorage
    localStorage.setItem("role", role); 
    // Update state with new token
    setToken(newToken);
    // Update state with new role
    setUserRole(role);
};
  // Function to handle logout
  const logout = () => {
    // Remove token from localStorage
    localStorage.removeItem("token");
     // Remove role from localStorage
    localStorage.removeItem("role");
     // Clear token state
    setToken(null);
     // Clear role state
    setUserRole(null);
  };

  return (
    <AuthContext.Provider value={{ token, userRole, setToken, setUserRole, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
