"use client";

import Link from "next/link";
import { XCircle, RotateCcw } from "lucide-react";

export default function PaymentCancelPage() {
    return (
        <section className="flex min-h-[75vh] items-center justify-center bg-[#F8F7F4] px-4 py-12">
            <div className="w-full max-w-lg rounded-2xl border border-[#E7E3DC] bg-white p-8 text-center shadow-sm">
                <XCircle
                    size={62}
                    className="mx-auto text-[#B42332]"
                />

                <h1 className="mt-5 text-3xl font-semibold text-[#292524]">
                    Payment canceled
                </h1>

                <p className="mt-3 text-sm leading-6 text-[#5B6470]">
                    Your payment was canceled. No contribution was made.
                    You can try again whenever you're ready.
                </p>

                <Link
                    href="/funding"
                    className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white hover:bg-[#961C29]"
                >
                    <RotateCcw size={17} />
                    Try Again
                </Link>
            </div>
        </section>
    );
}