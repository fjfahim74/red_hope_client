
"use client";

import { useEffect, useState } from "react";
import {
    Search,
    MapPin,
    Droplet,
    Users,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";
import { donorService, type Donor } from "@/services/donor.service";
import districtsData from "@/data/districts.json";
import upazilasData from "@/data/upazilas.json";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

type District = {
    id: string;
    name: string;
};

type Upazila = {
    id: string;
    district_id: string;
    name: string;
};

type LocationTable<T> = {
    type?: string;
    data?: T[];
};

const districts = (
    districtsData as unknown as LocationTable<District>[]
).find((item) => item.type === "table")?.data ?? [];

const upazilas = (
    upazilasData as unknown as LocationTable<Upazila>[]
).find((item) => item.type === "table")?.data ?? [];

export default function SearchDonorsPage() {
    const [bloodGroup, setBloodGroup] = useState("");
    const [district, setDistrict] = useState("");
    const [upazila, setUpazila] = useState("");

    const [donors, setDonors] = useState<Donor[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [error, setError] = useState("");

    const filteredUpazilas = upazilas.filter(
        (item) => item.district_id === districts.find(
            (districtItem) => districtItem.name === district
        )?.id
    );

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const group = params.get("bloodGroup");

        if (group && bloodGroups.includes(group)) {
            setBloodGroup(group);
        }
    }, []);

    const handleSearch = async (event: React.FormEvent) => {
        event.preventDefault();

        if (!bloodGroup || !district) {
            setError("Please select a blood group and district.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSearched(true);
            setDonors([]);

            const result = await donorService.searchDonors({
                bloodGroup,
                district,
                upazila,
            });

            setDonors(result);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to search donors. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#F8F7F4]">
            {/* Page heading */}
            <section className="border-b border-[#E7E3DC] bg-white">
                <div className="section-container py-14 text-center sm:py-20">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCEDEF] text-[#B42332]">
                        <Droplet size={28} />
                    </div>

                    <p className="mb-3 text-sm font-bold uppercase tracking-[0.15em] text-[#B42332]">
                        Find your match
                    </p>

                    <h1 className="display-font text-3xl font-bold text-[#292524] sm:text-5xl">
                        Search for blood donors
                    </h1>

                    <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#5B6470] sm:text-base">
                        Search our donor community by blood group and location.
                        Someone nearby may be ready to help.
                    </p>
                </div>
            </section>

            {/* Search form */}
            <section className="section-container py-12 sm:py-16">
                <form
                    onSubmit={handleSearch}
                    className="rounded-2xl border border-[#E7E3DC] bg-white p-5 sm:p-8"
                >
                    <div className="mb-7">
                        <h2 className="display-font text-2xl font-bold text-[#292524]">
                            Find available donors
                        </h2>

                        <p className="mt-2 text-sm text-[#5B6470]">
                            Choose your required blood group and location.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">
                        {/* Blood group */}
                        <div>
                            <label
                                htmlFor="bloodGroup"
                                className="mb-2 block text-sm font-semibold text-[#292524]"
                            >
                                Blood Group <span className="text-[#B42332]">*</span>
                            </label>

                            <select
                                id="bloodGroup"
                                value={bloodGroup}
                                onChange={(event) => setBloodGroup(event.target.value)}
                                className="form-input"
                                required
                            >
                                <option value="">Select blood group</option>

                                {bloodGroups.map((group) => (
                                    <option key={group} value={group}>
                                        {group}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* District */}
                        <div>
                            <label
                                htmlFor="district"
                                className="mb-2 block text-sm font-semibold text-[#292524]"
                            >
                                District <span className="text-[#B42332]">*</span>
                            </label>

                            <select
                                id="district"
                                value={district}
                                onChange={(event) => {
                                    setDistrict(event.target.value);
                                    setUpazila("");
                                }}
                                className="form-input"
                                required
                            >
                                <option value="">Select district</option>

                                {districts.map((item) => (
                                    <option key={item.id} value={item.name}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Upazila */}
                        <div>
                            <label
                                htmlFor="upazila"
                                className="mb-2 block text-sm font-semibold text-[#292524]"
                            >
                                Upazila
                                <span className="ml-1 text-xs font-normal text-[#5B6470]">
                                    (Optional)
                                </span>
                            </label>

                            <select
                                id="upazila"
                                value={upazila}
                                onChange={(event) => setUpazila(event.target.value)}
                                disabled={!district}
                                className="form-input disabled:cursor-not-allowed disabled:bg-[#F1EFEA] disabled:text-[#727880]"
                            >
                                <option value="">
                                    {district
                                        ? "All upazilas"
                                        : "Select district first"}
                                </option>

                                {filteredUpazilas.map((item) => (
                                    <option key={item.id} value={item.name}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {error && !loading && !searched && (
                        <p className="mt-4 flex items-center gap-2 text-sm text-[#B42332]">
                            <AlertCircle size={16} />
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="primary-btn mt-7 w-full gap-2 sm:w-auto"
                    >
                        {loading ? (
                            <>
                                <LoaderCircle size={18} className="animate-spin" />
                                Searching...
                            </>
                        ) : (
                            <>
                                <Search size={18} />
                                Search Donors
                            </>
                        )}
                    </button>
                </form>

                {/* Search results */}
                {searched && (
                    <section className="mt-12">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="display-font text-2xl font-bold text-[#292524]">
                                    Search Results
                                </h2>

                                <p className="mt-1 text-sm text-[#5B6470]">
                                    {bloodGroup} donors in {district}
                                    {upazila ? `, ${upazila}` : ""}
                                </p>
                            </div>

                            {!loading && !error && (
                                <span className="rounded-full border border-[#F4C6CB] bg-[#FCEDEF] px-4 py-2 text-sm font-semibold text-[#B42332]">
                                    {donors.length} donor{donors.length !== 1 ? "s" : ""} found
                                </span>
                            )}
                        </div>

                        {loading ? (
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {[1, 2, 3].map((item) => (
                                    <div
                                        key={item}
                                        className="h-48 animate-pulse rounded-2xl border border-[#E7E3DC] bg-white"
                                    />
                                ))}
                            </div>
                        ) : error ? (
                            <div className="rounded-2xl border border-[#F4C6CB] bg-white p-8 text-center">
                                <AlertCircle
                                    size={32}
                                    className="mx-auto text-[#B42332]"
                                />

                                <h3 className="mt-4 font-semibold text-[#292524]">
                                    Search failed
                                </h3>

                                <p className="mt-2 text-sm text-[#5B6470]">
                                    {error}
                                </p>

                                <button
                                    onClick={() => setSearched(false)}
                                    className="outline-btn mt-5"
                                >
                                    Try another search
                                </button>
                            </div>
                        ) : donors.length === 0 ? (
                            <div className="rounded-2xl border border-[#E7E3DC] bg-white px-6 py-14 text-center">
                                <Users
                                    size={38}
                                    className="mx-auto text-[#B42332]"
                                />

                                <h3 className="display-font mt-5 text-xl font-bold text-[#292524]">
                                    No donors found
                                </h3>

                                <p className="mt-2 text-sm text-[#5B6470]">
                                    We couldn't find active donors matching your
                                    selected location and blood group.
                                </p>

                                <button
                                    onClick={() => {
                                        setDistrict("");
                                        setUpazila("");
                                        setBloodGroup("");
                                        setSearched(false);
                                        setError("");
                                    }}
                                    className="outline-btn mt-6"
                                >
                                    Clear search
                                </button>
                            </div>
                        ) : (
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {donors.map((donor) => (
                                    <article
                                        key={donor._id}
                                        className="rounded-2xl border border-[#E7E3DC] bg-white p-6 transition hover:border-[#D6D0C7] hover:shadow-sm"
                                    >
                                        <div className="flex items-center gap-4">
                                            {donor.image ? (
                                                <img
                                                    src={donor.image}
                                                    alt={donor.name}
                                                    className="h-14 w-14 rounded-full border border-[#E7E3DC] object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#F4C6CB] bg-[#FCEDEF] text-xl font-bold text-[#B42332]">
                                                    {donor.name?.charAt(0).toUpperCase() || "D"}
                                                </div>
                                            )}

                                            <div className="min-w-0">
                                                <h3 className="truncate font-semibold text-[#292524]">
                                                    {donor.name}
                                                </h3>

                                                <p className="mt-1 text-xs text-[#5B6470]">
                                                    Blood donor
                                                </p>
                                            </div>

                                            <div className="display-font ml-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#F4C6CB] bg-[#FCEDEF] text-lg font-bold text-[#B42332]">
                                                {donor.bloodGroup}
                                            </div>
                                        </div>

                                        <div className="mt-6 space-y-3 border-t border-[#E7E3DC] pt-5 text-sm text-[#5B6470]">
                                            <p className="flex items-center gap-2">
                                                <MapPin
                                                    size={16}
                                                    className="shrink-0 text-[#B42332]"
                                                />
                                                {donor.district}
                                            </p>

                                            <p className="flex items-center gap-2">
                                                <MapPin
                                                    size={16}
                                                    className="shrink-0 text-[#B42332]"
                                                />
                                                {donor.upazila || "Upazila not provided"}
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </section>
        </main>
    );
}
