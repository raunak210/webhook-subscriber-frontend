"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { API_URL } from "@/services/api";

const PLATFORMS = ["github", "razorpay", "stripe", "shopify"];

interface SimulateResult {
    success: boolean;
    message: string;
    sentData?: object;
    response?: {
        success: boolean;
        message: string;
        id?: string;
    };
}

export default function TestPage() {
    const [selectedPlatform, setSelectedPlatform] = useState("github");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<SimulateResult | null>(null);
    const [error, setError] = useState("");

    const handleSimulate = async () => {
        setLoading(true);
        setError("");
        setResult(null);

        try {
            const response = await fetch(`${API_URL}/api/simulate/${selectedPlatform}`, {
                method: "POST",
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Simulation failed");
            } else {
                setResult(data);
            }
        } catch (err) {
            setError("Network error - is the backend running?");
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-background font-sans">
            <Navbar />
            <div className="pt-24 px-4 max-w-4xl mx-auto pb-12">
                <h1 className="text-4xl font-bold text-foreground mb-2">Test Webhooks</h1>
                <p className="text-muted-foreground mb-8">
                    Simulate webhook events to test your subscription flow
                </p>

                {/* Simulation Form */}
                <div className="bg-card rounded-lg border border-border p-6 mb-6">
                    <h2 className="text-xl font-semibold text-foreground mb-4">
                        Trigger Test Webhook
                    </h2>
                    <p className="text-muted-foreground text-sm mb-4">
                        This will send a sample webhook event to our system, which will then
                        forward it to all active subscriptions for the selected platform.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <select
                            value={selectedPlatform}
                            onChange={(e) => setSelectedPlatform(e.target.value)}
                            className="flex-1 px-4 py-3 rounded-lg border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            {PLATFORMS.map((p) => (
                                <option key={p} value={p}>
                                    {p.charAt(0).toUpperCase() + p.slice(1)}
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={handleSimulate}
                            disabled={loading}
                            className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:opacity-90 transition-all disabled:opacity-50"
                        >
                            {loading ? "Sending..." : "Send Test Webhook"}
                        </button>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {/* Result */}
                {result && (
                    <div className="bg-card rounded-lg border border-border overflow-hidden">
                        <div className="p-4 border-b border-border flex items-center gap-3">
                            <span
                                className={`px-2 py-1 text-xs rounded-full font-medium ${result.success
                                        ? "bg-accent/20 text-accent"
                                        : "bg-destructive/20 text-destructive"
                                    }`}
                            >
                                {result.success ? "SUCCESS" : "FAILED"}
                            </span>
                            <span className="text-foreground font-semibold">{result.message}</span>
                        </div>

                        {result.response && (
                            <div className="p-4 border-b border-border">
                                <h3 className="text-sm font-medium text-muted-foreground mb-2">
                                    Webhook Event Created
                                </h3>
                                <p className="text-sm">
                                    <span className="text-muted-foreground">Event ID:</span>{" "}
                                    <code className="bg-muted px-2 py-1 rounded text-foreground">
                                        {result.response.id}
                                    </code>
                                </p>
                            </div>
                        )}

                        {result.sentData && (
                            <div className="p-4">
                                <h3 className="text-sm font-medium text-muted-foreground mb-2">
                                    Payload Sent
                                </h3>
                                <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                                    <code className="text-foreground">
                                        {JSON.stringify(result.sentData, null, 2)}
                                    </code>
                                </pre>
                            </div>
                        )}
                    </div>
                )}

                {/* Info Section */}
                <div className="mt-8 bg-secondary/20 rounded-lg p-6 border border-border">
                    <h3 className="font-semibold text-foreground mb-2">How it works</h3>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                        <li>Click "Send Test Webhook" to simulate an incoming webhook</li>
                        <li>Our system receives and stores the webhook event</li>
                        <li>The event is forwarded to all active subscriptions for that platform</li>
                        <li>Check your subscription's delivery logs to see the result</li>
                    </ol>
                </div>
            </div>
        </div>
    );
}
