"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
    const router = useRouter();
    const { user, isAuthenticated, logout, isLoading } = useAuth();

    const handleLogout = () => {
        logout();
        router.push("/");
    };

    return (
        <nav className="fixed top-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-b border-border z-50">
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link href={isAuthenticated ? "/dashboard" : "/"} className="text-xl font-bold text-primary">
                    Webhook Sub
                </Link>

                {/* Navigation */}
                <div className="flex items-center gap-4">
                    <Link
                        href="/docs"
                        className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                        Docs
                    </Link>

                    {isLoading ? (
                        <span className="text-muted-foreground text-sm">Loading...</span>
                    ) : isAuthenticated ? (
                        <>
                            <Link
                                href="/dashboard"
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                Dashboard
                            </Link>
                            <Link
                                href="/test"
                                className="px-3 py-1.5 bg-accent/20 text-accent font-medium rounded-lg hover:bg-accent/30 transition-all"
                            >
                                Test
                            </Link>
                            <span className="text-muted-foreground text-sm hidden sm:inline">
                                {user?.email}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-all"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                href="/signup"
                                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all"
                            >
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
