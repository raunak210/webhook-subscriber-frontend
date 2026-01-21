"use client";

import {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode,
} from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Types
interface User {
    id: string;
    name: string;
    email: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
    signup: (name: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
    logout: () => void;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Check auth on mount - verify token with backend
    useEffect(() => {
        const checkAuth = async () => {
            const savedToken = localStorage.getItem("token");

            if (!savedToken) {
                setIsLoading(false);
                return;
            }

            try {
                const response = await fetch(`${API_URL}/api/auth/check`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${savedToken}`,
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setToken(savedToken);
                    setUser(data.user);
                } else {
                    // Token invalid, clear storage
                    localStorage.removeItem("token");
                }
            } catch (error) {
                console.error("Auth check failed:", error);
                localStorage.removeItem("token");
            }

            setIsLoading(false);
        };

        checkAuth();
    }, []);

    // Login function
    const login = async (email: string, password: string) => {
        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, message: data.message || "Login failed" };
            }

            // Get user data from checkAuth
            const userResponse = await fetch(`${API_URL}/api/auth/check`, {
                headers: { Authorization: `Bearer ${data.token}` },
            });

            if (userResponse.ok) {
                const userData = await userResponse.json();
                setToken(data.token);
                setUser(userData.user);
                localStorage.setItem("token", data.token);
            }

            return { success: true, message: "Login successful" };
        } catch (error) {
            console.error("Login error:", error);
            return { success: false, message: "Network error" };
        }
    };

    // Signup function
    const signup = async (name: string, email: string, password: string) => {
        try {
            const response = await fetch(`${API_URL}/api/auth/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, message: data.message || "Signup failed" };
            }

            // Get user data from checkAuth
            const userResponse = await fetch(`${API_URL}/api/auth/check`, {
                headers: { Authorization: `Bearer ${data.token}` },
            });

            if (userResponse.ok) {
                const userData = await userResponse.json();
                setToken(data.token);
                setUser(userData.user);
                localStorage.setItem("token", data.token);
            }

            return { success: true, message: "Account created successfully" };
        } catch (error) {
            console.error("Signup error:", error);
            return { success: false, message: "Network error" };
        }
    };

    // Logout function
    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("token");
    };

    const value: AuthContextType = {
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        signup,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// useAuth hook
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
