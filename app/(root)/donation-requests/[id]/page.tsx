
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { donationRequestService } from "@/services/donationRequest.service";
import type { DonationRequest } from "@/services/donationRequest.service";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";

function DonationRequestDetailsContent() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const { data: session, isPending: sessionLoading } =
        authClient.useSession();

    const [request, setRequest] = useState<DonationRequest | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [donating, setDonating] = useState(false);
    const [donationError, setDonationError] = useState("");
    const [donationSuccess, setDonationSuccess] = useState(false);

    const user = session?.user;

    const loadRequest = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await donationRequestService.getRequestById(id);
            setRequest(data);
        } catch {
            setError("We couldn't load this donation request.");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (sessionLoading) return;

        if (!session) {
            router.replace(`/login?callbackURL=${encodeURIComponent(`/donation-requests/${id}`)}`);
            return;
        }

        loadRequest();
    }, [session, sessionLoading, router, id, loadRequest]);

    const handleDonate = async () => {
        try {
            setDonating(true);
            setDonationError("");

            const updatedRequest = await donationRequestService.donate(id);

            setRequest(updatedRequest);;

            setDonationSuccess(true);
        } catch {
            setDonationError("We couldn't confirm. Please try again.");
        } finally {
            setDonating(false);
        }
    };

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    if (sessionLoading || loading) {
        return (
            <main className="min-h-screen bg-[#F8F7F4] px-4 py-12">
                <div className="mx-auto max-w-6xl animate-pulse space-y-6">
                    <div className="h-5 w-40 rounded bg-stone-200" />
                    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                        <div className="h-[440px] rounded-2xl bg-white" />
                        <div className="h-64 rounded-2xl bg-white" />
                    </div>
                </div>
            </main>
        );
    }

    if (error || !request) {
        return (
            <main className="flex min-h-[70vh] items-center justify-center bg-[#F8F7F4] px-4">
                <div className="text-center">
                    <h1 className="font-serif text-3xl text-[#292524]">
                        {error ? "Something went wrong" : "Request not found"}
                    </h1>
                    <p className="mt-3 text-stone-500">
                        {error || "This donation request may no longer exist."}
                    </p>
                    {error && (
                        <button
                            onClick={loadRequest}
                            className="mt-5 rounded-lg bg-[#B42332] px-6 py-3 text-white"
                        >
                            Try again
                        </button>
                    )}
                    <Link
                        href="/donation-requests"
                        className="mt-5 block text-[#B42332] underline"
                    >
                        Back to donation requests
                    </Link>
                </div>
            </main>
        );
    }

    const isRequester = user?.id === request.requesterId;
    const isBlocked = (user as typeof user & { status?: string })?.status === "blocked";
    const isDonor = request.donorEmail === user?.email;

    const statusLabel =
        request.donationStatus === "inprogress"
            ? "In Progress"
            : request.donationStatus.charAt(0).toUpperCase() +
            request.donationStatus.slice(1);

    return (
        <main className="min-h-screen bg-[#F8F7F4] px-4 py-10">
            <div className="mx-auto max-w-6xl">
                <Link
                    href="/donation-requests"
                    className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#B42332]"
                >
                    <ArrowLeft size={16} />
                    Back to requests
                </Link>
                <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
                    <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
                        <div className="flex flex-wrap items-start gap-5">
                            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#FCEDEF] font-serif text-3xl font-bold text-[#B42332]">
                                {request.bloodGroup}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="mb-2 flex flex-wrap items-center gap-3">
                                    <h1 className="font-serif text-3xl font-semibold text-[#292524]">
                                        {request.recipientName}
                                    </h1>
                                    <span className="rounded-full bg-[#FCEDEF] px-3 py-1 text-xs font-semibold text-[#B42332]">
                                        {statusLabel}
                                    </span>
                                </div>
                                <p className="text-sm text-stone-500">
                                    Requested by {request.requesterName}
                                </p>
                                <p className="mt-1 text-sm text-stone-500">
                                    {request.requesterEmail}
                                </p>
                            </div>
                        </div>

                        <div className="my-7 border-t border-stone-200" />

                        <div className="space-y-6">
                            <Detail label="Recipient">
                                {request.recipientName}
                                <span className="block text-stone-500">
                                    {request.recipientDistrict}, {request.recipientUpazila}
                                </span>
                            </Detail>

                            <Detail label="Hospital">{request.hospitalName}</Detail>

                            <Detail label="Full address">{request.fullAddress}</Detail>

                            <Detail label="Blood group">{request.bloodGroup}</Detail>

                            <Detail label="Donation schedule">
                                {formatDate(request.donationDate)} · {request.donationTime}
                            </Detail>

                            <Detail label="Request message">
                                {request.requestMessage}
                            </Detail>

                            <Detail label="Status">{statusLabel}</Detail>
                        </div>
                    </section>

                    <aside className="space-y-5">
                        <div className="rounded-2xl border border-stone-200 bg-white p-6">
                            <h2 className="font-serif text-2xl font-semibold text-[#292524]">
                                Ready to help?
                            </h2>

                            <div className="mt-5 space-y-3 text-sm text-stone-600">
                                <p>▢ {formatDate(request.donationDate)}</p>
                                <p>◷ {request.donationTime}</p>
                            </div>

                            <div className="mt-6">
                                {request.donationStatus === "pending" ? (
                                    <>
                                        <button
                                            onClick={() => setShowModal(true)}
                                            disabled={isRequester || isBlocked}
                                            className="w-full rounded-lg bg-[#B42332] px-5 py-3 font-semibold text-white transition hover:bg-[#941D29] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Donate
                                        </button>

                                        {isRequester && (
                                            <p className="mt-3 text-center text-sm text-stone-500">
                                                This is your request, so you can't donate to it.
                                            </p>
                                        )}

                                        {isBlocked && (
                                            <p className="mt-3 text-center text-sm text-red-600">
                                                Blocked accounts can't donate.
                                            </p>
                                        )}
                                    </>
                                ) : request.donationStatus === "inprogress" ? (
                                    <div className="rounded-lg bg-rose-50 p-4 text-sm text-[#B42332]">
                                        {isDonor
                                            ? "You're donating. Thank you!"
                                            : "A donor has already responded."}
                                    </div>
                                ) : (
                                    <div className="rounded-lg bg-stone-100 p-4 text-center text-sm text-stone-600">
                                        This request is closed.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-stone-200 bg-white p-6">
                            <h3 className="font-serif text-xl font-semibold text-[#292524]">
                                Requester
                            </h3>
                            <p className="mt-3 font-medium text-stone-800">
                                {request.requesterName}
                            </p>
                            <p className="mt-1 break-all text-sm text-stone-500">
                                {request.requesterEmail}
                            </p>
                        </div>
                        {request.donorName && request.donorEmail && (
                            <div className="rounded-2xl border border-[#F4C6CB] bg-[#FCEDEF] p-6">
                                <h3 className="font-serif text-xl font-semibold text-[#B42332]">
                                    Donor Information
                                </h3>

                                <p className="mt-3 font-medium text-stone-800">
                                    {request.donorName}
                                </p>

                                <p className="mt-1 break-all text-sm text-stone-600">
                                    {request.donorEmail}
                                </p>
                            </div>
                        )}
                    </aside>
                </div>
            </div>

            {showModal && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !donating) {
                            setShowModal(false);
                            setDonationError("");
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="donation-modal-title"
                        className="w-full max-w-lg rounded-t-2xl bg-white p-6 sm:rounded-2xl sm:p-8"
                    >
                        {donationSuccess ? (
                            <div className="py-5 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
                                    ✓
                                </div>
                                <h2 className="mt-5 font-serif text-2xl font-semibold text-[#292524]">
                                    Thank you! You're donating.
                                </h2>
                                <p className="mt-2 text-sm text-stone-500">
                                    Request is now In Progress.
                                </p>
                                <button
                                    onClick={() => {
                                        setShowModal(false);
                                        setDonationSuccess(false);
                                    }}
                                    className="mt-6 w-full rounded-lg bg-[#B42332] px-5 py-3 font-semibold text-white"
                                >
                                    Done
                                </button>
                            </div>
                        ) : (
                            <>
                                <h2
                                    id="donation-modal-title"
                                    className="font-serif text-2xl font-semibold text-[#292524]"
                                >
                                    Confirm your donation
                                </h2>

                                <div className="mt-5 rounded-xl bg-[#FCEDEF] p-4 text-sm text-stone-700">
                                    <p className="font-semibold">{request.recipientName}</p>
                                    <p className="mt-1">
                                        {formatDate(request.donationDate)} · {request.donationTime}
                                    </p>
                                    <p className="mt-1">{request.hospitalName}</p>
                                </div>

                                <div className="mt-5 space-y-4">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-stone-700">
                                            Donor name
                                        </label>
                                        <input
                                            readOnly
                                            value={user?.name || ""}
                                            className="w-full rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-stone-600"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-stone-700">
                                            Donor email
                                        </label>
                                        <input
                                            readOnly
                                            value={user?.email || ""}
                                            className="w-full rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-stone-600"
                                        />
                                    </div>
                                </div>

                                <p className="mt-5 rounded-lg bg-stone-50 p-3 text-sm text-stone-600">
                                    By confirming, you agree to donate at the time shown. The
                                    request will move to In Progress.
                                </p>

                                {donationError && (
                                    <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                        {donationError}
                                    </p>
                                )}

                                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                    <button
                                        disabled={donating}
                                        onClick={() => {
                                            setShowModal(false);
                                            setDonationError("");
                                        }}
                                        className="rounded-lg border border-stone-300 px-5 py-3 font-medium text-stone-700 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        disabled={donating}
                                        onClick={handleDonate}
                                        className="rounded-lg bg-[#B42332] px-5 py-3 font-semibold text-white disabled:opacity-60"
                                    >
                                        {donating ? "Confirming…" : "Confirm Donation"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </main>
    );
}

function Detail({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                {label}
            </p>
            <div className="text-sm leading-6 text-stone-800">{children}</div>
        </div>
    );
}
export default function DonationRequestDetailsPage() {
    return (
        <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
            <DonationRequestDetailsContent />
        </Suspense>
    );
}