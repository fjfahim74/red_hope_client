
import { apiRequest } from "@/lib/api";

export interface DonationRequest {
    _id: string;
    requesterId: string;
    requesterName: string;
    requesterEmail: string;
    recipientName: string;
    recipientDistrict: string;
    recipientUpazila: string;
    hospitalName: string;
    fullAddress: string;
    bloodGroup: string;
    donationDate: string;
    donationTime: string;
    requestMessage: string;
    donationStatus: "pending" | "inprogress" | "done" | "canceled";
    donorName?: string;
    donorEmail?: string;
    createdAt: string;
    updatedAt: string;
}

export type CreateDonationRequest = Omit<
    DonationRequest,
    | "_id"
    | "requesterId"
    | "requesterName"
    | "requesterEmail"
    | "donationStatus"
    | "donorName"
    | "donorEmail"
    | "createdAt"
    | "updatedAt"
>;

export type UpdateDonationRequest = Partial<CreateDonationRequest>;

const BASE_URL = "/donation-requests";

export const donationRequestService = {
    getPublicRequests: () =>
        apiRequest<DonationRequest[]>(`${BASE_URL}`, {
            requiresAuth: false,
        }),

    getAllRequests: () =>
        apiRequest<DonationRequest[]>(`${BASE_URL}/admin/all`),

    createRequest: (data: CreateDonationRequest) =>
        apiRequest<DonationRequest>(`${BASE_URL}`, {
            method: "POST",
            body: JSON.stringify(data),
        }),

    getMyRequests: () =>
        apiRequest<DonationRequest[]>(`${BASE_URL}/my`),

    getRequestById: (id: string) =>
        apiRequest<DonationRequest>(`${BASE_URL}/${id}`),

    updateRequest: (id: string, data: UpdateDonationRequest) =>
        apiRequest<DonationRequest>(`${BASE_URL}/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        }),

    deleteRequest: (id: string) =>
        apiRequest(`${BASE_URL}/${id}`, {
            method: "DELETE",
        }),

    donate: (id: string) =>
        apiRequest<DonationRequest>(`${BASE_URL}/${id}/donate`, {
            method: "POST",
        }),

    updateStatus: (
        id: string,
        status: "pending" | "inprogress" | "done" | "canceled"
    ) =>
        apiRequest<DonationRequest>(`${BASE_URL}/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
};
