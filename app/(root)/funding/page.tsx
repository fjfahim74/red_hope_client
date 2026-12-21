
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { fundingService, FundingRecord } from "@/services/funding.service";
import {
    Wallet,
    Heart,
    Loader2,
    X,
    ArrowRight,
    RefreshCw,
} from "lucide-react";

export default function FundingPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const [funds, setFunds] = useState<FundingRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [amount, setAmount] = useState("50");
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [fieldError, setFieldError] = useState("");
    const [paymentError, setPaymentError] = useState("");
    const [highlightId, setHighlightId] = useState("");
    const [highlightFading, setHighlightFading] = useState(false);

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login?callbackUrl=%2Ffunding");
        }
    }, [isPending, session, router]);

    useEffect(() => {
        if (!session) return;

        const params = new URLSearchParams(window.location.search);

        const retryAmount = params.get("retryAmount");
        const highlightedId = params.get("highlight");

        if (retryAmount) {
            const parsedAmount = Number(retryAmount);

            if (
                Number.isFinite(parsedAmount) &&
                parsedAmount >= 50 &&
                parsedAmount <= 100000
            ) {
                setAmount(retryAmount);
                setModalOpen(true);
            }
        }

        if (highlightedId) {
            setHighlightId(highlightedId);
        }

        if (retryAmount || highlightedId) {
            params.delete("retryAmount");
            params.delete("highlight");

            const remainingQuery = params.toString();

            window.history.replaceState(
                null,
                "",
                `${window.location.pathname}${remainingQuery ? `?${remainingQuery}` : ""}`
            );
        }

        loadFunds();
    }, [session]);

    useEffect(() => {
        if (!highlightId) return;

        const fadeTimer = window.setTimeout(() => {
            setHighlightFading(true);
        }, 2500);

        const clearTimer = window.setTimeout(() => {
            setHighlightId("");
            setHighlightFading(false);
        }, 4500);

        return () => {
            window.clearTimeout(fadeTimer);
            window.clearTimeout(clearTimer);
        };
    }, [highlightId]);

    const loadFunds = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await fundingService.getFunds();
            setFunds(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load funding records."
            );
        } finally {
            setLoading(false);
        }
    };

    const openFundingModal = () => {
        setError("");
        setFieldError("");
        setPaymentError("");
        setModalOpen(true);
    };

    const closeFundingModal = () => {
        if (paymentLoading) return;

        setModalOpen(false);
        setFieldError("");
        setPaymentError("");
    };

    const handlePayment = async () => {
        const parsedAmount = Number(amount);

        if (!amount.trim() || !Number.isFinite(parsedAmount)) {
            setFieldError("Please enter a valid contribution amount.");
            return;
        }

        if (parsedAmount < 50) {
            setFieldError("The minimum contribution amount is $50.");
            return;
        }

        if (parsedAmount > 100000) {
            setFieldError("The maximum contribution amount is $100,000.");
            return;
        }

        try {
            setFieldError("");
            setPaymentError("");
            setPaymentLoading(true);

            // Preserve the amount if the user returns from Stripe.
            sessionStorage.setItem(
                "redhope_funding_amount",
                parsedAmount.toString()
            );

            const result =
                await fundingService.createCheckoutSession(parsedAmount);

            window.location.href = result.redirectUrl;
        } catch {
            setPaymentError(
                "We couldn't start the payment. Please try again."
            );
            setPaymentLoading(false);
        }
    };

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    if (isPending || !session) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <Loader2 className="animate-spin text-[#B42332]" size={32} />
            </div>
        );
    }

    return (
        <section className="min-h-screen bg-[#F8F7F4] px-4 py-10 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-6xl">
                {/* Page header */}
                <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#FCEDEF] px-3 py-1.5 text-xs font-semibold text-[#B42332]">
                            <Heart size={14} />
                            Make an impact
                        </span>

                        <h1 className="text-3xl font-semibold text-[#292524] sm:text-4xl">
                            Funding
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-[#5B6470]">
                            Every contribution helps support our mission and
                            strengthen the blood donation community.
                        </p>
                    </div>

                    <button
                        onClick={openFundingModal}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#B42332] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#961C29] sm:w-auto"
                    >
                        <Wallet size={18} />
                        Give Fund
                    </button>
                </div>

                {/* Funding list */}
                <div className="overflow-hidden rounded-2xl border border-[#E7E3DC] bg-white">
                    <div className="border-b border-[#E7E3DC] px-5 py-5 sm:px-7">
                        <h2 className="text-lg font-semibold text-[#292524]">
                            Recent Contributions
                        </h2>
                        <p className="mt-1 text-sm text-[#727880]">
                            Thank you to everyone supporting RedHope.
                        </p>
                    </div>

                    {loading ? (
                        <div className="space-y-4 p-6">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="h-14 animate-pulse rounded-lg bg-[#F1EFEA]"
                                />
                            ))}
                        </div>
                    ) : error ? (
                        <div
                            role="alert"
                            className="px-5 py-14 text-center"
                        >
                            <p className="text-sm text-[#7A1721]">{error}</p>
                            <button
                                onClick={loadFunds}
                                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#D6D0C7] px-4 py-2.5 text-sm font-semibold text-[#292524] hover:bg-[#F8F7F4]"
                            >
                                <RefreshCw size={15} />
                                Retry
                            </button>
                        </div>
                    ) : funds.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCEDEF] text-[#B42332]">
                                <Heart size={26} />
                            </div>

                            <h3 className="text-lg font-semibold text-[#292524]">
                                No contributions yet.
                            </h3>

                            <p className="mt-2 text-sm text-[#727880]">
                                Be the first to give.
                            </p>

                            <button
                                onClick={openFundingModal}
                                className="mt-5 rounded-lg bg-[#B42332] px-5 py-3 text-sm font-semibold text-white hover:bg-[#961C29]"
                            >
                                Give Fund
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="hidden overflow-x-auto sm:block">
                                <table className="w-full text-left">
                                    <thead className="bg-[#F1EFEA] text-xs uppercase tracking-wider text-[#5B6470]">
                                        <tr>
                                            <th className="px-7 py-4 font-semibold">
                                                Contributor
                                            </th>
                                            <th className="px-7 py-4 text-right font-semibold">
                                                Amount
                                            </th>
                                            <th className="px-7 py-4 text-right font-semibold">
                                                Date
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {funds.map((fund) => (
                                            <tr
                                                key={fund._id}
                                                className={`border-t border-[#E7E3DC] ${highlightId === fund._id
                                                    ? highlightFading
                                                        ? "bg-white transition-colors duration-[2000ms]"
                                                        : "bg-[#FCEDEF]"
                                                    : "transition-colors hover:bg-[#FAF9F7]"
                                                    }`}
                                            >
                                                <td className="px-7 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {fund.donorImage ? (
                                                            <img
                                                                src={fund.donorImage}
                                                                alt={fund.donorName}
                                                                className="h-8 w-8 rounded-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCEDEF] text-sm font-semibold text-[#B42332]">
                                                                {fund.donorName.charAt(0).toUpperCase()}
                                                            </div>
                                                        )}

                                                        <p className="text-sm font-semibold text-[#292524]">
                                                            {fund.donorName}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="px-7 py-4 text-right text-sm font-semibold tabular-nums text-[#1F6B3F]">
                                                    ${fund.amount.toFixed(2)}
                                                </td>

                                                <td className="px-7 py-4 text-right text-sm text-[#5B6470]">
                                                    {formatDate(fund.createdAt)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile contribution cards */}
                            <div className="divide-y divide-[#E7E3DC] p-2 sm:hidden">
                                {funds.map((fund) => (
                                    <div
                                        key={fund._id}
                                        className={`flex items-center justify-between gap-3 rounded-xl p-3 ${highlightId === fund._id
                                            ? highlightFading
                                                ? "bg-white transition-colors duration-[2000ms]"
                                                : "bg-[#FCEDEF]"
                                            : ""
                                            }`}
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            {fund.donorImage ? (
                                                <img
                                                    src={fund.donorImage}
                                                    alt={fund.donorName}
                                                    className="h-8 w-8 shrink-0 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FCEDEF] text-sm font-semibold text-[#B42332]">
                                                    {fund.donorName.charAt(0).toUpperCase()}
                                                </div>
                                            )}

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-[#292524]">
                                                    {fund.donorName}
                                                </p>
                                                <p className="mt-1 text-xs text-[#727880]">
                                                    {formatDate(fund.createdAt)}
                                                </p>
                                            </div>
                                        </div>

                                        <p className="shrink-0 text-sm font-bold tabular-nums text-[#1F6B3F]">
                                            ${fund.amount.toFixed(2)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Give Fund modal */}
                {modalOpen && (
                    <div
                        className="fixed inset-0 z-[100] flex items-end justify-center bg-[#292524]/60 sm:items-center sm:p-4"
                        onClick={(event) => {
                            if (event.target === event.currentTarget) {
                                closeFundingModal();
                            }
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="funding-modal-title"
                            className="max-h-[92vh] w-full max-w-[480px] overflow-y-auto rounded-t-3xl border border-[#E7E3DC] bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:p-8"
                        >
                            <div className="mb-6 flex items-start justify-between">
                                <div>
                                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FCEDEF] text-[#B42332]">
                                        <Wallet size={22} />
                                    </div>

                                    <h2
                                        id="funding-modal-title"
                                        className="text-2xl font-semibold text-[#292524]"
                                    >
                                        Give Fund
                                    </h2>

                                    <p className="mt-1 text-sm text-[#727880]">
                                        Choose how much you want to contribute.
                                    </p>
                                </div>

                                <button
                                    onClick={closeFundingModal}
                                    disabled={paymentLoading}
                                    aria-label="Close modal"
                                    className="rounded-lg p-2 text-[#727880] hover:bg-[#F1EFEA] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {paymentLoading ? (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <Loader2
                                        size={38}
                                        className="animate-spin text-[#B42332]"
                                    />
                                    <p className="mt-5 text-base font-semibold text-[#292524]">
                                        Preparing secure payment...
                                    </p>
                                    <p className="mt-2 text-sm text-[#727880]">
                                        Please wait while we connect you to
                                        Stripe.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="mb-5 rounded-xl bg-[#F8F7F4] p-4">
                                        <p className="text-xs font-medium text-[#727880]">
                                            CONTRIBUTOR
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-[#292524]">
                                            {session.user.name || "RedHope Member"}
                                        </p>
                                    </div>

                                    <label
                                        htmlFor="fund-amount"
                                        className="mb-2 block text-sm font-semibold text-[#292524]"
                                    >
                                        Contribution amount (USD)
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-[#727880]">
                                            $
                                        </span>

                                        <input
                                            id="fund-amount"
                                            type="number"
                                            min="50"
                                            max="100000"
                                            step="0.01"
                                            value={amount}
                                            onChange={(event) => {
                                                setAmount(event.target.value);
                                                setFieldError("");
                                                setPaymentError("");
                                            }}
                                            className={`h-12 w-full rounded-xl border bg-white pl-9 pr-4 text-base outline-none focus:ring-4 ${fieldError
                                                ? "border-[#B42332] focus:ring-[#B42332]/10"
                                                : "border-[#D6D0C7] focus:border-[#B42332] focus:ring-[#B42332]/10"
                                                }`}
                                        />
                                    </div>

                                    {fieldError ? (
                                        <p
                                            role="alert"
                                            className="mt-2 text-xs font-medium text-[#B42332]"
                                        >
                                            {fieldError}
                                        </p>
                                    ) : (
                                        <p className="mt-2 text-xs text-[#727880]">
                                            Minimum $50 · Maximum $100,000
                                        </p>
                                    )}

                                    <div className="mt-4 grid grid-cols-3 gap-2">
                                        {["100", "500", "1000"].map((value) => (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() => {
                                                    setAmount(value);
                                                    setFieldError("");
                                                    setPaymentError("");
                                                }}
                                                className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${amount === value
                                                    ? "border-[#B42332] bg-[#FCEDEF] text-[#B42332]"
                                                    : "border-[#E7E3DC] text-[#292524] hover:bg-[#F8F7F4]"
                                                    }`}
                                            >
                                                ${value}
                                            </button>
                                        ))}
                                    </div>

                                    {paymentError && (
                                        <p
                                            role="alert"
                                            className="mt-4 rounded-lg border border-[#F4C6CB] bg-[#F8DADD] px-3 py-2.5 text-sm text-[#7A1721]"
                                        >
                                            {paymentError}
                                        </p>
                                    )}

                                    <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                                        <button
                                            onClick={closeFundingModal}
                                            className="min-h-12 flex-1 rounded-xl border border-[#D6D0C7] px-5 py-3 text-sm font-semibold text-[#292524] transition hover:bg-[#F8F7F4]"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            onClick={handlePayment}
                                            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#961C29]"
                                        >
                                            Continue to payment
                                            <ArrowRight size={18} />
                                        </button>
                                    </div>

                                    <p className="mt-4 text-center text-xs text-[#727880]">
                                        You will be redirected to Stripe's
                                        secure checkout.
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
