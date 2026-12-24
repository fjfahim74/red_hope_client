"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, RefreshCw, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
    donationRequestService,
    type DonationRequest,
    type UpdateDonationRequest,
} from "@/services/donationRequest.service";

const filters = ["all", "pending", "inprogress", "done", "canceled"] as const;

const emptyForm: UpdateDonationRequest = {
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

export default function AllDonationRequestsPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const isAdmin = session?.user.role === "admin";
    const isVolunteer = session?.user.role === "volunteer";

    const [requests, setRequests] = useState<DonationRequest[]>([]);
    const [filter, setFilter] = useState<(typeof filters)[number]>("all");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState("");
    const [error, setError] = useState("");
    const [editing, setEditing] = useState<DonationRequest | null>(null);
    const [form, setForm] = useState<UpdateDonationRequest>(emptyForm);

    const loadRequests = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const result = await donationRequestService.getAllRequests();
            setRequests(result);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to load donation requests."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isPending && !session) {
            router.replace(
                "/login?callbackUrl=%2Fdashboard%2Fall-blood-donation-request"
            );
        }
    }, [isPending, session, router]);

    useEffect(() => {
        if (isAdmin || isVolunteer) loadRequests();
    }, [isAdmin, isVolunteer, loadRequests]);

    const updateStatus = async (
        request: DonationRequest,
        status: DonationRequest["donationStatus"]
    ) => {
        if (!window.confirm(`Change this request status to ${status}?`)) return;

        try {
            setActionId(request._id);
            const updated = await donationRequestService.updateStatus(
                request._id,
                status
            );

            setRequests((previous) =>
                previous.map((item) =>
                    item._id === request._id ? updated : item
                )
            );
        } catch (error) {
            alert(
                error instanceof Error
                    ? error.message
                    : "Failed to update status."
            );
        } finally {
            setActionId("");
        }
    };

    const deleteRequest = async (request: DonationRequest) => {
        if (!window.confirm("Permanently delete this donation request?")) return;

        try {
            setActionId(request._id);
            await donationRequestService.deleteRequest(request._id);

            setRequests((previous) =>
                previous.filter((item) => item._id !== request._id)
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

    const openEdit = (request: DonationRequest) => {
        setEditing(request);
        setForm({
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

    const saveEdit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!editing) return;

        try {
            setActionId(editing._id);

            const updated = await donationRequestService.updateRequest(
                editing._id,
                form
            );

            setRequests((previous) =>
                previous.map((item) =>
                    item._id === editing._id ? updated : item
                )
            );

            setEditing(null);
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

    const filteredRequests = requests.filter((request) => {
        const matchesStatus =
            filter === "all" || request.donationStatus === filter;

        const term = search.toLowerCase();

        const matchesSearch =
            request.recipientName.toLowerCase().includes(term) ||
            request.requesterName.toLowerCase().includes(term) ||
            request.bloodGroup.toLowerCase().includes(term) ||
            request.hospitalName.toLowerCase().includes(term);

        return matchesStatus && matchesSearch;
    });

    const statusStyle = (status: string) => {
        switch (status) {
            case "pending":
                return "bg-amber-50 text-amber-700";
            case "inprogress":
                return "bg-blue-50 text-blue-700";
            case "done":
                return "bg-green-50 text-green-700";
            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    const inputClass =
        "w-full rounded-lg border border-[#E7E3DC] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B42332]";

    if (isPending || !session) {
        return <div className="p-10 text-center">Loading...</div>;
    }

    if (!isAdmin && !isVolunteer) {
        return (
            <div className="rounded-xl bg-white p-10 text-center">
                <h2 className="font-semibold text-[#292524]">
                    Access restricted
                </h2>
                <p className="mt-2 text-sm text-[#727880]">
                    Volunteer request management will be enabled in Phase 5.3.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-[#B42332]">
                        ADMINISTRATION
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold text-[#292524]">
                        All Donation Requests
                    </h1>
                    <p className="mt-2 text-sm text-[#727880]">
                        Review and manage donation requests across RedHope.
                    </p>
                </div>

                <button
                    onClick={loadRequests}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E7E3DC] bg-white px-4 py-2.5 text-sm"
                >
                    <RefreshCw size={15} /> Refresh
                </button>
            </div>

            <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div className="flex flex-wrap gap-2">
                    {filters.map((item) => (
                        <button
                            key={item}
                            onClick={() => setFilter(item)}
                            className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${filter === item
                                ? "bg-[#B42332] text-white"
                                : "border border-[#E7E3DC] bg-white text-[#5B6470]"
                                }`}
                        >
                            {item === "inprogress" ? "In Progress" : item}
                            {item === "all"
                                ? ` (${requests.length})`
                                : ` (${requests.filter((request) => request.donationStatus === item).length})`}
                        </button>
                    ))}
                </div>

                <div className="relative w-full sm:max-w-xs">
                    <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A9690]"
                    />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search requests..."
                        className="w-full rounded-lg border border-[#E7E3DC] bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#B42332]"
                    />
                </div>
            </div>

            {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {error}
                    <button onClick={loadRequests} className="ml-3 underline">
                        Retry
                    </button>
                </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-[#E7E3DC] bg-white">
                {loading ? (
                    <div className="space-y-4 p-6">
                        {[1, 2, 3, 4].map((item) => (
                            <div key={item} className="h-16 animate-pulse rounded bg-[#F1EFEA]" />
                        ))}
                    </div>
                ) : filteredRequests.length === 0 ? (
                    <div className="p-12 text-center text-sm text-[#727880]">
                        No donation requests found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px] text-left">
                            <thead className="bg-[#F8F7F4] text-xs uppercase text-[#727880]">
                                <tr>
                                    <th className="px-4 py-4">Recipient</th>
                                    <th className="px-4 py-4">Requester</th>
                                    <th className="px-4 py-4">Blood</th>
                                    <th className="px-4 py-4">Location</th>
                                    <th className="px-4 py-4">Date</th>
                                    <th className="px-4 py-4">Status</th>
                                    <th className="w-[350px] whitespace-nowrap px-4 py-4">Manage</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E7E3DC]">
                                {filteredRequests.map((request) => (
                                    <tr key={request._id}>
                                        <td className="px-4 py-4">
                                            <p className="font-medium text-[#292524]">
                                                {request.recipientName}
                                            </p>
                                            <p className="text-xs text-[#727880]">
                                                {request.hospitalName}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4">
                                            <p className="text-sm text-[#292524]">
                                                {request.requesterName}
                                            </p>
                                            <p className="text-xs text-[#727880]">
                                                {request.requesterEmail}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className="rounded-lg bg-[#FCEDEF] px-3 py-1.5 text-sm font-bold text-[#B42332]">
                                                {request.bloodGroup}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 text-sm text-[#5B6470]">
                                            {request.recipientUpazila},{" "}
                                            {request.recipientDistrict}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-sm text-[#5B6470]">
                                            {request.donationDate}
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(request.donationStatus)}`}>
                                                {request.donationStatus === "inprogress"
                                                    ? "In Progress"
                                                    : request.donationStatus}
                                            </span>
                                        </td>


                                        <td className="w-[350px] whitespace-nowrap px-4 py-4">
                                            <div className="flex flex-nowrap items-center gap-2">
                                                <Link
                                                    href={`/donation-requests/${request._id}`}
                                                    className="rounded-lg border border-[#E7E3DC] px-3 py-2 text-xs font-medium text-[#292524]"
                                                >
                                                    View
                                                </Link>

                                                {isAdmin && (
                                                    <>
                                                        <button
                                                            disabled={actionId === request._id}
                                                            onClick={() => openEdit(request)}
                                                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700"
                                                        >
                                                            Edit
                                                        </button>

                                                        <select
                                                            value={request.donationStatus}
                                                            disabled={actionId === request._id}
                                                            onChange={(event) =>
                                                                updateStatus(
                                                                    request,
                                                                    event.target.value as DonationRequest["donationStatus"]
                                                                )
                                                            }
                                                            className="rounded-lg border border-[#E7E3DC] bg-white px-2 py-2 text-xs capitalize"
                                                        >
                                                            <option value="pending">Pending</option>
                                                            <option value="inprogress">In Progress</option>
                                                            <option value="done">Done</option>
                                                            <option value="canceled">Canceled</option>
                                                        </select>

                                                        <button
                                                            disabled={actionId === request._id}
                                                            onClick={() => deleteRequest(request)}
                                                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                                                        >
                                                            Delete
                                                        </button>
                                                    </>
                                                )}

                                                {isVolunteer && request.donationStatus === "inprogress" && (
                                                    <>
                                                        <button
                                                            disabled={actionId === request._id}
                                                            onClick={() => updateStatus(request, "done")}
                                                            className="rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700 disabled:opacity-50"
                                                        >
                                                            Done
                                                        </button>

                                                        <button
                                                            disabled={actionId === request._id}
                                                            onClick={() => updateStatus(request, "canceled")}
                                                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 disabled:opacity-50"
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

            <p className="text-sm text-[#727880]">
                Showing {filteredRequests.length} of {requests.length} requests
            </p>

            {editing && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="font-serif text-2xl font-semibold text-[#292524]">
                                    Edit Donation Request
                                </h2>
                                <p className="mt-1 text-sm text-[#727880]">
                                    Update the recipient and donation details.
                                </p>
                            </div>
                            <button
                                onClick={() => setEditing(null)}
                                className="rounded-lg p-2 hover:bg-gray-100"
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={saveEdit} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                {[
                                    ["recipientName", "Recipient Name"],
                                    ["recipientDistrict", "District"],
                                    ["recipientUpazila", "Upazila"],
                                    ["hospitalName", "Hospital"],
                                    ["fullAddress", "Full Address"],
                                    ["bloodGroup", "Blood Group"],
                                    ["donationDate", "Donation Date"],
                                    ["donationTime", "Donation Time"],
                                ].map(([name, label]) => (
                                    <label key={name} className="space-y-1">
                                        <span className="text-sm font-medium text-[#5B6470]">
                                            {label}
                                        </span>

                                        {name === "bloodGroup" ? (
                                            <select
                                                required
                                                value={String(form.bloodGroup ?? "")}
                                                onChange={(event) =>
                                                    setForm((previous) => ({
                                                        ...previous,
                                                        bloodGroup: event.target.value,
                                                    }))
                                                }
                                                className={inputClass}
                                            >
                                                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                                                    <option key={group}>{group}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <input
                                                required
                                                type={name === "donationDate" ? "date" : "text"}
                                                value={String(form[name as keyof UpdateDonationRequest] ?? "")}
                                                onChange={(event) =>
                                                    setForm((previous) => ({
                                                        ...previous,
                                                        [name]: event.target.value,
                                                    }))
                                                }
                                                className={inputClass}
                                            />
                                        )}
                                    </label>
                                ))}
                            </div>

                            <label className="block space-y-1">
                                <span className="text-sm font-medium text-[#5B6470]">
                                    Request Message
                                </span>
                                <textarea
                                    required
                                    rows={3}
                                    value={form.requestMessage ?? ""}
                                    onChange={(event) =>
                                        setForm((previous) => ({
                                            ...previous,
                                            requestMessage: event.target.value,
                                        }))
                                    }
                                    className={inputClass}
                                />
                            </label>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditing(null)}
                                    className="rounded-lg border border-[#E7E3DC] px-5 py-2.5 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionId === editing._id}
                                    className="rounded-lg bg-[#B42332] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    {actionId === editing._id ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}