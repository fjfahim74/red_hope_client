
"use client";

import { useCallback, useEffect, useState } from "react";
import AdminOverview from "@/components/dashboard/AdminOverview";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
    donationRequestService,
    type DonationRequest,
} from "@/services/donationRequest.service";

export default function DashboardPage() {
    const { data: session, isPending } = authClient.useSession();
    const user = session?.user;

    const [requests, setRequests] = useState<DonationRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [actionId, setActionId] = useState("");

    const loadRequests = useCallback(async () => {
        try {
            setErrorMessage("");
            setIsLoading(true);

            const data = await donationRequestService.getMyRequests();

            const sorted = [...data].sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            );

            setRequests(sorted.slice(0, 3));
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to load donation requests."
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (session && user?.role === "donor") {
            loadRequests();
        } else {
            setIsLoading(false);
        }
    }, [session, user?.role, loadRequests]);

    const handleStatusUpdate = async (
        id: string,
        status: "done" | "canceled"
    ) => {
        const message =
            status === "done"
                ? "Mark this donation as completed?"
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
                    : "Failed to update request."
            );
        } finally {
            setActionId("");
        }
    };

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
                    : "Failed to delete request."
            );
        } finally {
            setActionId("");
        }
    };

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
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F4C6CB] border-t-[#B42332]" />
            </div>
        );
    }

    if (user?.role === "admin" || user?.role === "volunteer") {
        return (
            <AdminOverview
                userName={user.name ?? "User"}
                role={user.role}
            />
        );
    }

    return (
        <div className="min-h-screen px-4 py-8 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl space-y-8">

                {/* Welcome section */}
                <section className="relative overflow-hidden rounded-2xl bg-[#292524] px-6 py-9 text-white sm:px-10 sm:py-12">
                    <div className="relative z-10 max-w-2xl">
                        <p className="text-sm font-medium text-[#F4C6CB]">
                            REDHOPE DASHBOARD
                        </p>

                        <h1 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
                            Welcome back, {user?.name?.split(" ")[0]}!
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-white/70 sm:text-base">
                            Every donation brings hope to someone in need.
                            Thank you for being part of the RedHope community.
                        </p>

                        {user?.role === "donor" && (
                            <Link
                                href="/dashboard/create-donation-request"
                                className="mt-6 inline-flex rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#961C29]"
                            >
                                + Create Donation Request
                            </Link>
                        )}
                    </div>

                    <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
                    <div className="pointer-events-none absolute -bottom-28 right-28 h-64 w-64 rounded-full border-[35px] border-[#B42332]/20" />
                </section>

                {/* Donor recent requests */}
                {user?.role === "donor" &&
                    (isLoading || errorMessage || requests.length > 0) && (
                        <section>
                            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                                <div>
                                    <p className="text-sm font-medium text-[#B42332]">
                                        Your activity
                                    </p>
                                    <h2 className="mt-1 font-serif text-2xl font-semibold text-[#292524] sm:text-3xl">
                                        Recent Donation Requests
                                    </h2>
                                    <p className="mt-2 text-sm text-[#727880]">
                                        Your three most recent donation requests.
                                    </p>
                                </div>

                                <Link
                                    href="/dashboard/my-donation-requests"
                                    className="text-sm font-semibold text-[#B42332] hover:underline"
                                >
                                    View My All Requests →
                                </Link>
                            </div>

                            {errorMessage && (
                                <div className="rounded-xl border border-[#F4C6CB] bg-[#FCEDEF] p-4 text-sm text-[#7A1721]">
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
                                        {[1, 2, 3].map((item) => (
                                            <div
                                                key={item}
                                                className="h-16 animate-pulse rounded-lg bg-[#F1EFEA]"
                                            />
                                        ))}
                                    </div>
                                ) : requests.length === 0 ? (
                                    <div className="px-6 py-12 text-center">
                                        <div className="text-4xl text-[#B42332]">
                                            ♡
                                        </div>
                                        <h3 className="mt-3 font-serif text-xl font-semibold text-[#292524]">
                                            No donation requests yet
                                        </h3>
                                        <p className="mt-2 text-sm text-[#727880]">
                                            Your recent requests will appear here.
                                        </p>
                                        <Link
                                            href="/dashboard/create-donation-request"
                                            className="mt-5 inline-flex rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white hover:bg-[#961C29]"
                                        >
                                            Create Your First Request
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[1100px] text-left">
                                            <thead className="bg-[#F8F7F4] text-xs uppercase tracking-wide text-[#727880]">
                                                <tr>
                                                    <th className="px-5 py-4">Recipient</th>
                                                    <th className="px-5 py-4">Location</th>
                                                    <th className="px-5 py-4">Date & Time</th>
                                                    <th className="px-5 py-4">Blood Group</th>
                                                    <th className="px-5 py-4">Status</th>
                                                    <th className="px-5 py-4">Donor Information</th>
                                                    <th className="px-5 py-4">Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-[#E7E3DC]">
                                                {requests.map((request) => (
                                                    <tr key={request._id}>
                                                        <td className="px-5 py-5">
                                                            <p className="font-medium text-[#292524]">
                                                                {request.recipientName}
                                                            </p>
                                                            <p className="mt-1 text-xs text-[#727880]">
                                                                {request.hospitalName}
                                                            </p>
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
                                                            <span className="rounded-lg bg-[#FCEDEF] px-3 py-1.5 text-sm font-bold text-[#B42332]">
                                                                {request.bloodGroup}
                                                            </span>
                                                        </td>

                                                        <td className="px-5 py-5">
                                                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(request.donationStatus)}`}>
                                                                {request.donationStatus === "inprogress"
                                                                    ? "In Progress"
                                                                    : request.donationStatus}
                                                            </span>
                                                        </td>

                                                        <td className="px-5 py-5 text-sm text-[#5B6470]">
                                                            {request.donationStatus === "inprogress" ? (
                                                                <>
                                                                    <p>{request.donorName || "Donor"}</p>
                                                                    <p className="mt-1 text-xs">{request.donorEmail || "—"}</p>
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

                                                                {request.donationStatus === "pending" && (
                                                                    <>
                                                                        <Link
                                                                            href="/dashboard/my-donation-requests"
                                                                            className="text-xs font-semibold text-blue-700 hover:underline"
                                                                        >
                                                                            Edit
                                                                        </Link>
                                                                        <button
                                                                            onClick={() => handleDelete(request._id)}
                                                                            disabled={actionId === request._id}
                                                                            className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
                                                                        >
                                                                            Delete
                                                                        </button>
                                                                    </>
                                                                )}

                                                                {request.donationStatus === "inprogress" && (
                                                                    <>
                                                                        <button
                                                                            onClick={() => handleStatusUpdate(request._id, "done")}
                                                                            disabled={actionId === request._id}
                                                                            className="text-xs font-semibold text-green-700 hover:underline disabled:opacity-50"
                                                                        >
                                                                            Done
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleStatusUpdate(request._id, "canceled")}
                                                                            disabled={actionId === request._id}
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
                            </div>
                        </section>
                    )}

                {user?.role !== "donor" && (
                    <section className="rounded-2xl border border-[#E7E3DC] bg-white p-8">
                        <h2 className="font-serif text-2xl font-semibold text-[#292524]">
                            Your workspace
                        </h2>
                        <p className="mt-2 text-sm text-[#727880]">
                            Use the sidebar to access your {user?.role} dashboard features.
                        </p>
                    </section>
                )}
            </div>
        </div>
    );
}
