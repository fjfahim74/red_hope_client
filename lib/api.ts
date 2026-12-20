import { getAuthJwtToken } from "@/lib/auth-client";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000/api/v1";

type ApiOptions = RequestInit & {
    requiresAuth?: boolean;
};

export async function apiRequest<T>(
    endpoint: string,
    options: ApiOptions = {}
): Promise<T> {
    const { requiresAuth = true, headers, ...fetchOptions } = options;

    const requestHeaders = new Headers(headers);

    if (fetchOptions.body) {
        requestHeaders.set("Content-Type", "application/json");
    }

    if (requiresAuth) {
        const token = await getAuthJwtToken();

        if (!token) {
            throw new Error("Your session expired. Please log in again.");
        }

        requestHeaders.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...fetchOptions,
        headers: requestHeaders,
        cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || "Something went wrong. Please try again."
        );
    }

    return result.data as T;
}