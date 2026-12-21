"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type LoginFormProps = {
    callbackUrl: string;
};

export default function LoginForm({ callbackUrl }: LoginFormProps) {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    useEffect(() => {
        if (session) {
            router.replace("/dashboard");
        }
    }, [session, router]);
    const passwordRef = useRef<HTMLInputElement>(null);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const destination =
        callbackUrl.startsWith("/") &&
            !callbackUrl.startsWith("//") &&
            !callbackUrl.includes("\\")
            ? callbackUrl
            : "/dashboard";

    const inputClass =
        "w-full rounded-[10px] border border-[#D6D0C7] bg-white px-4 py-3 text-base text-[#20252B] outline-none transition placeholder:text-[#727880] focus:border-[#B42332] focus:ring-[3px] focus:ring-[#B42332]/15";

    const labelClass =
        "mb-2 block text-sm font-medium text-[#292524]";

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setErrorMessage("");

        if (!email.trim() || !password) {
            setErrorMessage("Please enter your email and password.");
            return;
        }

        try {
            setIsSubmitting(true);

            const { error } = await authClient.signIn.email({
                email: email.trim(),
                password,
            });

            if (error) {
                setErrorMessage("Invalid email or password.");
                setPassword("");
                passwordRef.current?.focus();
                return;
            }

            router.push(destination);
            router.refresh();
        } catch {
            setErrorMessage(
                "We couldn't log you in. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isPending || session) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F4C6CB] border-t-[#B42332]" />
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#F8F7F4] lg:grid lg:grid-cols-[40%_60%]">

            {/* Left brand panel */}
            <section className="relative hidden min-h-screen overflow-hidden bg-[#292524] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">

                <Link href="/" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B42332] text-xl">
                        ♥
                    </div>

                    <span className="font-serif text-2xl font-semibold">
                        RedHope
                    </span>
                </Link>

                <div className="relative z-10 max-w-lg">
                    <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#F08A93]">
                        Every drop matters
                    </p>

                    <h1 className="font-serif text-5xl font-semibold leading-tight xl:text-6xl">
                        Welcome back to a community that cares.
                    </h1>

                    <p className="mt-6 max-w-md leading-7 text-[#E7E3DC]">
                        Your next action could help save a life.
                        Continue making a difference with RedHope.
                    </p>

                    <div className="mt-10 flex flex-col gap-5 text-sm text-[#E7E3DC]">
                        {[
                            "Connect with people who need blood",
                            "Manage your donation requests",
                            "Make every contribution count",
                        ].map((item) => (
                            <div key={item} className="flex items-center gap-3">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FCEDEF] text-[#B42332]">
                                    ✓
                                </span>
                                {item}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-[#B42332]/20 blur-3xl" />
                <div className="pointer-events-none absolute right-16 top-1/3 h-48 w-48 rounded-full bg-[#FCEDEF]/10 blur-3xl" />

                <p className="text-xs text-[#A8A29E]">
                    © 2026 RedHope. Every drop matters.
                </p>
            </section>

            {/* Login form */}
            <section className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:items-center lg:justify-center lg:px-12 lg:py-12">

                <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#B42332] text-white">
                        ♥
                    </span>

                    <span className="font-serif text-xl font-semibold text-[#292524]">
                        RedHope
                    </span>
                </Link>

                <div className="mx-auto w-full max-w-[440px]">

                    <div className="mb-8">
                        <h2 className="font-serif text-3xl font-semibold text-[#292524] sm:text-4xl">
                            Welcome back
                        </h2>

                        <p className="mt-2 text-sm text-[#5B6470]">
                            New here?{" "}
                            <Link
                                href="/register"
                                className="font-semibold text-[#B42332] hover:underline"
                            >
                                Create an account
                            </Link>
                        </p>
                    </div>

                    {destination !== "/dashboard" && (
                        <div className="mb-5 rounded-[10px] border border-[#D6D0C7] bg-white px-4 py-3 text-sm text-[#5B6470]">
                            Please log in to continue.
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label htmlFor="email" className={labelClass}>
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="you@example.com"
                                className={inputClass}
                                autoComplete="email"
                                required
                                disabled={isSubmitting}
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className={labelClass}>
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    ref={passwordRef}
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="Enter your password"
                                    className={`${inputClass} pr-16`}
                                    autoComplete="current-password"
                                    required
                                    disabled={isSubmitting}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#5B6470] hover:text-[#B42332]"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {errorMessage && (
                            <div
                                role="alert"
                                className="rounded-[10px] border border-[#B42332]/20 bg-[#FCEDEF] px-4 py-3 text-sm text-[#B42332]"
                            >
                                {errorMessage}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="h-13 w-full rounded-[10px] bg-[#B42332] px-6 text-base font-semibold text-white transition hover:bg-[#961C29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B42332] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? "Logging in…" : "Login"}
                        </button>

                    </form>

                </div>
            </section>
        </main>
    );
}