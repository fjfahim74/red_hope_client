
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import RequestCard from "@/components/donation-requests/RequestCard";
import {
    donationRequestService,
    type DonationRequest,
} from "@/services/donationRequest.service";
import { authClient } from "@/lib/auth-client";

function RequestSkeleton() {
    return (
        <div className="h-52 animate-pulse rounded-2xl border border-[#E7E3DC] bg-white p-5">
            <div className="flex gap-4">
                <div className="h-14 w-14 rounded-xl bg-[#F1EFEA]" />
                <div className="flex-1 space-y-3">
                    <div className="h-4 w-3/4 rounded bg-[#F1EFEA]" />
                    <div className="h-3 w-1/2 rounded bg-[#F1EFEA]" />
                </div>
            </div>
            <div className="mt-8 h-4 w-full rounded bg-[#F1EFEA]" />
            <div className="mt-6 h-10 w-full rounded bg-[#F1EFEA]" />
        </div>
    );
}

export default function DonationRequestsPage() {
    const [requests, setRequests] = useState<DonationRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    const { data: session, isPending: sessionLoading } =
        authClient.useSession();

    const loadRequests = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await donationRequestService.getPublicRequests();

            const sortedRequests = [...data].sort(
                (a, b) =>
                    new Date(a.donationDate).getTime() -
                    new Date(b.donationDate).getTime()
            );

            setRequests(sortedRequests);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "We couldn't load donation requests."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadRequests();
    }, [loadRequests, retry]);

    return (
        <main className="min-h-screen bg-[#F8F7F4]">
            <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">

                <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#B42332]">
                            Make a difference
                        </p>

                        <h1 className="font-serif text-3xl font-semibold text-[#292524] sm:text-4xl">
                            Blood donation requests
                        </h1>

                        <p className="mt-3 max-w-2xl text-base text-[#5B6470]">
                            People are waiting for your help. Explore current blood donation
                            requests and find someone who needs you.
                        </p>
                    </div>

                    {!sessionLoading && (!session || session.user.role === "donor") && (
                        <Link
                            href={
                                session
                                    ? "/dashboard/create-donation-request"
                                    : "/register"
                            }
                            className="inline-flex shrink-0 items-center justify-center rounded-[10px] bg-[#B42332] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#961C29]"
                        >
                            {session ? "Create Donation Request" : "Join as a Donor"}
                        </Link>
                    )}
                </div>


                {loading ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <RequestSkeleton key={index} />
                        ))}
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-[#F4C6CB] bg-white p-8 text-center">
                        <h2 className="text-lg font-semibold text-[#292524]">
                            We couldn't load requests
                        </h2>
                        <p className="mt-2 text-sm text-[#5B6470]">{error}</p>

                        <button
                            onClick={() => setRetry((previous) => previous + 1)}
                            className="mt-5 rounded-[10px] bg-[#B42332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#961C29]"
                        >
                            Try again
                        </button>
                    </div>
                ) : requests.length === 0 ? (
                    <div className="rounded-2xl border border-[#E7E3DC] bg-white px-6 py-16 text-center">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FCEDEF] text-3xl text-[#B42332]">
                            ♡
                        </div>

                        <h2 className="font-serif text-2xl font-semibold text-[#292524]">
                            No pending requests right now
                        </h2>

                        <p className="mt-3 text-sm text-[#5B6470]">
                            When someone posts a request, it will appear here.
                        </p>

                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            {!sessionLoading && (
                                <Link
                                    href={session ? "/dashboard" : "/register"}
                                    className="rounded-[10px] bg-[#B42332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#961C29]"
                                >
                                    {session ? "Go to Dashboard" : "Join as a Donor"}
                                </Link>
                            )}

                            <Link
                                href="/search"
                                className="rounded-[10px] border border-[#D6D0C7] px-6 py-3 text-sm font-semibold text-[#292524] hover:bg-[#F1EFEA]"
                            >
                                Search Donors
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {requests.map((request) => (
                            <RequestCard key={request._id} request={request} />
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
