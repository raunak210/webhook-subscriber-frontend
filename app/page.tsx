"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect if logged in
  if (!isLoading && isAuthenticated) {
    router.push("/dashboard");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      <div className="flex flex-col items-center justify-center min-h-screen px-4 pt-16">
        {/* Hero Section */}
        <div className="text-center max-w-3xl">
          {/* Heading */}
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            Webhook
            <span className="text-primary"> Subscription</span>
          </h1>

          {/* Subheading */}
          <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
            Subscribe to webhooks from external platforms like GitHub, Stripe, Razorpay, and Shopify.
            Receive real-time updates directly to your callback URL.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-lg 
                     hover:opacity-90 transition-all duration-300 shadow-md hover:shadow-lg"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="px-8 py-4 bg-secondary text-secondary-foreground font-semibold rounded-lg 
                     border border-border hover:bg-muted transition-all duration-300"
            >
              Login
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
          <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
            <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <h3 className="text-foreground font-semibold mb-2">Easy Setup</h3>
            <p className="text-muted-foreground text-sm">Subscribe to webhooks in seconds with just a callback URL</p>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
            <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-foreground font-semibold mb-2">Secure</h3>
            <p className="text-muted-foreground text-sm">HMAC-SHA256 signed webhooks for verification</p>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
            <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-foreground font-semibold mb-2">Real-time</h3>
            <p className="text-muted-foreground text-sm">Instant delivery of events to your application</p>
          </div>
        </div>
      </div>
    </div>
  );
}
