
import { Suspense } from "react";
import PaymentSuccess from "@/components/funding/PaymentSuccess";

type PageProps = {
    searchParams: Promise<{
        session_id?: string;
    }>;
};

async function PaymentSuccessContent({ searchParams }: PageProps) {
    const { session_id } = await searchParams;

    return <PaymentSuccess sessionId={session_id ?? ""} />;
}

export default function PaymentSuccessPage({ searchParams }: PageProps) {
    return (
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading payment details...</div>}>
            <PaymentSuccessContent searchParams={searchParams} />
        </Suspense>
    );
}
