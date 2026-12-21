"use client";

import { useEffect, useState } from "react";
import {
    Users,
    Heart,
    Wallet,
    RefreshCw,
} from "lucide-react";
import {
    adminService,
    type AdminOverview as OverviewData,
} from "@/services/admin.service";

const statusColors: Record<string, string> = {
    pending: "bg-amber-500",
    inprogress: "bg-blue-500",
    done: "bg-green-600",
    canceled: "bg-gray-400",
};

export default function AdminOverview({
    userName,
    role,
}: {
    userName: string;
    role: "admin" | "volunteer";
}) {
    const [data, setData] = useState<OverviewData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");
            const result = await adminService.getOverview();
            setData(result);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to load dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const stats = [
        {
            label: "Total Users",
            value: data?.totalUsers ?? 0,
            icon: Users,
        },
        {
            label: "Donation Requests",
            value: data?.totalDonationRequests ?? 0,
            icon: Heart,
        },
        {
            label: "Total Funding",
            value:
                data?.totalFunding == null
                    ? "Not connected"
                    : `${data.totalFunding.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}`,
            icon: Wallet,
        },
    ];

    if (loading) {
        return (
            <div className="animate-pulse space-y-5">
                <div className="h-10 w-64 rounded-lg bg-gray-200" />
                <div className="grid gap-4 sm:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                        <div key={item} className="h-28 rounded-xl bg-gray-200" />
                    ))}
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
                <p className="text-sm text-red-600">{error || "No data found."}</p>
                <button
                    onClick={loadData}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#B42332] px-4 py-2 text-sm text-white"
                >
                    <RefreshCw size={15} /> Retry
                </button>
            </div>
        );
    }

    const maxStatus = Math.max(
        1,
        ...data.requestsByStatus.map((item) => item.count)
    );

    const maxBlood = Math.max(
        1,
        ...data.requestsByBloodGroup.map((item) => item.count)
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-[#B42332]">
                        {role === "admin" ? "ADMINISTRATION" : "VOLUNTEER DASHBOARD"}
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold text-[#292524]">
                        Welcome back, {userName}!
                    </h1>
                    <p className="mt-2 text-sm text-[#727880]">
                        Here's what's happening across RedHope.
                    </p>
                </div>

                <button
                    onClick={loadData}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E7E3DC] bg-white px-4 py-2.5 text-sm font-medium text-[#292524] hover:bg-[#F8F7F4]"
                >
                    <RefreshCw size={15} /> Refresh
                </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {stats.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="flex items-center justify-between rounded-2xl border border-[#E7E3DC] bg-white p-6"
                        >
                            <div>
                                <p className="text-sm text-[#727880]">
                                    {item.label}
                                </p>
                                <h2 className="mt-2 text-3xl font-bold text-[#292524]">
                                    {item.value}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-[#FCEDEF] p-3 text-[#B42332]">
                                <Icon size={25} />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <section className="rounded-2xl border border-[#E7E3DC] bg-white p-6">
                    <h2 className="font-semibold text-[#292524]">
                        Donation Requests by Status
                    </h2>
                    <p className="mt-1 text-sm text-[#727880]">
                        Current request distribution.
                    </p>

                    <div className="mt-6 space-y-5">
                        {["pending", "inprogress", "done", "canceled"].map(
                            (status) => {
                                const count =
                                    data.requestsByStatus.find(
                                        (item) => item.status === status
                                    )?.count ?? 0;

                                return (
                                    <div key={status}>
                                        <div className="mb-2 flex justify-between text-sm">
                                            <span className="capitalize text-[#5B6470]">
                                                {status === "inprogress"
                                                    ? "In Progress"
                                                    : status}
                                            </span>
                                            <span className="font-semibold text-[#292524]">
                                                {count}
                                            </span>
                                        </div>
                                        <div className="h-3 overflow-hidden rounded-full bg-[#F1EFEA]">
                                            <div
                                                className={`h-full rounded-full ${statusColors[status]}`}
                                                style={{
                                                    width: `${(count / maxStatus) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            }
                        )}
                    </div>
                </section>

                <section className="rounded-2xl border border-[#E7E3DC] bg-white p-6">
                    <h2 className="font-semibold text-[#292524]">
                        Requests by Blood Group
                    </h2>
                    <p className="mt-1 text-sm text-[#727880]">
                        Distribution across blood groups.
                    </p>

                    <div className="mt-6 space-y-4">
                        {data.requestsByBloodGroup.length === 0 ? (
                            <p className="py-8 text-center text-sm text-[#727880]">
                                No donation requests yet.
                            </p>
                        ) : (
                            data.requestsByBloodGroup.map((item) => (
                                <div key={item.bloodGroup}>
                                    <div className="mb-2 flex justify-between text-sm">
                                        <span className="font-semibold text-[#B42332]">
                                            {item.bloodGroup}
                                        </span>
                                        <span className="text-[#5B6470]">
                                            {item.count}
                                        </span>
                                    </div>
                                    <div className="h-2.5 overflow-hidden rounded-full bg-[#F1EFEA]">
                                        <div
                                            className="h-full rounded-full bg-[#B42332]"
                                            style={{
                                                width: `${(item.count / maxBlood) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>

            <p className="text-xs text-[#9A9690]">
                Funding total will be connected when the funding/payment module is implemented.
            </p>
        </div>
    );
}