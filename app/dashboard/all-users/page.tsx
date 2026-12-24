
"use client";

import { useCallback, useEffect, useState } from "react";
import {
    Search,
    RefreshCw,
    UserRound,
    X,
    ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
    adminService,
    type AdminUser,
} from "@/services/admin.service";

const filters = ["all", "active", "blocked"] as const;

export default function AllUsersPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const [users, setUsers] = useState<AdminUser[]>([]);
    const [filter, setFilter] = useState<(typeof filters)[number]>("all");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState("");
    const [error, setError] = useState("");

    const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
    const [isUpdating, setIsUpdating] = useState(false);

    const loadUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const result = await adminService.getUsers(filter);
            setUsers(result);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to load users."
            );
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login?callbackUrl=%2Fdashboard%2Fall-users");
        }
    }, [isPending, session, router]);

    const userRole = session?.user.role;

    useEffect(() => {
        if (userRole === "admin") loadUsers();
    }, [userRole, loadUsers]);

    const currentUserId = session?.user.id;

    const updateUser = async (
        user: AdminUser,
        data: { role?: string; status?: string }
    ) => {
        try {
            setActionId(user._id);

            const updated = await adminService.updateUser(user._id, data);

            setUsers((previous) =>
                previous.map((item) =>
                    item._id === user._id ? updated : item
                )
            );

            if (data.status) {
                toast.success(
                    data.status === "blocked"
                        ? "User blocked successfully."
                        : "User unblocked successfully."
                );
                setSelectedUser(null);
            } else {
                toast.success("User role updated successfully.");
            }
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update user."
            );
        } finally {
            setActionId("");
            setIsUpdating(false);
        }
    };

    const handleStatusChange = async () => {
        if (!selectedUser || isUpdating) return;

        setIsUpdating(true);

        await updateUser(selectedUser, {
            status:
                selectedUser.status === "active"
                    ? "blocked"
                    : "active",
        });
    };

    const filteredUsers = users.filter((user) => {
        const term = search.toLowerCase();

        return (
            user.name?.toLowerCase().includes(term) ||
            user.email?.toLowerCase().includes(term)
        );
    });

    if (isPending || !session) {
        return <div className="p-10 text-center">Loading...</div>;
    }

    if (session.user.role !== "admin") {
        return <div className="p-10 text-center">Access denied.</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-[#B42332]">
                        ADMINISTRATION
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold text-[#292524]">
                        All Users
                    </h1>
                    <p className="mt-2 text-sm text-[#727880]">
                        Manage RedHope members, roles and account status.
                    </p>
                </div>

                <button
                    onClick={loadUsers}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E7E3DC] bg-white px-4 py-2.5 text-sm"
                >
                    <RefreshCw size={15} /> Refresh
                </button>
            </div>

            <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div className="flex flex-wrap gap-2">
                    {filters.map((item) => (
                        <button
                            key={item}
                            onClick={() => setFilter(item)}
                            className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${filter === item
                                    ? "bg-[#B42332] text-white"
                                    : "border border-[#E7E3DC] bg-white text-[#5B6470]"
                                }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                <div className="relative w-full sm:max-w-xs">
                    <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A9690]"
                    />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search name or email..."
                        className="w-full rounded-lg border border-[#E7E3DC] bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#B42332]"
                    />
                </div>
            </div>

            {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {error}
                    <button onClick={loadUsers} className="ml-3 underline">
                        Retry
                    </button>
                </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-[#E7E3DC] bg-white">
                {loading ? (
                    <div className="space-y-4 p-6">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="h-14 animate-pulse rounded bg-[#F1EFEA]"
                            />
                        ))}
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-12 text-center text-sm text-[#727880]">
                        No users found.
                    </div>
                ) : (
                    <>
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-[#F8F7F4] text-xs uppercase text-[#727880]">
                                    <tr>
                                        <th className="px-5 py-4">User</th>
                                        <th className="px-5 py-4">Role</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Joined</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#E7E3DC]">
                                    {filteredUsers.map((user) => {
                                        const isMe = user._id === currentUserId;

                                        return (
                                            <tr key={user._id}>
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {user.image ? (
                                                            <img
                                                                src={user.image}
                                                                alt=""
                                                                className="h-10 w-10 rounded-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCEDEF] text-[#B42332]">
                                                                <UserRound size={18} />
                                                            </div>
                                                        )}

                                                        <div>
                                                            <p className="font-medium text-[#292524]">
                                                                {user.name} {isMe && "(You)"}
                                                            </p>
                                                            <p className="text-xs text-[#727880]">
                                                                {user.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <select
                                                        value={user.role}
                                                        disabled={isMe || actionId === user._id}
                                                        onChange={(event) => {
                                                            const newRole = event.target.value;

                                                            if (
                                                                window.confirm(
                                                                    `Change ${user.name}'s role to ${newRole}?`
                                                                )
                                                            ) {
                                                                updateUser(user, {
                                                                    role: newRole,
                                                                });
                                                            }
                                                        }}
                                                        className="rounded-lg border border-[#E7E3DC] bg-white px-3 py-2 text-sm capitalize disabled:opacity-50"
                                                    >
                                                        <option value="donor">Donor</option>
                                                        <option value="volunteer">Volunteer</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${user.status === "active"
                                                                ? "bg-green-50 text-green-700"
                                                                : "bg-red-50 text-red-700"
                                                            }`}
                                                    >
                                                        {user.status}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-[#727880]">
                                                    {user.createdAt
                                                        ? new Date(user.createdAt).toLocaleDateString()
                                                        : "—"}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <button
                                                        disabled={isMe || actionId === user._id}
                                                        onClick={() => setSelectedUser(user)}
                                                        className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-40 ${user.status === "active"
                                                                ? "bg-red-50 text-red-700"
                                                                : "bg-green-50 text-green-700"
                                                            }`}
                                                    >
                                                        {user.status === "active"
                                                            ? "Block"
                                                            : "Unblock"}
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="space-y-3 p-4 md:hidden">
                            {filteredUsers.map((user) => {
                                const isMe = user._id === currentUserId;

                                return (
                                    <div
                                        key={user._id}
                                        className="rounded-xl border border-[#E7E3DC] p-4"
                                    >
                                        <div className="flex items-center gap-3">
                                            {user.image ? (
                                                <img
                                                    src={user.image}
                                                    alt=""
                                                    className="h-10 w-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCEDEF] text-[#B42332]">
                                                    <UserRound size={18} />
                                                </div>
                                            )}

                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-[#292524]">
                                                    {user.name} {isMe && "(You)"}
                                                </p>
                                                <p className="break-all text-xs text-[#727880]">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-3">
                                            <select
                                                value={user.role}
                                                disabled={isMe || actionId === user._id}
                                                onChange={(event) => {
                                                    const newRole = event.target.value;

                                                    if (
                                                        window.confirm(
                                                            `Change ${user.name}'s role to ${newRole}?`
                                                        )
                                                    ) {
                                                        updateUser(user, {
                                                            role: newRole,
                                                        });
                                                    }
                                                }}
                                                className="rounded-lg border border-[#E7E3DC] bg-white px-2 py-2 text-sm capitalize disabled:opacity-50"
                                            >
                                                <option value="donor">Donor</option>
                                                <option value="volunteer">Volunteer</option>
                                                <option value="admin">Admin</option>
                                            </select>

                                            <button
                                                disabled={isMe || actionId === user._id}
                                                onClick={() => setSelectedUser(user)}
                                                className="rounded-lg bg-[#FCEDEF] px-3 py-2 text-sm font-medium text-[#B42332] disabled:opacity-40"
                                            >
                                                {user.status === "active"
                                                    ? "Block"
                                                    : "Unblock"}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            <p className="text-sm text-[#727880]">
                Showing {filteredUsers.length} users
            </p>

            {/* Block / Unblock Confirmation Modal */}
            {selectedUser && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isUpdating
                        ) {
                            setSelectedUser(null);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="status-dialog-title"
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                    >
                        <div className="flex items-start justify-between">
                            <div
                                className={`flex h-12 w-12 items-center justify-center rounded-full ${selectedUser.status === "active"
                                        ? "bg-red-50 text-red-600"
                                        : "bg-green-50 text-green-600"
                                    }`}
                            >
                                <ShieldCheck size={23} />
                            </div>

                            <button
                                onClick={() => setSelectedUser(null)}
                                disabled={isUpdating}
                                className="rounded-lg p-2 text-[#727880] transition hover:bg-[#F8F7F4] disabled:opacity-40"
                                aria-label="Close dialog"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <h2
                            id="status-dialog-title"
                            className="mt-5 font-serif text-2xl font-semibold text-[#292524]"
                        >
                            {selectedUser.status === "active"
                                ? `Block ${selectedUser.name}?`
                                : `Unblock ${selectedUser.name}?`}
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-[#727880]">
                            {selectedUser.status === "active"
                                ? "They won't be able to create donation requests."
                                : "They'll be able to create donation requests again."}
                        </p>

                        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                disabled={isUpdating}
                                onClick={() => setSelectedUser(null)}
                                className="rounded-lg border border-[#E7E3DC] px-5 py-3 text-sm font-semibold text-[#5B6470] transition hover:bg-[#F8F7F4] disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                disabled={isUpdating}
                                onClick={handleStatusChange}
                                className={`rounded-lg px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${selectedUser.status === "active"
                                        ? "bg-[#B42332] hover:bg-[#961C29]"
                                        : "bg-green-700 hover:bg-green-800"
                                    }`}
                            >
                                {isUpdating
                                    ? "Please wait..."
                                    : selectedUser.status === "active"
                                        ? "Block user"
                                        : "Unblock user"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
