import { fetchAuthAPI } from "./api";

export interface Subscription {
    _id: string;
    platform: string;
    callbackUrl: string;
    events: string[];
    isActive: boolean;
    triggerCount: number;
    failureCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateSubscriptionData {
    platform: string;
    callbackUrl: string;
    events?: string[];
    secretKey?: string;
}

export interface DeliveryLog {
    _id: string;
    subscription: string;
    webhookEvent: {
        _id: string;
        platform: string;
        eventType: string;
        payload?: object;
        receivedAt: string;
    };
    status: "pending" | "success" | "failed";
    statusCode?: number;
    responseBody?: string;
    errorMessage?: string;
    deliveredAt?: string;
    retryCount: number;
    createdAt: string;
}

export interface DeliveryLogsResponse {
    data: DeliveryLog[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}

// Get user's subscriptions
export async function getSubscriptions(token: string): Promise<Subscription[]> {
    const data = await fetchAuthAPI("/api/subscriptions", token);
    return data.data;
}

// Create a new subscription
export async function createSubscription(
    token: string,
    subscriptionData: CreateSubscriptionData
): Promise<Subscription> {
    const data = await fetchAuthAPI("/api/subscriptions", token, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscriptionData),
    });
    return data.data;
}

// Update a subscription
export async function updateSubscription(
    token: string,
    id: string,
    updates: Partial<Pick<Subscription, "callbackUrl" | "events" | "isActive">>
): Promise<Subscription> {
    const data = await fetchAuthAPI(`/api/subscriptions/${id}`, token, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
    });
    return data.data;
}

// Delete a subscription
export async function deleteSubscription(token: string, id: string): Promise<void> {
    await fetchAuthAPI(`/api/subscriptions/${id}`, token, {
        method: "DELETE",
    });
}

// Get delivery logs
export async function getDeliveryLogs(
    token: string,
    subscriptionId?: string,
    page = 1,
    limit = 50
): Promise<DeliveryLogsResponse> {
    const params = new URLSearchParams();
    if (subscriptionId) params.append("subscriptionId", subscriptionId);
    params.append("page", String(page));
    params.append("limit", String(limit));

    const data = await fetchAuthAPI(`/api/subscriptions/logs?${params}`, token);
    return { data: data.data, pagination: data.pagination };
}
