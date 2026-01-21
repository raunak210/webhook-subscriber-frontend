"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getPlatforms, Platform } from "@/services/platform.service";
import {
    getSubscriptions,
    createSubscription,
    deleteSubscription,
    Subscription,
} from "@/services/subscription.service";
import Navbar from "@/components/Navbar";

export default function DashboardPage() {
    const router = useRouter();
    const { user, token, logout, isAuthenticated, isLoading } = useAuth();

    const [platforms, setPlatforms] = useState<Platform[]>([]);
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    // Form state
    const [selectedPlatform, setSelectedPlatform] = useState("");
    const [callbackUrl, setCallbackUrl] = useState("");
    const [events, setEvents] = useState("");
    const [secretKey, setSecretKey] = useState("");
    const [formError, setFormError] = useState("");
    const [formLoading, setFormLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);

    // Redirect if not logged in
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push("/login");
        }
    }, [isLoading, isAuthenticated, router]);

    // Fetch data and poll every 2 seconds
    useEffect(() => {
        if (!token) return;

        fetchData(); // Initial fetch

        const interval = setInterval(fetchData, 2000);
        return () => clearInterval(interval);
    }, [token]);

    const fetchData = async () => {
        try {
            const [platformsData, subscriptionsData] = await Promise.all([
                getPlatforms(true),
                token ? getSubscriptions(token) : [],
            ]);
            setPlatforms(platformsData);
            setSubscriptions(subscriptionsData);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
        setLoadingData(false);
    };

    const handleCreateSubscription = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError("");
        setFormLoading(true);

        try {
            await createSubscription(token!, {
                platform: selectedPlatform,
                callbackUrl,
                events: events ? events.split(",").map((e) => e.trim()) : [],
                secretKey: secretKey || undefined,
            });

            // Refresh subscriptions and reset form
            fetchData();
            setSelectedPlatform("");
            setCallbackUrl("");
            setEvents("");
            setSecretKey("");
            setShowForm(false);
        } catch (error) {
            setFormError(error instanceof Error ? error.message : "Failed to create subscription");
        }

        setFormLoading(false);
    };

    const handleDeleteSubscription = async (id: string) => {
        if (!confirm("Are you sure you want to delete this subscription?")) return;

        try {
            await deleteSubscription(token!, id);
            fetchData();
        } catch (error) {
            console.error("Error deleting subscription:", error);
        }
    };

    const handleLogout = () => {
        logout();
        router.push("/");
    };

    if (isLoading || loadingData) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p className="text-muted-foreground">Loading...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background font-sans">
            <Navbar />

            {/* Dashboard Content */}
            <div className="pt-24 px-4 max-w-6xl mx-auto pb-12">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            Welcome, {user?.name}!
                        </h1>
                        <p className="text-muted-foreground">
                            Manage your webhook subscriptions
                        </p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:opacity-90 transition-all"
                    >
                        {showForm ? "Cancel" : "+ New Subscription"}
                    </button>
                </div>

                {/* Create Subscription Form */}
                {showForm && (
                    <div className="bg-card rounded-lg border border-border p-6 mb-6">
                        <h2 className="text-xl font-semibold text-foreground mb-4">
                            Create New Subscription
                        </h2>

                        {formError && (
                            <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg mb-4 text-sm">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleCreateSubscription} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Platform
                                </label>
                                <select
                                    value={selectedPlatform}
                                    onChange={(e) => setSelectedPlatform(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                    required
                                >
                                    <option value="">Select a platform</option>
                                    {platforms.map((p) => (
                                        <option key={p._id} value={p.name}>
                                            {p.displayName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Callback URL
                                </label>
                                <input
                                    type="url"
                                    value={callbackUrl}
                                    onChange={(e) => setCallbackUrl(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                    placeholder="https://your-app.com/webhook"
                                    required
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    Webhooks will be forwarded to this URL
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Event Filter (optional)
                                </label>
                                <input
                                    type="text"
                                    value={events}
                                    onChange={(e) => setEvents(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                    placeholder="push, pull_request, issues"
                                />
                                <p className="text-xs text-muted-foreground mt-1">d
                                    Comma-separated. Leave empty to receive all events.
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Secret Key (Recommended)
                                </label>
                                <input
                                    type="text"
                                    value={secretKey}
                                    onChange={(e) => setSecretKey(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                    placeholder="Secret Key"
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    Used to sign forwarded webhooks.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={formLoading}
                                className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:opacity-90 transition-all disabled:opacity-50"
                            >
                                {formLoading ? "Creating..." : "Create Subscription"}
                            </button>
                        </form>
                    </div>
                )}

                {/* Subscriptions List */}
                <div className="bg-card rounded-lg border border-border">
                    <div className="p-4 border-b border-border">
                        <h2 className="text-xl font-semibold text-foreground">
                            Your Subscriptions ({subscriptions.length})
                        </h2>
                    </div>

                    {subscriptions.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">
                            No subscriptions yet. Create one to get started!
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {subscriptions.map((sub) => (
                                <div
                                    key={sub._id}
                                    className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors cursor-pointer"
                                    onClick={() => router.push(`/dashboard/${sub._id}`)}
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-semibold text-foreground capitalize">
                                                {sub.platform}
                                            </span>
                                            <span
                                                className={`px-2 py-0.5 text-xs rounded-full ${sub.isActive
                                                    ? "bg-accent/20 text-accent"
                                                    : "bg-muted text-muted-foreground"
                                                    }`}
                                            >
                                                {sub.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground truncate max-w-md">
                                            {sub.callbackUrl}
                                        </p>
                                        <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                                            <span>Triggers: {sub.triggerCount}</span>
                                            <span>Failures: {sub.failureCount}</span>
                                            {sub.events.length > 0 && (
                                                <span>Events: {sub.events.join(", ")}</span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteSubscription(sub._id)}
                                        className="px-3 py-1.5 text-sm text-destructive bg-destructive/10 rounded-lg hover:bg-destructive/20 transition-all"
                                    >
                                        Delete
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
