import { apiRequest } from "@/lib/api";

export interface FundingRecord {
    _id: string;
    donorId: string;
    donorName: string;
    donorEmail: string;
    donorImage?: string;
    amount: number;
    currency: string;
    createdAt: string;
}

export const fundingService = {
    getFunds: () =>
        apiRequest<FundingRecord[]>("/funding"),

    createCheckoutSession: (amount: number) =>
        apiRequest<{ redirectUrl: string }>("/funding/checkout-session", {
            method: "POST",
            body: JSON.stringify({ amount }),
        }),

    verifyCheckoutSession: (sessionId: string) =>
        apiRequest<FundingRecord>("/funding/checkout-verify", {
            method: "POST",
            body: JSON.stringify({ sessionId }),
        }),
};