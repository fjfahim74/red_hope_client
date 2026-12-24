
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import LocationFields from "@/components/auth/LocationFields";
import { donationRequestService } from "@/services/donationRequest.service";
import type { CreateDonationRequest } from "@/services/donationRequest.service";
import { toast } from "react-toastify";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const initialForm: CreateDonationRequest = {
    recipientName: "",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    fullAddress: "",
    bloodGroup: "",
    donationDate: "",
    donationTime: "",
    requestMessage: "",
};

export default function CreateDonationRequestPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const user = session?.user;

    const [form, setForm] = useState<CreateDonationRequest>(initialForm);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isPending && !session) {
            router.replace(
                "/login?callbackUrl=%2Fdashboard%2Fcreate-donation-request"
            );
        }
    }, [isPending, session, router]);

    const today = (() => {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    })();

    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (
            !form.recipientName.trim() ||
            !form.recipientDistrict ||
            !form.recipientUpazila ||
            !form.hospitalName.trim() ||
            !form.fullAddress.trim() ||
            !form.bloodGroup ||
            !form.donationDate ||
            !form.donationTime ||
            !form.requestMessage.trim()
        ) {
            toast.error("Please complete all required fields.");
            return;
        }

        if (form.requestMessage.trim().length < 10) {
            toast.error("Additional message must be at least 10 characters.");
            return;
        }

        try {
            setIsSubmitting(true);

            const createdRequest =
                await donationRequestService.createRequest({
                    ...form,
                    recipientName: form.recipientName.trim(),
                    hospitalName: form.hospitalName.trim(),
                    fullAddress: form.fullAddress.trim(),
                    requestMessage: form.requestMessage.trim(),
                });

            toast.success("Donation request created successfully!");
            router.push(`/donation-requests/${createdRequest._id}`);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to create donation request. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClass =
        "w-full rounded-[10px] border border-[#D6D0C7] bg-white px-4 py-3 text-sm text-[#292524] outline-none transition focus:border-[#B42332] focus:ring-2 focus:ring-[#B42332]/10 disabled:bg-[#F1EFEA]";

    const labelClass =
        "mb-2 block text-sm font-medium text-[#292524]";

    if (isPending || !user) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#F8F7F4]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F4C6CB] border-t-[#B42332]" />
            </main>
        );
    }

    const isBlocked = user.status === "blocked";
    const isDonor = user.role === "donor";

    if (!isDonor) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#F8F7F4] px-4">
                <div className="max-w-md rounded-2xl border border-[#E7E3DC] bg-white p-8 text-center">
                    <h1 className="font-serif text-2xl font-semibold text-[#292524]">
                        Access restricted
                    </h1>
                    <p className="mt-3 text-sm text-[#5B6470]">
                        Only donor accounts can create donation requests.
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F8F7F4] px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-4xl">
                <div className="mb-8">
                    <p className="text-sm font-medium text-[#B42332]">
                        Help someone find a donor
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold text-[#292524] sm:text-4xl">
                        Create Donation Request
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-[#5B6470]">
                        Provide accurate information so donors can reach the
                        recipient and offer help.
                    </p>
                </div>

                {isBlocked && (
                    <div className="mb-6 rounded-xl border border-[#F4C6CB] bg-[#F8DADD] p-4 text-sm text-[#7A1721]">
                        Your account is currently blocked. You cannot create
                        donation requests.
                    </div>
                )}


                <form
                    onSubmit={handleSubmit} noValidate
                    className="overflow-hidden rounded-2xl border border-[#E7E3DC] bg-white"
                >
                    {/* Requester information */}
                    <section className="space-y-5 border-b border-[#E7E3DC] p-6 sm:p-8">
                        <div>
                            <h2 className="font-semibold text-[#292524]">
                                Requester information
                            </h2>
                            <p className="mt-1 text-sm text-[#727880]">
                                Your account information is automatically added.
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Your name
                                </label>
                                <input
                                    value={user.name ?? ""}
                                    readOnly
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Your email
                                </label>
                                <input
                                    value={user.email ?? ""}
                                    readOnly
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Recipient information */}
                    <section className="space-y-5 border-b border-[#E7E3DC] p-6 sm:p-8">
                        <div>
                            <h2 className="font-semibold text-[#292524]">
                                Recipient information
                            </h2>
                            <p className="mt-1 text-sm text-[#727880]">
                                Tell us who needs the blood donation.
                            </p>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Recipient name *
                            </label>
                            <input
                                name="recipientName"
                                value={form.recipientName}
                                onChange={handleChange}
                                placeholder="Enter recipient's full name"
                                className={inputClass}
                                required
                                disabled={isBlocked || isSubmitting}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Blood group *
                            </label>
                            <div className="grid grid-cols-4 gap-3">
                                {bloodGroups.map((group) => (
                                    <button
                                        key={group}
                                        type="button"
                                        disabled={isBlocked || isSubmitting}
                                        onClick={() =>
                                            setForm({
                                                ...form,
                                                bloodGroup: group,
                                            })
                                        }
                                        className={`h-12 rounded-xl border font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${form.bloodGroup === group
                                            ? "border-2 border-[#B42332] bg-[#FCEDEF] text-[#B42332]"
                                            : "border-[#E7E3DC] bg-white text-[#292524] hover:border-[#B42332]"
                                            }`}
                                    >
                                        {group}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <LocationFields
                            district={form.recipientDistrict}
                            upazila={form.recipientUpazila}
                            onDistrictChange={(value) =>
                                setForm((previous) => ({
                                    ...previous,
                                    recipientDistrict: value,
                                    recipientUpazila: "",
                                }))
                            }
                            onUpazilaChange={(value) =>
                                setForm((previous) => ({
                                    ...previous,
                                    recipientUpazila: value,
                                }))
                            }
                            disabled={isBlocked || isSubmitting}
                        />
                    </section>

                    {/* Hospital and schedule */}
                    <section className="space-y-5 border-b border-[#E7E3DC] p-6 sm:p-8">
                        <div>
                            <h2 className="font-semibold text-[#292524]">
                                Hospital and donation schedule
                            </h2>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Hospital name *
                            </label>
                            <input
                                name="hospitalName"
                                value={form.hospitalName}
                                onChange={handleChange}
                                placeholder="Enter hospital or medical center"
                                className={inputClass}
                                required
                                disabled={isBlocked || isSubmitting}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Full address *
                            </label>
                            <input
                                name="fullAddress"
                                value={form.fullAddress}
                                onChange={handleChange}
                                placeholder="Enter hospital address"
                                className={inputClass}
                                required
                                disabled={isBlocked || isSubmitting}
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Donation date *
                                </label>
                                <input
                                    type="date"
                                    name="donationDate"
                                    min={today}
                                    value={form.donationDate}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                    disabled={isBlocked || isSubmitting}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Donation time *
                                </label>
                                <input
                                    type="time"
                                    name="donationTime"
                                    value={form.donationTime}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                    disabled={isBlocked || isSubmitting}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Additional message */}
                    <section className="space-y-5 p-6 sm:p-8">
                        <div>
                            <label className={labelClass}>
                                Additional message *
                            </label>
                            <textarea
                                name="requestMessage"
                                value={form.requestMessage}
                                onChange={handleChange}
                                maxLength={500}
                                rows={4}
                                placeholder="Share any additional information that donors should know..."
                                className={`${inputClass} resize-y`}
                                required
                                disabled={isBlocked || isSubmitting}
                            />
                            <div className="mt-2 flex items-center justify-between">
                                <p className="text-xs text-[#727880]">
                                    Minimum 10 characters.
                                </p>

                                <p className="text-xs text-[#727880]">
                                    {form.requestMessage.length}/500 characters
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#F4C6CB] bg-[#FCEDEF] p-4 text-sm leading-6 text-[#7A1721]">
                            Your request will initially have Pending status.
                            Once a donor responds, its status will change to
                            In Progress.
                        </div>

                        <button
                            type="submit"
                            disabled={isBlocked || isSubmitting}
                            className="w-full rounded-xl bg-[#B42332] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#961C29] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting
                                ? "Submitting request..."
                                : "Submit Donation Request"}
                        </button>
                    </section>
                </form>
            </div>
        </main>
    );
}
