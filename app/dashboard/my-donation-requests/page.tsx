
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import LocationFields from "@/components/auth/LocationFields";
import {
    donationRequestService,
    type DonationRequest,
    type UpdateDonationRequest,
} from "@/services/donationRequest.service";

const filters = ["all", "pending", "inprogress", "done", "canceled"] as const;

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const initialEditForm: UpdateDonationRequest = {
    recipientName: "",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    fullAddress: "",
    bloodGroup: "",
    donationDate: "",
    donationTime: "",
    requestMessage: "",
};

export default function MyDonationRequestsPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const [requests, setRequests] = useState<DonationRequest[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [activeFilter, setActiveFilter] =
        useState<(typeof filters)[number]>("all");
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [actionId, setActionId] = useState("");
    const [editingRequest, setEditingRequest] =
        useState<DonationRequest | null>(null);
    const [editForm, setEditForm] =
        useState<UpdateDonationRequest>(initialEditForm);

    const loadRequests = useCallback(async () => {
        try {
            setErrorMessage("");
            setIsLoading(true);
            const data = await donationRequestService.getMyRequests();
            setRequests(data);
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to load your donation requests."
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isPending && !session) {
            router.replace(
                "/login?callbackUrl=%2Fdashboard%2Fmy-donation-requests"
            );
        }
    }, [isPending, session, router]);

    useEffect(() => {
        if (session) {
            loadRequests();
        }
    }, [session, loadRequests]);

    const filteredRequests =
        activeFilter === "all"
            ? requests
            : requests.filter(
                (request) => request.donationStatus === activeFilter
            );

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRequests.length / itemsPerPage)
    );

    const safeCurrentPage = Math.min(currentPage, totalPages);

    const paginatedRequests = filteredRequests.slice(
        (safeCurrentPage - 1) * itemsPerPage,
        safeCurrentPage * itemsPerPage
    );

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this request?")) {
            return;
        }

        try {
            setActionId(id);
            await donationRequestService.deleteRequest(id);
            setRequests((previous) =>
                previous.filter((request) => request._id !== id)
            );
        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to delete the request."
            );
        } finally {
            setActionId("");
        }
    };

    const handleStatusUpdate = async (
        id: string,
        status: "done" | "canceled"
    ) => {
        const message =
            status === "done"
                ? "Mark this donation request as completed?"
                : "Cancel this donation request?";

        if (!window.confirm(message)) return;

        try {
            setActionId(id);
            const updated = await donationRequestService.updateStatus(
                id,
                status
            );

            setRequests((previous) =>
                previous.map((request) =>
                    request._id === id ? updated : request
                )
            );
        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to update request status."
            );
        } finally {
            setActionId("");
        }
    };

    const openEditModal = (request: DonationRequest) => {
        setEditingRequest(request);
        setEditForm({
            recipientName: request.recipientName,
            recipientDistrict: request.recipientDistrict,
            recipientUpazila: request.recipientUpazila,
            hospitalName: request.hospitalName,
            fullAddress: request.fullAddress,
            bloodGroup: request.bloodGroup,
            donationDate: request.donationDate,
            donationTime: request.donationTime,
            requestMessage: request.requestMessage,
        });
    };

    const handleEditChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;
        setEditForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleEditSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        if (!editingRequest) return;

        try {
            setActionId(editingRequest._id);

            const updated = await donationRequestService.updateRequest(
                editingRequest._id,
                editForm
            );

            setRequests((previous) =>
                previous.map((request) =>
                    request._id === editingRequest._id ? updated : request
                )
            );

            setEditingRequest(null);
        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to update the request."
            );
        } finally {
            setActionId("");
        }
    };

    const inputClass =
        "w-full rounded-lg border border-[#D6D0C7] bg-white px-3 py-2.5 text-sm text-[#292524] outline-none focus:border-[#B42332]";

    const labelClass = "mb-1.5 block text-sm font-medium text-[#292524]";

    const statusStyle = (status: string) => {
        switch (status) {
            case "pending":
                return "bg-amber-50 text-amber-700";
            case "inprogress":
                return "bg-blue-50 text-blue-700";
            case "done":
                return "bg-green-50 text-green-700";
            case "canceled":
                return "bg-gray-100 text-gray-600";
            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    if (isPending || !session) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#F8F7F4]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F4C6CB] border-t-[#B42332]" />
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F8F7F4] px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-medium text-[#B42332]">
                            Your activity
                        </p>
                        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#292524] sm:text-4xl">
                            My Donation Requests
                        </h1>
                        <p className="mt-2 text-sm text-[#727880]">
                            Manage and track the donation requests you created.
                        </p>
                    </div>

                    <Link
                        href="/dashboard/create-donation-request"
                        className="inline-flex items-center justify-center rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#961C29]"
                    >
                        + Create Request
                    </Link>
                </div>

                {/* Status filters */}
                <div className="mb-6 flex flex-wrap gap-2">
                    {filters.map((filter) => (
                        <button
                            key={filter}
                            onClick={() => {
                                setActiveFilter(filter);
                                setCurrentPage(1);
                            }}
                            className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${activeFilter === filter
                                ? "bg-[#B42332] text-white"
                                : "border border-[#E7E3DC] bg-white text-[#5B6470] hover:border-[#B42332]"
                                }`}
                        >
                            {filter === "inprogress"
                                ? "In Progress"
                                : filter === "all"
                                    ? "All Requests"
                                    : filter}
                            {filter === "all" && ` (${requests.length})`}
                            {filter !== "all" &&
                                ` (${requests.filter((request) => request.donationStatus === filter).length})`}
                        </button>
                    ))}
                </div>

                {errorMessage && (
                    <div
                        role="alert"
                        className="mb-6 rounded-xl border border-[#F4C6CB] bg-[#FCEDEF] p-4 text-sm text-[#7A1721]"
                    >
                        {errorMessage}
                        <button
                            onClick={loadRequests}
                            className="ml-3 font-semibold underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                <div className="overflow-hidden rounded-2xl border border-[#E7E3DC] bg-white">
                    {isLoading ? (
                        <div className="space-y-4 p-6">
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="h-16 animate-pulse rounded-lg bg-[#F1EFEA]"
                                />
                            ))}
                        </div>
                    ) : filteredRequests.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <h2 className="font-serif text-xl font-semibold text-[#292524]">
                                No donation requests found
                            </h2>
                            <p className="mt-2 text-sm text-[#727880]">
                                {activeFilter === "all"
                                    ? "You haven't created any donation requests yet."
                                    : `You don't have any ${activeFilter === "inprogress" ? "in progress" : activeFilter} requests.`}
                            </p>
                            {activeFilter === "all" && (
                                <Link
                                    href="/dashboard/create-donation-request"
                                    className="mt-5 inline-block rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white"
                                >
                                    Create Your First Request
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[950px] text-left">
                                <thead className="bg-[#F8F7F4] text-xs uppercase tracking-wide text-[#727880]">
                                    <tr>
                                        <th className="px-5 py-4">Recipient</th>
                                        <th className="px-5 py-4">Blood Group</th>
                                        <th className="px-5 py-4">Location</th>
                                        <th className="px-5 py-4">Donation Date</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Donor Information</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E7E3DC]">
                                    {paginatedRequests.map((request) => (
                                        <tr key={request._id}>
                                            <td className="px-5 py-5">
                                                <p className="font-medium text-[#292524]">
                                                    {request.recipientName}
                                                </p>
                                                <p className="mt-1 text-xs text-[#727880]">
                                                    {request.hospitalName}
                                                </p>
                                            </td>

                                            <td className="px-5 py-5">
                                                <span className="rounded-lg bg-[#FCEDEF] px-3 py-1.5 text-sm font-bold text-[#B42332]">
                                                    {request.bloodGroup}
                                                </span>
                                            </td>

                                            <td className="px-5 py-5 text-sm text-[#5B6470]">
                                                {request.recipientUpazila},{" "}
                                                {request.recipientDistrict}
                                            </td>

                                            <td className="px-5 py-5 text-sm text-[#5B6470]">
                                                {request.donationDate}
                                                <p className="mt-1 text-xs text-[#727880]">
                                                    {request.donationTime}
                                                </p>
                                            </td>

                                            <td className="px-5 py-5">
                                                <span
                                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(request.donationStatus)}`}
                                                >
                                                    {request.donationStatus ===
                                                        "inprogress"
                                                        ? "In Progress"
                                                        : request.donationStatus}
                                                </span>
                                            </td>

                                            <td className="px-5 py-5 text-sm text-[#5B6470]">
                                                {request.donationStatus === "inprogress" ? (
                                                    <>
                                                        <p>{request.donorName || "Donor"}</p>
                                                        <p className="mt-1 text-xs">
                                                            {request.donorEmail || "—"}
                                                        </p>
                                                    </>
                                                ) : (
                                                    <span className="text-[#9A9690]">—</span>
                                                )}
                                            </td>

                                            <td className="px-5 py-5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Link
                                                        href={`/donation-requests/${request._id}`}
                                                        className="text-xs font-semibold text-[#B42332] hover:underline"
                                                    >
                                                        View
                                                    </Link>

                                                    {request.donationStatus ===
                                                        "pending" && (
                                                            <>
                                                                <button
                                                                    onClick={() =>
                                                                        openEditModal(
                                                                            request
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        actionId ===
                                                                        request._id
                                                                    }
                                                                    className="text-xs font-semibold text-blue-700 hover:underline disabled:opacity-50"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    onClick={() =>
                                                                        handleDelete(
                                                                            request._id
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        actionId ===
                                                                        request._id
                                                                    }
                                                                    className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </>
                                                        )}

                                                    {request.donationStatus ===
                                                        "inprogress" && (
                                                            <>
                                                                <button
                                                                    onClick={() =>
                                                                        handleStatusUpdate(
                                                                            request._id,
                                                                            "done"
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        actionId ===
                                                                        request._id
                                                                    }
                                                                    className="text-xs font-semibold text-green-700 hover:underline disabled:opacity-50"
                                                                >
                                                                    Done
                                                                </button>
                                                                <button
                                                                    onClick={() =>
                                                                        handleStatusUpdate(
                                                                            request._id,
                                                                            "canceled"
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        actionId ===
                                                                        request._id
                                                                    }
                                                                    className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </>
                                                        )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!isLoading && filteredRequests.length > 0 && (
                        <div className="flex flex-col gap-3 border-t border-[#E7E3DC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-[#727880]">
                                Showing{" "}
                                {(safeCurrentPage - 1) * itemsPerPage + 1}
                                {"–"}
                                {Math.min(
                                    safeCurrentPage * itemsPerPage,
                                    filteredRequests.length
                                )}{" "}
                                of {filteredRequests.length} requests
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() =>
                                        setCurrentPage(safeCurrentPage - 1)
                                    }
                                    disabled={safeCurrentPage === 1}
                                    className="rounded-lg border border-[#E7E3DC] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                <span className="px-2 text-sm text-[#292524]">
                                    Page {safeCurrentPage} of {totalPages}
                                </span>

                                <button
                                    onClick={() =>
                                        setCurrentPage(safeCurrentPage + 1)
                                    }
                                    disabled={safeCurrentPage === totalPages}
                                    className="rounded-lg border border-[#E7E3DC] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit request modal */}
            {editingRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-8 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
                        <div className="sticky top-0 flex items-center justify-between border-b border-[#E7E3DC] bg-white px-6 py-4">
                            <h2 className="font-serif text-xl font-semibold text-[#292524]">
                                Edit Donation Request
                            </h2>
                            <button
                                onClick={() => setEditingRequest(null)}
                                className="text-2xl text-[#727880] hover:text-[#292524]"
                                aria-label="Close"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            onSubmit={handleEditSubmit}
                            className="space-y-5 p-6"
                        >
                            <div>
                                <label className={labelClass}>
                                    Recipient name *
                                </label>
                                <input
                                    name="recipientName"
                                    value={editForm.recipientName ?? ""}
                                    onChange={handleEditChange}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Blood group *
                                </label>
                                <div className="grid grid-cols-4 gap-2">
                                    {bloodGroups.map((group) => (
                                        <button
                                            key={group}
                                            type="button"
                                            onClick={() =>
                                                setEditForm((previous) => ({
                                                    ...previous,
                                                    bloodGroup: group,
                                                }))
                                            }
                                            className={`rounded-lg border py-2 text-sm font-semibold ${editForm.bloodGroup === group
                                                ? "border-[#B42332] bg-[#FCEDEF] text-[#B42332]"
                                                : "border-[#E7E3DC] text-[#292524]"
                                                }`}
                                        >
                                            {group}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <LocationFields
                                district={editForm.recipientDistrict ?? ""}
                                upazila={editForm.recipientUpazila ?? ""}
                                onDistrictChange={(value) =>
                                    setEditForm((previous) => ({
                                        ...previous,
                                        recipientDistrict: value,
                                        recipientUpazila: "",
                                    }))
                                }
                                onUpazilaChange={(value) =>
                                    setEditForm((previous) => ({
                                        ...previous,
                                        recipientUpazila: value,
                                    }))
                                }
                            />

                            <div>
                                <label className={labelClass}>
                                    Hospital name *
                                </label>
                                <input
                                    name="hospitalName"
                                    value={editForm.hospitalName ?? ""}
                                    onChange={handleEditChange}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Full address *
                                </label>
                                <input
                                    name="fullAddress"
                                    value={editForm.fullAddress ?? ""}
                                    onChange={handleEditChange}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Donation date *
                                    </label>
                                    <input
                                        type="date"
                                        name="donationDate"
                                        value={editForm.donationDate ?? ""}
                                        onChange={handleEditChange}
                                        min={new Date().toISOString().split("T")[0]}
                                        className={inputClass}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>
                                        Donation time *
                                    </label>
                                    <input
                                        type="time"
                                        name="donationTime"
                                        value={editForm.donationTime ?? ""}
                                        onChange={handleEditChange}
                                        className={inputClass}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Additional message *
                                </label>
                                <textarea
                                    name="requestMessage"
                                    value={editForm.requestMessage ?? ""}
                                    onChange={handleEditChange}
                                    rows={4}
                                    maxLength={500}
                                    className={inputClass}
                                    required
                                />
                                <p className="mt-1 text-right text-xs text-[#727880]">
                                    {(editForm.requestMessage ?? "").length}/500
                                </p>
                            </div>

                            <div className="flex justify-end gap-3 border-t border-[#E7E3DC] pt-5">
                                <button
                                    type="button"
                                    onClick={() => setEditingRequest(null)}
                                    className="rounded-lg border border-[#D6D0C7] px-5 py-2.5 text-sm font-medium text-[#292524]"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionId === editingRequest._id}
                                    className="rounded-lg bg-[#B42332] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    {actionId === editingRequest._id
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}
