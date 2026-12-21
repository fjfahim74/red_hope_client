
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    CheckCircle2,
    Loader2,
    AlertCircle,
    RotateCcw,
    X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { fundingService, FundingRecord } from "@/services/funding.service";

export default function PaymentSuccess({
    sessionId,
}: {
    sessionId: string;
}) {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [funding, setFunding] = useState<FundingRecord | null>(null);
    const [retryAmount, setRetryAmount] = useState("50");

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login?callbackUrl=%2Ffunding");
        }
    }, [isPending, session, router]);

    useEffect(() => {
        const savedAmount = sessionStorage.getItem("redhope_funding_amount");

        if (savedAmount) {
            setRetryAmount(savedAmount);
        }
    }, []);

    useEffect(() => {
        if (!session) return;

        if (!sessionId) {
            setError("Payment session ID is missing. Please try again.");
            setLoading(false);
            return;
        }

        let active = true;

        const verifyPayment = async () => {
            try {
                const result =
                    await fundingService.verifyCheckoutSession(sessionId);

                if (active) {
                    setFunding(result);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "We couldn't verify your payment."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        verifyPayment();

        return () => {
            active = false;
        };
    }, [session, sessionId]);

    const handleDone = () => {
        if (!funding) {
            router.replace("/funding");
            return;
        }

        sessionStorage.removeItem("redhope_funding_amount");
        router.replace(`/funding?highlight=${funding._id}`);
    };

    const handleTryAgain = () => {
        router.replace(
            `/funding?retryAmount=${encodeURIComponent(retryAmount)}`
        );
    };

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    if (isPending || !session || loading) {
        return (
            <div className="flex min-h-[75vh] flex-col items-center justify-center gap-4 bg-[#F8F7F4]">
                <Loader2 className="animate-spin text-[#B42332]" size={36} />
                <p className="text-sm text-[#5B6470]">
                    Verifying your payment...
                </p>
            </div>
        );
    }

    return (
        <section className="relative flex min-h-[75vh] items-center justify-center bg-[#F8F7F4] px-4 py-12">
            {funding && (
                <div
                    role="status"
                    className="fixed right-4 top-5 z-10 flex items-center gap-2 rounded-xl border border-[#B7DFC5] bg-[#EAF7EE] px-4 py-3 text-sm font-medium text-[#1F6B3F] shadow-sm"
                >
                    <CheckCircle2 size={17} />
                    Contribution successfully recorded
                </div>
            )}

            <div
                role="dialog"
                aria-modal="true"
                className="w-full max-w-lg rounded-2xl border border-[#E7E3DC] bg-white p-7 text-center shadow-xl sm:p-9"
            >
                {error ? (
                    <>
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FCEDEF] text-[#B42332]">
                            <AlertCircle size={36} />
                        </div>

                        <h1 className="mt-5 text-2xl font-semibold text-[#292524]">
                            Your payment didn't go through
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-[#727880]">
                            {error}
                        </p>

                        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
                            <button
                                onClick={() => router.replace("/funding")}
                                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#D6D0C7] px-5 py-3 text-sm font-semibold text-[#292524] hover:bg-[#F8F7F4]"
                            >
                                <X size={17} />
                                Close
                            </button>

                            <button
                                onClick={handleTryAgain}
                                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white hover:bg-[#961C29]"
                            >
                                <RotateCcw size={17} />
                                Try Again
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#EAF7EE] text-[#2E8B57]">
                            <CheckCircle2 size={48} />
                        </div>

                        <h1 className="mt-6 text-2xl font-semibold text-[#292524] sm:text-3xl">
                            Thank you for your contribution
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-[#5B6470]">
                            Your payment has been verified successfully.
                            Thank you for supporting the RedHope community.
                        </p>

                        {funding && (
                            <div className="mt-7 rounded-xl bg-[#F8F7F4] p-5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#727880]">
                                    Your contribution
                                </p>

                                <p className="mt-2 text-3xl font-bold tabular-nums text-[#B42332]">
                                    ${funding.amount.toFixed(2)}
                                </p>

                                <p className="mt-2 text-sm text-[#727880]">
                                    {formatDate(funding.createdAt)}
                                </p>
                            </div>
                        )}

                        <button
                            onClick={handleDone}
                            className="mt-8 min-h-12 w-full rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#961C29]"
                        >
                            Done
                        </button>
                    </>
                )}
            </div>
        </section>
    );
}
