const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Custom error with status code
export class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

// Helper for API calls
async function fetchAPI(endpoint: string, options?: RequestInit) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        const data = await response.json();

        if (!response.ok) {
            throw new ApiError(data.message || "API error", response.status);
        }

        return data;
    } catch (error) {
        // Handle network errors
        if (error instanceof ApiError) throw error;
        throw new ApiError("Network error - server may be down", 0);
    }
}

// Helper for authenticated API calls
async function fetchAuthAPI(endpoint: string, token: string, options?: RequestInit) {
    return fetchAPI(endpoint, {
        ...options,
        headers: {
            ...options?.headers,
            Authorization: `Bearer ${token}`,
        },
    });
}

export { API_URL, fetchAPI, fetchAuthAPI };
