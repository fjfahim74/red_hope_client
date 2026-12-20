
import { Suspense } from "react";
import LoginForm from "./LoginForm";

type LoginPageProps = {
    searchParams: Promise<{
        callbackUrl?: string;
    }>;
};

async function LoginContent({ searchParams }: LoginPageProps) {
    const params = await searchParams;

    return (
        <LoginForm callbackUrl={params.callbackUrl ?? "/dashboard"} />
    );
}

export default function LoginPage(props: LoginPageProps) {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#F8F7F4]" />}>
            <LoginContent {...props} />
        </Suspense>
    );
}
