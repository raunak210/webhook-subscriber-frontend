import { fetchAPI } from "./api";

export interface Platform {
    _id: string;
    name: string;
    displayName: string;
    signatureHeader?: string;
    eventHeader?: string;
    docsUrl?: string;
    isActive: boolean;
}

// Get all platforms
export async function getPlatforms(activeOnly = true): Promise<Platform[]> {
    const query = activeOnly ? "?active=true" : "";
    const data = await fetchAPI(`/api/platforms${query}`);
    return data.data;
}

// Get platform by ID
export async function getPlatformById(id: string): Promise<Platform> {
    const data = await fetchAPI(`/api/platforms/${id}`);
    return data.data;
}
