import { apiRequest } from "@/lib/api";

export interface AdminOverview {
    totalUsers: number;
    totalDonationRequests: number;
    totalFunding: number | null;
    requestsByStatus: {
        status: string;
        count: number;
    }[];
    requestsByBloodGroup: {
        bloodGroup: string;
        count: number;
    }[];
}

export interface AdminUser {
    _id: string;
    name: string;
    email: string;
    image?: string;
    role: "donor" | "volunteer" | "admin";
    status: "active" | "blocked";
    createdAt: string;
}

export const adminService = {
    getOverview: () =>
        apiRequest<AdminOverview>("/admin/overview"),

    getUsers: (status = "all") =>
        apiRequest<AdminUser[]>(`/admin/users?status=${status}`),

    updateUser: (
        id: string,
        data: { role?: string; status?: string }
    ) =>
        apiRequest<AdminUser>(`/admin/users/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        }),
};