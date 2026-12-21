
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LocationFields from "@/components/auth/LocationFields";
import { authClient } from "@/lib/auth-client";
import { uploadAvatar } from "@/lib/uploadAvatar";
import { useEffect } from "react";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function RegisterPage() {
    const router = useRouter();
    const { data: session, isPending: sessionLoading } =
        authClient.useSession();

    useEffect(() => {
        if (!sessionLoading && session) {
            router.replace("/dashboard");
        }
    }, [session, sessionLoading, router]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [bloodGroup, setBloodGroup] = useState("");
    const [district, setDistrict] = useState("");
    const [upazila, setUpazila] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [avatarPreview, setAvatarPreview] = useState("");
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleAvatarChange = (file?: File) => {
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type) || file.size > 2 * 1024 * 1024) {
            alert("Use a JPG, PNG or WebP image under 2 MB.");
            return;
        }

        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage("");

        if (!avatarFile || !name || !email || !bloodGroup || !district || !upazila || !password || !confirmPassword) {
            setErrorMessage("Please complete all required fields.");
            return;
        }

        if (password.length < 8) {
            setErrorMessage("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        try {
            setIsSubmitting(true);

            // Upload avatar to ImageBB
            const avatarUrl = await uploadAvatar(avatarFile);

            // Create account using Better Auth
            const { error } = await authClient.signUp.email({
                name,
                email,
                password,
                image: avatarUrl,
                bloodGroup,
                district,
                upazila,
            });

            if (error) {
                setErrorMessage(error.message || "Registration failed.");
                return;
            }

            router.push("/dashboard");
            router.refresh();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClass =
        "w-full rounded-[10px] border border-[#D6D0C7] bg-white px-4 py-3 text-base text-[#20252B] outline-none transition placeholder:text-[#727880] focus:border-[#B42332] focus:ring-[3px] focus:ring-[#B42332]/15";

    const labelClass =
        "mb-2 block text-sm font-medium text-[#292524]";

    if (sessionLoading || session) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#F8F7F4]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F4C6CB] border-t-[#B42332]" />
            </main>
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
                        A little kindness goes a long way
                    </p>

                    <h1 className="font-serif text-5xl font-semibold leading-tight xl:text-6xl">
                        Be the reason someone gets home.
                    </h1>

                    <p className="mt-6 max-w-md leading-7 text-[#E7E3DC]">
                        Join a community of people who believe that one
                        donation can make a life-changing difference.
                    </p>

                    <div className="mt-10 flex flex-col gap-5 text-sm text-[#E7E3DC]">
                        {[
                            "Free to join",
                            "Takes about 2 minutes",
                            "Find or help someone nearby",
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

            {/* Registration form */}
            <section className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:items-center lg:justify-center lg:px-12 lg:py-12">
                <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#B42332] text-white">
                        ♥
                    </span>
                    <span className="font-serif text-xl font-semibold text-[#292524]">
                        RedHope
                    </span>
                </Link>

                <div className="mx-auto w-full max-w-[560px]">
                    <div className="mb-7">
                        <h2 className="font-serif text-3xl font-semibold text-[#292524] sm:text-4xl">
                            Create your account
                        </h2>
                        <p className="mt-2 text-sm text-[#5B6470]">
                            Already registered?{" "}
                            <Link
                                href="/login"
                                className="font-semibold text-[#B42332] hover:underline"
                            >
                                Login
                            </Link>
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Avatar upload */}
                        <div>
                            <label className={labelClass}>
                                Profile photo <span className="text-[#B42332]">*</span>
                            </label>

                            <div className="flex items-center gap-5">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    onDragOver={(event) => event.preventDefault()}
                                    onDrop={(event) => {
                                        event.preventDefault();
                                        handleAvatarChange(event.dataTransfer.files[0]);
                                    }}
                                    className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#D6D0C7] bg-white text-[#B42332] transition hover:border-[#B42332] hover:bg-[#FCEDEF]"
                                >
                                    {avatarPreview ? (
                                        <img
                                            src={avatarPreview}
                                            alt="Avatar preview"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="text-center">
                                            <span className="text-2xl">＋</span>
                                            <span className="block text-xs">
                                                Upload photo
                                            </span>
                                        </div>
                                    )}
                                </button>

                                <div>
                                    <p className="text-sm font-medium text-[#292524]">
                                        {avatarFile ? avatarFile.name : "Choose your profile photo"}
                                    </p>
                                    <p className="mt-1 text-xs text-[#5B6470]">
                                        JPG, PNG or WebP. Maximum 2 MB.
                                    </p>

                                    {avatarPreview && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                URL.revokeObjectURL(avatarPreview);
                                                setAvatarPreview("");
                                                setAvatarFile(null);
                                            }}
                                            className="mt-2 text-sm font-medium text-[#B42332] hover:underline"
                                        >
                                            Remove photo
                                        </button>
                                    )}
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(event) =>
                                        handleAvatarChange(event.target.files?.[0])
                                    }
                                />
                            </div>
                        </div>

                        {/* Name and email */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Full name <span className="text-[#B42332]">*</span>
                                </label>
                                <input
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    placeholder="Your full name"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Email address <span className="text-[#B42332]">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="you@example.com"
                                    className={inputClass}
                                    required
                                />
                            </div>
                        </div>

                        {/* Blood group */}
                        <div>
                            <label className={labelClass}>
                                Blood group <span className="text-[#B42332]">*</span>
                            </label>

                            <div className="grid grid-cols-4 gap-3">
                                {bloodGroups.map((group) => (
                                    <button
                                        key={group}
                                        type="button"
                                        onClick={() => setBloodGroup(group)}
                                        className={`relative h-14 rounded-xl border text-lg font-semibold transition ${bloodGroup === group
                                            ? "border-2 border-[#B42332] bg-[#FCEDEF] text-[#B42332]"
                                            : "border-[#E7E3DC] bg-white text-[#292524] hover:border-[#B42332]"
                                            }`}
                                    >
                                        {group}
                                        {bloodGroup === group && (
                                            <span className="absolute right-1.5 top-1 text-xs">
                                                ✓
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* District and upazila */}
                        <LocationFields
                            district={district}
                            upazila={upazila}
                            onDistrictChange={setDistrict}
                            onUpazilaChange={setUpazila}
                        />

                        {/* Password fields */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Password <span className="text-[#B42332]">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        placeholder="Minimum 8 characters"
                                        className={`${inputClass} pr-16`}
                                        required
                                        minLength={8}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#5B6470]"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Confirm password <span className="text-[#B42332]">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(event) => setConfirmPassword(event.target.value)}
                                        placeholder="Re-enter password"
                                        className={`${inputClass} pr-16`}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#5B6470]"
                                    >
                                        {showConfirmPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {errorMessage && (
                            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                                {errorMessage}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="h-13 w-full rounded-[10px] bg-[#B42332] px-6 text-base font-semibold text-white transition hover:bg-[#961C29] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B42332]"
                        >
                            {isSubmitting ? "Creating account..." : "Create account"}
                        </button>

                        <p className="text-center text-xs leading-5 text-[#5B6470]">
                            By creating an account, you agree to use RedHope
                            responsibly and help build a caring community.
                        </p>
                    </form>
                </div>
            </section>
        </main>
    );
}
