
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import RequestCard from "@/components/donation-requests/RequestCard";
import {
    donationRequestService,
    type DonationRequest,
} from "@/services/donationRequest.service";
import { ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function NeededNow() {
    const { data: session, isPending } = authClient.useSession();
    const [requests, setRequests] = useState<DonationRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const shouldReduceMotion = useReducedMotion();

    const loadRequests = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await donationRequestService.getPublicRequests();

            const latestRequests = [...data]
                .sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                )
                .slice(0, 3);

            setRequests(latestRequests);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load donation requests."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    const handleSpotlight = (
        event: React.PointerEvent<HTMLDivElement>
    ) => {
        const rect = event.currentTarget.getBoundingClientRect();

        event.currentTarget.style.setProperty(
            "--spotlight-x",
            `${event.clientX - rect.left}px`
        );

        event.currentTarget.style.setProperty(
            "--spotlight-y",
            `${event.clientY - rect.top}px`
        );
    };

    return (
        <section className="bg-white py-20">
            <div className="section-container">
                <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#B42332] uppercase">
                            Make a difference today
                        </p>

                        <h2 className="section-title">Needed now</h2>

                        <p className="mt-3 text-[#5B6470]">
                            People near you are waiting for a donor.
                        </p>
                    </div>

                    <Link
                        href="/donation-requests"
                        className="inline-flex items-center gap-2 font-bold text-[#B42332] hover:underline"
                    >
                        View all requests
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-52 animate-pulse rounded-2xl border border-[#E7E3DC] bg-[#F8F7F4] p-5"
                            >
                                <div className="h-14 w-14 rounded-xl bg-[#E7E3DC]" />
                                <div className="mt-5 h-4 w-3/4 rounded bg-[#E7E3DC]" />
                                <div className="mt-4 h-3 w-1/2 rounded bg-[#E7E3DC]" />
                                <div className="mt-8 h-9 rounded bg-[#E7E3DC]" />
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-[#F4C6CB] bg-[#FCEDEF] p-8 text-center">
                        <p className="text-sm text-[#7A1721]">{error}</p>

                        <button
                            onClick={loadRequests}
                            className="mt-4 font-semibold text-[#B42332] hover:underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : requests.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {requests.map((request, index) => (
                            <motion.div
                                key={request._id}
                                className="request-spotlight rounded-2xl p-px"
                                initial={
                                    shouldReduceMotion
                                        ? false
                                        : { opacity: 0, y: 20 }
                                }
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                    duration: 0.5,
                                    delay: shouldReduceMotion ? 0 : index * 0.12,
                                }}
                                whileHover={
                                    shouldReduceMotion ? {} : { y: -5 }
                                }
                                onPointerMove={handleSpotlight}
                            >
                                <RequestCard request={request} />
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-[#F4C6CB] bg-[#FCEDEF]/60 px-6 py-14 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl text-[#B42332]">
                            ♥
                        </div>

                        <h3 className="display-font mt-5 text-2xl font-bold text-[#292524]">
                            No urgent requests right now.
                        </h3>

                        <p className="mt-2 text-[#5B6470]">
                            Thank you for being ready. Your willingness to help matters.
                        </p>

                        {!isPending && !session && (
                            <Link href="/register" className="primary-btn mt-6">
                                Become a Donor
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}
