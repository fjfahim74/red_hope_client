
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { uploadAvatar } from "@/lib/uploadAvatar";
import LocationFields from "@/components/auth/LocationFields";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

type Profile = {
    name: string;
    email: string;
    image: string;
    bloodGroup: string;
    district: string;
    upazila: string;
    role: string;
    status: string;
};

const emptyProfile: Profile = {
    name: "",
    email: "",
    image: "",
    bloodGroup: "",
    district: "",
    upazila: "",
    role: "donor",
    status: "active",
};

export default function ProfilePage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data: session, isPending } = authClient.useSession();
    const user = session?.user;

    const [profile, setProfile] = useState<Profile>(emptyProfile);
    const [originalProfile, setOriginalProfile] = useState<Profile>(emptyProfile);
    const [isEditing, setIsEditing] = useState(false);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login?callbackUrl=%2Fdashboard%2Fprofile");
        }
    }, [isPending, session, router]);

    useEffect(() => {
        if (!user) return;

        const userProfile: Profile = {
            name: user.name ?? "",
            email: user.email ?? "",
            image: user.image ?? "",
            bloodGroup: user.bloodGroup ?? "",
            district: user.district ?? "",
            upazila: user.upazila ?? "",
            role: user.role ?? "donor",
            status: user.status ?? "active",
        };

        setProfile(userProfile);
        setOriginalProfile(userProfile);
    }, [user]);

    useEffect(() => {
        return () => {
            if (avatarPreview) {
                URL.revokeObjectURL(avatarPreview);
            }
        };
    }, [avatarPreview]);

    const handleAvatarChange = (file?: File) => {
        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setErrorMessage("Only JPG, PNG and WebP images are allowed.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setErrorMessage("Image size must be under 2 MB.");
            return;
        }

        setErrorMessage("");
        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleCancel = () => {
        setProfile(originalProfile);
        setAvatarFile(null);
        setAvatarPreview("");
        setIsEditing(false);
        setErrorMessage("");
        setSuccessMessage("");
    };

    const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        if (
            !profile.name.trim() ||
            !profile.bloodGroup ||
            !profile.district ||
            !profile.upazila
        ) {
            setErrorMessage("Please complete all required fields.");
            return;
        }

        try {
            setIsSaving(true);

            let imageUrl = profile.image;

            if (avatarFile) {
                imageUrl = await uploadAvatar(avatarFile);
            }

            const { error } = await authClient.updateUser({
                name: profile.name.trim(),
                image: imageUrl,
                bloodGroup: profile.bloodGroup,
                district: profile.district,
                upazila: profile.upazila,
            });

            if (error) {
                throw new Error(error.message || "Profile update failed.");
            }

            const updatedProfile = {
                ...profile,
                name: profile.name.trim(),
                image: imageUrl,
            };

            setProfile(updatedProfile);
            setOriginalProfile(updatedProfile);
            setAvatarFile(null);
            setAvatarPreview("");
            setIsEditing(false);
            setSuccessMessage("Your profile has been updated successfully.");
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setIsSaving(false);
        }
    };

    const inputClass =
        "w-full rounded-[10px] border border-[#D6D0C7] bg-white px-4 py-3 text-base text-[#20252B] outline-none transition focus:border-[#B42332] focus:ring-[3px] focus:ring-[#B42332]/15 read-only:bg-[#F1EFEA] read-only:focus:border-[#D6D0C7] read-only:focus:ring-0";

    const labelClass =
        "mb-2 block text-sm font-medium text-[#292524]";

    const roleLabel =
        profile.role.charAt(0).toUpperCase() + profile.role.slice(1);

    const isBlocked = profile.status === "blocked";

    if (isPending || !user) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#F8F7F4]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F4C6CB] border-t-[#B42332]" />
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F8F7F4] px-4 py-8 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl space-y-7">

                {/* Page heading */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-[#B42332]">
                            Account settings
                        </p>
                        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#292524] sm:text-4xl">
                            My Profile
                        </h1>
                        <p className="mt-2 text-sm text-[#5B6470]">
                            View and manage your personal information.
                        </p>
                    </div>

                    {!isEditing && (
                        <button
                            type="button"
                            onClick={() => {
                                setIsEditing(true);
                                setSuccessMessage("");
                            }}
                            className="rounded-[10px] border border-[#D6D0C7] bg-white px-5 py-3 text-sm font-semibold text-[#292524] transition hover:border-[#B42332] hover:bg-[#FCEDEF] hover:text-[#B42332]"
                        >
                            Edit profile
                        </button>
                    )}
                </div>

                {/* Alerts */}
                {successMessage && (
                    <div
                        role="status"
                        className="rounded-xl border border-[#B7DEC5] bg-[#E3F4EA] px-4 py-3 text-sm text-[#1F6B3F]"
                    >
                        {successMessage}
                    </div>
                )}

                {errorMessage && (
                    <div
                        role="alert"
                        className="rounded-xl border border-[#F4C6CB] bg-[#F8DADD] px-4 py-3 text-sm text-[#7A1721]"
                    >
                        {errorMessage}
                    </div>
                )}

                <form onSubmit={handleSave} className="overflow-hidden rounded-2xl border border-[#E7E3DC] bg-white">

                    {/* Identity section */}
                    <section className="flex flex-col items-center gap-5 border-b border-[#E7E3DC] px-6 py-8 sm:flex-row sm:px-8">
                        <div className="relative shrink-0">
                            {avatarPreview || profile.image ? (
                                <img
                                    src={avatarPreview || profile.image}
                                    alt={profile.name}
                                    className="h-24 w-24 rounded-full border border-[#E7E3DC] object-cover"
                                />
                            ) : (
                                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#FCEDEF] font-serif text-3xl font-semibold text-[#B42332]">
                                    {profile.name.charAt(0).toUpperCase()}
                                </div>
                            )}

                            {isEditing && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#B42332] text-lg text-white shadow-sm hover:bg-[#961C29]"
                                        aria-label="Change profile photo"
                                    >
                                        ✎
                                    </button>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={(event) => {
                                            handleAvatarChange(event.target.files?.[0]);
                                            event.target.value = "";
                                        }}
                                    />
                                </>
                            )}
                        </div>

                        <div className="text-center sm:text-left">
                            <h2 className="font-serif text-2xl font-semibold text-[#292524]">
                                {profile.name}
                            </h2>
                            <p className="mt-1 text-sm text-[#5B6470]">
                                {profile.email}
                            </p>

                            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${profile.role === "admin"
                                        ? "bg-[#292524] text-white"
                                        : profile.role === "volunteer"
                                            ? "bg-[#FCEDEF] text-[#B42332]"
                                            : "border border-[#D6D0C7] bg-white text-[#5B6470]"
                                    }`}>
                                    {roleLabel}
                                </span>

                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isBlocked
                                        ? "bg-[#F8DADD] text-[#7A1721]"
                                        : "bg-[#E3F4EA] text-[#1F6B3F]"
                                    }`}>
                                    {isBlocked ? "Blocked" : "Active"}
                                </span>
                            </div>

                            {isEditing && (
                                <p className="mt-2 text-xs text-[#5B6470]">
                                    JPG, PNG or WebP. Maximum 2 MB.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Profile details */}
                    <section className="space-y-6 p-6 sm:p-8">
                        <div>
                            <h3 className="font-semibold text-[#292524]">
                                Personal information
                            </h3>
                            <p className="mt-1 text-sm text-[#5B6470]">
                                Your information helps connect you with people in need.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            {/* Name */}
                            <div>
                                <label className={labelClass}>
                                    Full name *
                                </label>
                                <input
                                    value={profile.name}
                                    onChange={(event) =>
                                        setProfile({ ...profile, name: event.target.value })
                                    }
                                    readOnly={!isEditing}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className={labelClass}>
                                    Email address
                                </label>
                                <input
                                    type="email"
                                    value={profile.email}
                                    readOnly
                                    className={inputClass}
                                />
                                <p className="mt-1 text-xs text-[#727880]">
                                    Email can't be changed.
                                </p>
                            </div>

                            {/* Blood group */}
                            <div className="sm:col-span-2">
                                <label className={labelClass}>
                                    Blood group *
                                </label>

                                {isEditing ? (
                                    <div className="grid grid-cols-4 gap-3">
                                        {bloodGroups.map((group) => (
                                            <button
                                                key={group}
                                                type="button"
                                                onClick={() =>
                                                    setProfile({ ...profile, bloodGroup: group })
                                                }
                                                className={`relative h-12 rounded-xl border text-base font-semibold transition ${profile.bloodGroup === group
                                                        ? "border-2 border-[#B42332] bg-[#FCEDEF] text-[#B42332]"
                                                        : "border-[#E7E3DC] bg-white text-[#292524] hover:border-[#B42332]"
                                                    }`}
                                            >
                                                {group}
                                                {profile.bloodGroup === group && (
                                                    <span className="absolute right-2 top-1 text-xs">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <input
                                        value={profile.bloodGroup}
                                        readOnly
                                        className={inputClass}
                                    />
                                )}
                            </div>

                            {/* Location */}
                            <div className="sm:col-span-2">
                                <LocationFields
                                    key={isEditing ? "editing" : "viewing"}
                                    district={profile.district}
                                    upazila={profile.upazila}
                                    onDistrictChange={(district) =>
                                        setProfile({ ...profile, district, upazila: "" })
                                    }
                                    onUpazilaChange={(upazila) =>
                                        setProfile({ ...profile, upazila })
                                    }
                                    disabled={!isEditing || isSaving}
                                />
                            </div>
                        </div>

                        {/* Actions */}
                        {isEditing && (
                            <div className="flex flex-col-reverse gap-3 border-t border-[#E7E3DC] pt-6 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={isSaving}
                                    className="rounded-[10px] border border-[#D6D0C7] bg-white px-6 py-3 text-sm font-semibold text-[#292524] transition hover:bg-[#F1EFEA] disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="rounded-[10px] bg-[#B42332] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#961C29] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isSaving ? "Saving..." : "Save changes"}
                                </button>
                            </div>
                        )}
                    </section>
                </form>
            </div>
        </main>
    );
}
