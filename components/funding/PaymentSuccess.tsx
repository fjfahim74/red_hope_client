"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { fundingService } from "@/services/funding.service";

export default function PaymentSuccess({
    sessionId,
}: {
    sessionId: string;
}) {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [amount, setAmount] = useState<number | null>(null);

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login?callbackUrl=%2Ffunding");
        }
    }, [isPending, session, router]);

    useEffect(() => {
        if (!session) return;

        if (!sessionId) {
            setError("Payment session ID is missing. Please check your funding history.");
            setLoading(false);
            return;
        }

        let active = true;

        const verifyPayment = async () => {
            try {
                const result =
                    await fundingService.verifyCheckoutSession(sessionId);

                if (active) {
                    setAmount(result.amount);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Payment verification failed."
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
        <section className="flex min-h-[75vh] items-center justify-center bg-[#F8F7F4] px-4 py-12">
            <div className="w-full max-w-lg rounded-2xl border border-[#E7E3DC] bg-white p-8 text-center shadow-sm">
                {error ? (
                    <>
                        <AlertCircle
                            size={58}
                            className="mx-auto text-[#B42332]"
                        />
                        <h1 className="mt-5 text-2xl font-semibold text-[#292524]">
                            Payment verification failed
                        </h1>
                        <p className="mt-3 text-sm text-[#727880]">{error}</p>
                    </>
                ) : (
                    <>
                        <CheckCircle2
                            size={64}
                            className="mx-auto text-[#2E8B57]"
                        />
                        <h1 className="mt-5 text-3xl font-semibold text-[#292524]">
                            Thank you for your contribution!
                        </h1>
                        <p className="mt-3 text-sm leading-6 text-[#5B6470]">
                            Your payment has been verified successfully.
                            Thank you for supporting RedHope.
                        </p>

                        {amount !== null && (
                            <div className="mt-6 rounded-xl bg-[#FCEDEF] p-5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#727880]">
                                    Your contribution
                                </p>
                                <p className="mt-2 text-3xl font-bold text-[#B42332]">
                                    ${amount.toFixed(2)}
                                </p>
                            </div>
                        )}
                    </>
                )}

                <button
                    onClick={() => router.replace("/funding")}
                    className="mt-7 min-h-12 w-full rounded-xl bg-[#B42332] px-5 py-3 text-sm font-semibold text-white hover:bg-[#961C29]"
                >
                    Back to Funding
                </button>
            </div>
        </section>
    );
}