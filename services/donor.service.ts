
import { apiRequest } from "@/lib/api";

export interface Donor {
    _id: string;
    name: string;
    image?: string;
    bloodGroup: string;
    district: string;
    upazila: string;
}

export interface DonorSearchFilters {
    bloodGroup: string;
    district: string;
    upazila?: string;
}

export const donorService = {
    searchDonors: (filters: DonorSearchFilters) => {
        const params = new URLSearchParams({
            bloodGroup: filters.bloodGroup,
            district: filters.district,
        });

        if (filters.upazila) {
            params.set("upazila", filters.upazila);
        }

        return apiRequest<Donor[]>(
            `/donors/search?${params.toString()}`,
            { requiresAuth: false }
        );
    },
};
