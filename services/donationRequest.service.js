"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.donationRequestService = void 0;
const api_1 = require("@/lib/api");
const BASE_URL = "/donation-requests";
exports.donationRequestService = {
    getPublicRequests: () => (0, api_1.apiRequest)(`${BASE_URL}`, {
        requiresAuth: false,
    }),
    getAllRequests: () => (0, api_1.apiRequest)(`${BASE_URL}/admin/all`),
    createRequest: (data) => (0, api_1.apiRequest)(`${BASE_URL}`, {
        method: "POST",
        body: JSON.stringify(data),
    }),
    getMyRequests: () => (0, api_1.apiRequest)(`${BASE_URL}/my`),
    getRequestById: (id) => (0, api_1.apiRequest)(`${BASE_URL}/${id}`),
    updateRequest: (id, data) => (0, api_1.apiRequest)(`${BASE_URL}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
    }),
    deleteRequest: (id) => (0, api_1.apiRequest)(`${BASE_URL}/${id}`, {
        method: "DELETE",
    }),
    donate: (id) => (0, api_1.apiRequest)(`${BASE_URL}/${id}/donate`, {
        method: "POST",
    }),
    updateStatus: (id, status) => (0, api_1.apiRequest)(`${BASE_URL}/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    }),
};
