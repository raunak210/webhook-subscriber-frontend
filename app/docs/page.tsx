import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function DocsPage() {
    return (
        <div className="min-h-screen bg-background font-sans">
            <Navbar />
            <div className="pt-24 px-4 max-w-4xl mx-auto pb-12">
                <h1 className="text-4xl font-bold text-foreground mb-2">Documentation</h1>
                <p className="text-muted-foreground mb-8">
                    Learn how to integrate with our webhook subscription system
                </p>

                {/* Quick Start */}
                <section className="mb-12">
                    <h2 className="text-2xl font-semibold text-foreground mb-4">Quick Start</h2>
                    <div className="bg-card rounded-lg border border-border p-6 space-y-4">
                        <div className="flex gap-3">
                            <span className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">1</span>
                            <div>
                                <h3 className="font-semibold text-foreground">Create an account</h3>
                                <p className="text-muted-foreground text-sm">Sign up and login to access the dashboard</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <span className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">2</span>
                            <div>
                                <h3 className="font-semibold text-foreground">Create a subscription</h3>
                                <p className="text-muted-foreground text-sm">Select a platform, enter your callback URL, and set a secret key</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <span className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">3</span>
                            <div>
                                <h3 className="font-semibold text-foreground">Receive webhooks</h3>
                                <p className="text-muted-foreground text-sm">We automatically forward webhooks from the platform to your callback URL</p>
                            </div>
                        </div>
                    </div>
                    <div className="mt-4 bg-accent/10 border border-accent/20 rounded-lg p-4">
                        <p className="text-sm text-foreground">
                            <strong>Note:</strong> You don't need to configure anything on external platforms.
                            We handle all the webhook reception - you just provide your callback URL and we forward
                            the webhooks to you with a signed signature for security.
                        </p>
                    </div>
                </section>

                {/* Webhook Response Format */}
                <section className="mb-12">
                    <h2 className="text-2xl font-semibold text-foreground mb-4">Webhook Payload Format</h2>
                    <p className="text-muted-foreground mb-4">
                        When we forward a webhook to your callback URL, you'll receive:
                    </p>
                    <div className="bg-card rounded-lg border border-border overflow-hidden">
                        <div className="bg-muted px-4 py-2 border-b border-border">
                            <span className="text-sm font-medium text-foreground">Headers</span>
                        </div>
                        <pre className="p-4 text-sm overflow-x-auto">
                            <code className="text-foreground">{`Content-Type: application/json
X-Webhook-Signature: <HMAC-SHA256 signature>
X-Webhook-Platform: github
X-Webhook-Event: push`}</code>
                        </pre>
                    </div>
                    <div className="bg-card rounded-lg border border-border overflow-hidden mt-4">
                        <div className="bg-muted px-4 py-2 border-b border-border">
                            <span className="text-sm font-medium text-foreground">Body (JSON)</span>
                        </div>
                        <pre className="p-4 text-sm overflow-x-auto">
                            <code className="text-foreground">{`{
  "event": "push",
  "platform": "github",
  "data": {
    // Original webhook payload from the platform
  },
  "timestamp": "2024-01-21T10:30:00.000Z",
  "webhookEventId": "507f1f77bcf86cd799439011"
}`}</code>
                        </pre>
                    </div>
                </section>

                {/* Secret Key & Security */}
                <section className="mb-12">
                    <h2 className="text-2xl font-semibold text-foreground mb-4">Secret Key & Security</h2>
                    <div className="bg-card rounded-lg border border-border p-6 mb-4">
                        <h3 className="font-semibold text-foreground mb-2">Why is the secret key important?</h3>
                        <p className="text-muted-foreground text-sm mb-4">
                            The secret key is used to sign webhooks we send to your callback URL.
                            This allows you to verify that the webhook came from us and wasn't tampered with.
                        </p>
                        <div className="bg-destructive/10 text-destructive p-3 rounded-lg text-sm">
                            <strong>⚠️ Important:</strong> Always verify the signature in your callback endpoint to prevent unauthorized requests.
                        </div>
                    </div>

                    <h3 className="font-semibold text-foreground mb-3">How to verify the signature</h3>
                    <div className="bg-card rounded-lg border border-border overflow-hidden">
                        <div className="bg-muted px-4 py-2 border-b border-border">
                            <span className="text-sm font-medium text-foreground">Node.js Example</span>
                        </div>
                        <pre className="p-4 text-sm overflow-x-auto">
                            <code className="text-foreground">{`const crypto = require('crypto');

app.post('/webhook', (req, res) => {
  const signature = req.headers['x-webhook-signature'];
  const payload = JSON.stringify(req.body);
  
  // Your secret key from the subscription
  const secretKey = 'your-secret-key';
  
  // Calculate expected signature
  const expectedSignature = crypto
    .createHmac('sha256', secretKey)
    .update(payload)
    .digest('hex');
  
  if (signature !== expectedSignature) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  // Signature valid - process the webhook
  console.log('Webhook verified:', req.body);
  res.status(200).json({ received: true });
});`}</code>
                        </pre>
                    </div>
                </section>

                {/* Supported Platforms */}
                <section className="mb-12">
                    <h2 className="text-2xl font-semibold text-foreground mb-4">Supported Platforms</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-card rounded-lg border border-border p-4">
                            <h3 className="font-semibold text-foreground mb-1">GitHub</h3>
                            <p className="text-muted-foreground text-sm">Push, pull requests, issues, releases, and more</p>
                        </div>
                        <div className="bg-card rounded-lg border border-border p-4">
                            <h3 className="font-semibold text-foreground mb-1">Stripe</h3>
                            <p className="text-muted-foreground text-sm">Payment intents, charges, subscriptions, invoices</p>
                        </div>
                        <div className="bg-card rounded-lg border border-border p-4">
                            <h3 className="font-semibold text-foreground mb-1">Razorpay</h3>
                            <p className="text-muted-foreground text-sm">Payment captured, refunds, settlements</p>
                        </div>
                        <div className="bg-card rounded-lg border border-border p-4">
                            <h3 className="font-semibold text-foreground mb-1">Shopify</h3>
                            <p className="text-muted-foreground text-sm">Orders, products, customers, inventory</p>
                        </div>
                    </div>
                </section>

                {/* Need Help */}
                <section className="bg-secondary/20 rounded-lg p-6 border border-border">
                    <h2 className="text-xl font-semibold text-foreground mb-2">Need Help?</h2>
                    <p className="text-muted-foreground mb-4">
                        Check your delivery logs in the dashboard to debug webhook issues.
                    </p>
                    <Link
                        href="/dashboard"
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg inline-block hover:opacity-90 transition-all"
                    >
                        Go to Dashboard
                    </Link>
                </section>
            </div>
        </div>
    );
}
