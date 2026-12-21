
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleX, RotateCcw, X } from "lucide-react";

export default function PaymentCancelPage() {
    const router = useRouter();
    const [amount, setAmount] = useState("50");

    useEffect(() => {
        const savedAmount = sessionStorage.getItem("redhope_funding_amount");

        if (savedAmount) {
            setAmount(savedAmount);
        }
    }, []);

    const handleTryAgain = () => {
        router.replace(
            `/funding?retryAmount=${encodeURIComponent(amount)}`
        );
    };

    const handleClose = () => {
        router.replace("/funding");
    };

    return (
        <section className="flex min-h-[75vh] items-center justify-center bg-[#F8F7F4] px-4 py-12">
            <div
                role="dialog"
                aria-modal="true"
                className="w-full max-w-lg rounded-2xl border border-[#E7E3DC] bg-white p-7 text-center shadow-xl sm:p-9"
            >
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F1EFEA] text-[#727880]">
                    <CircleX size={46} />
                </div>

                <h1 className="mt-6 text-2xl font-semibold text-[#292524] sm:text-3xl">
                    Payment canceled
                </h1>

                <p className="mt-3 text-sm leading-6 text-[#5B6470]">
                    Payment canceled. No contribution was made. You can try
                    again whenever you're ready.
                </p>

                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
                    <button
                        onClick={handleClose}
                        className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#D6D0C7] px-5 py-3 text-sm font-semibold text-[#292524] transition hover:bg-[#F8F7F4]"
                    >
                        <X size={17} />
                        Close
                    </button>

                    <button
                        onClick={handleTryAgain}
                        className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#961C29]"
                    >
                        <RotateCcw size={17} />
                        Try Again
                    </button>
                </div>
            </div>
        </section>
    );
}
