# Webhook Subscription System - Frontend

A modern React/Next.js frontend for managing webhook subscriptions with real-time event monitoring.

## Features

- 🔐 **Authentication** - Secure signup/login with JWT
- 📊 **Dashboard** - Manage all webhook subscriptions
- 📡 **Real-time Updates** - Auto-refresh every 2 seconds
- 📋 **Delivery Logs** - View detailed event history with payloads
- 🧪 **Test Page** - Simulate webhooks to test the flow
- 📖 **Documentation** - Built-in docs page with integration guide

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Vanilla CSS with CSS Variables (Dark theme)
- **State Management**: React Context API

## Prerequisites

- Node.js (v18 or higher)
- Backend server running (see backend README)

## Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the `frontend` directory:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:5000
```

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL |

### 3. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

### 4. Build for Production

```bash
npm run build
npm start
```

## Pages

| Route | Description | Auth Required |
|-------|-------------|---------------|
| `/` | Landing page | No |
| `/login` | User login | No |
| `/signup` | User registration | No |
| `/dashboard` | Subscription management | Yes |
| `/dashboard/[id]` | Subscription details & logs | Yes |
| `/test` | Webhook simulation | Yes |
| `/docs` | Integration documentation | No |

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx              # Root layout with AuthProvider
│   ├── page.tsx                # Landing page
│   ├── login/page.tsx          # Login page
│   ├── signup/page.tsx         # Signup page
│   ├── dashboard/
│   │   ├── page.tsx            # Dashboard (subscription list)
│   │   └── [subscriptionId]/
│   │       └── page.tsx        # Subscription detail & logs
│   ├── test/page.tsx           # Webhook simulation page
│   ├── docs/page.tsx           # Documentation page
│   └── globals.css             # Global styles & CSS variables
├── components/
│   └── Navbar.tsx              # Reusable navigation bar
├── context/
│   └── AuthContext.tsx         # Authentication context & provider
├── services/
│   ├── api.ts                  # Base API utilities
│   ├── platform.service.ts     # Platform API calls
│   └── subscription.service.ts # Subscription API calls
└── package.json
```

## Design Choices & Architecture Decisions

### 1. **Next.js App Router**
Using Next.js 14 with the App Router for:
- File-based routing
- Server and client components
- Built-in optimizations
- Easy API route creation if needed

### 2. **Authentication with Context API**
```typescript
const { user, token, isAuthenticated, login, logout } = useAuth();
```
Global authentication state managed via React Context:
- Token stored in localStorage for persistence
- Automatic token validation on app load
- Protected routes redirect to login

### 3. **Service Layer Pattern**
API calls are abstracted into service files:
```typescript
// services/subscription.service.ts
export async function getSubscriptions(token: string): Promise<Subscription[]>
export async function createSubscription(token: string, data: CreateSubscriptionData)
export async function deleteSubscription(token: string, id: string)
```
Benefits:
- Reusable across components
- Centralized error handling
- Type-safe with TypeScript interfaces

### 4. **Custom ApiError Class**
```typescript
class ApiError extends Error {
    constructor(message: string, public status: number) { ... }
}
```
Provides HTTP status codes in errors for:
- Specific error handling (401 → redirect to login)
- Better user feedback

### 5. **Real-time Polling**
```typescript
useEffect(() => {
    fetchData(); // Initial fetch
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
}, [token]);
```
Polling every 2 seconds for real-time updates:
- Simple and reliable
- Works without WebSocket infrastructure
- Automatically cleaned up on unmount

### 6. **Unified Navbar Component**
Single Navbar component that adapts based on auth state:
- Shows Login/Signup when logged out
- Shows Dashboard/Test/Logout when logged in
- Docs link always visible

### 7. **CSS Variables for Theming**
```css
:root {
    --background: #0a0a0a;
    --foreground: #ededed;
    --primary: #3b82f6;
    --accent: #22c55e;
    --destructive: #ef4444;
    ...
}
```
Benefits:
- Consistent design tokens
- Easy theme customization
- Dark mode by default

### 8. **TypeScript for Type Safety**
All API responses and data structures are typed:
```typescript
interface Subscription {
    _id: string;
    platform: string;
    callbackUrl: string;
    events: string[];
    isActive: boolean;
    triggerCount: number;
    failureCount: number;
}
```
This provides:
- Autocomplete in IDE
- Compile-time error detection
- Self-documenting code

## Component Patterns

### Protected Routes
```typescript
useEffect(() => {
    if (!isLoading && !isAuthenticated) {
        router.push("/login");
    }
}, [isLoading, isAuthenticated, router]);
```

### Loading States
```typescript
if (isLoading || loadingData) {
    return <LoadingSpinner />;
}
```

### Error Handling
```typescript
try {
    await createSubscription(token, data);
} catch (error) {
    setFormError(error instanceof Error ? error.message : "Failed");
}
```

## Environment Configuration

### Development
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Production
```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
# webhook-subscriber-frontend
