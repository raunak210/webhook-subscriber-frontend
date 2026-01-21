"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
    getDeliveryLogs,
    DeliveryLog,
    Subscription,
} from "@/services/subscription.service";
import { fetchAuthAPI } from "@/services/api";
import Navbar from "@/components/Navbar";

export default function SubscriptionDetailPage() {
    const router = useRouter();
    const params = useParams();
    const subscriptionId = params.subscriptionId as string;
    const { token, isAuthenticated, isLoading } = useAuth();

    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [logs, setLogs] = useState<DeliveryLog[]>([]);
    const [loadingData, setLoadingData] = useState(true);
    const [error, setError] = useState("");

    // Redirect if not logged in
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push("/login");
        }
    }, [isLoading, isAuthenticated, router]);

    // Fetch data and poll every 2 seconds
    useEffect(() => {
        if (!token || !subscriptionId) return;

        fetchData(); // Initial fetch

        const interval = setInterval(fetchData, 2000);
        return () => clearInterval(interval);
    }, [token, subscriptionId]);

    const fetchData = async () => {
        try {
            // Fetch subscription details
            const subData = await fetchAuthAPI(`/api/subscriptions/${subscriptionId}`, token!);
            setSubscription(subData.data);

            // Fetch delivery logs
            const logsData = await getDeliveryLogs(token!, subscriptionId);
            setLogs(logsData.data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load data");
        }
        setLoadingData(false);
    };

    if (isLoading || loadingData) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p className="text-muted-foreground">Loading...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
                <p className="text-destructive">{error}</p>
                <Link href="/dashboard" className="text-primary hover:underline">
                    ← Back to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background font-sans">
            <Navbar />

            {/* Content */}
            <div className="pt-24 px-4 max-w-6xl mx-auto pb-12">
                {/* Back Link */}
                <Link
                    href="/dashboard"
                    className="inline-flex items-center text-primary hover:underline mb-6"
                >
                    ← Back to Dashboard
                </Link>
                {/* Subscription Info */}
                {subscription && (
                    <div className="bg-card rounded-lg border border-border p-6 mb-6">
                        <div className="flex items-center gap-3 mb-4">
                            <h1 className="text-2xl font-bold text-foreground capitalize">
                                {subscription.platform}
                            </h1>
                            <span
                                className={`px-3 py-1 text-sm rounded-full ${subscription.isActive
                                    ? "bg-accent/20 text-accent"
                                    : "bg-muted text-muted-foreground"
                                    }`}
                            >
                                {subscription.isActive ? "Active" : "Inactive"}
                            </span>
                        </div>
                        <div className="space-y-2 text-sm">
                            <p>
                                <span className="text-muted-foreground">Callback URL:</span>{" "}
                                <code className="bg-muted px-2 py-1 rounded text-foreground">
                                    {subscription.callbackUrl}
                                </code>
                            </p>
                            <div className="flex gap-6">
                                <p>
                                    <span className="text-muted-foreground">Triggers:</span>{" "}
                                    <span className="text-foreground">{subscription.triggerCount}</span>
                                </p>
                                <p>
                                    <span className="text-muted-foreground">Failures:</span>{" "}
                                    <span className="text-destructive">{subscription.failureCount}</span>
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delivery Logs */}
                <div className="bg-card rounded-lg border border-border">
                    <div className="p-4 border-b border-border">
                        <h2 className="text-xl font-semibold text-foreground">
                            Delivery Logs ({logs.length})
                        </h2>
                    </div>

                    {logs.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">
                            No delivery logs yet. Webhooks will appear here once received.
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {logs.map((log) => (
                                <div key={log._id} className="p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={`px-2 py-1 text-xs rounded-full font-medium ${log.status === "success"
                                                    ? "bg-accent/20 text-accent"
                                                    : log.status === "failed"
                                                        ? "bg-destructive/20 text-destructive"
                                                        : "bg-muted text-muted-foreground"
                                                    }`}
                                            >
                                                {log.status.toUpperCase()}
                                            </span>
                                            {log.statusCode && (
                                                <span className="text-sm text-muted-foreground">
                                                    HTTP {log.statusCode}
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(log.createdAt).toLocaleString()}
                                        </span>
                                    </div>

                                    <div className="text-sm space-y-1">
                                        <p>
                                            <span className="text-muted-foreground">Event:</span>{" "}
                                            <span className="text-foreground">
                                                {log.webhookEvent?.eventType || "Unknown"}
                                            </span>
                                        </p>
                                        {log.errorMessage && (
                                            <p className="text-destructive text-xs">
                                                Error: {log.errorMessage}
                                            </p>
                                        )}
                                        {log.retryCount > 0 && (
                                            <p className="text-xs text-muted-foreground">
                                                Retries: {log.retryCount}
                                            </p>
                                        )}
                                        {log.webhookEvent?.payload && (
                                            <details className="mt-2">
                                                <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                                                    View Payload
                                                </summary>
                                                <pre className="mt-2 bg-muted p-3 rounded-lg text-xs overflow-x-auto max-h-48">
                                                    <code className="text-foreground">
                                                        {JSON.stringify(log.webhookEvent.payload, null, 2)}
                                                    </code>
                                                </pre>
                                            </details>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
