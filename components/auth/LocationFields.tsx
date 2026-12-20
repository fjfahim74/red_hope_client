"use client";

import { useEffect, useState } from "react";
import districtsJson from "@/data/districts.json";
import upazilasJson from "@/data/upazilas.json";

type LocationItem = {
    id: string;
    district_id?: string;
    name: string;
};

type LocationFieldsProps = {
    district: string;
    upazila: string;
    onDistrictChange: (value: string) => void;
    onUpazilaChange: (value: string) => void;
    disabled?: boolean;
};

const districts = (
    districtsJson as unknown as { data: LocationItem[] }[]
)[2].data;

const upazilas = (
    upazilasJson as unknown as { data: LocationItem[] }[]
)[2].data;

export default function LocationFields({
    district,
    upazila,
    onDistrictChange,
    onUpazilaChange,
    disabled = false,
}: LocationFieldsProps) {
    const [districtQuery, setDistrictQuery] = useState(district);
    const [upazilaQuery, setUpazilaQuery] = useState(upazila);
    const [showDistricts, setShowDistricts] = useState(false);
    const [showUpazilas, setShowUpazilas] = useState(false);
    useEffect(() => {
        if (disabled) {
            setDistrictQuery(district);
            setUpazilaQuery(upazila);
        }
    }, [district, upazila, disabled]);

    const selectedDistrict = districts.find(
        (item) => item.name === district
    );

    const filteredDistricts = districts.filter((item) =>
        item.name.toLowerCase().includes(districtQuery.toLowerCase())
    );

    const filteredUpazilas = upazilas.filter(
        (item) =>
            item.district_id === selectedDistrict?.id &&
            item.name.toLowerCase().includes(upazilaQuery.toLowerCase())
    );

    const handleDistrictInput = (value: string) => {
        setDistrictQuery(value);
        onDistrictChange("");
        onUpazilaChange("");
        setUpazilaQuery("");
        setShowDistricts(true);
    };

    const handleDistrictSelect = (item: LocationItem) => {
        setDistrictQuery(item.name);
        onDistrictChange(item.name);
        onUpazilaChange("");
        setUpazilaQuery("");
        setShowDistricts(false);
    };

    const handleUpazilaSelect = (item: LocationItem) => {
        setUpazilaQuery(item.name);
        onUpazilaChange(item.name);
        setShowUpazilas(false);
    };

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="relative">
                <label className="mb-2 block text-sm font-medium text-[#292524]">
                    District <span className="text-[#B42332]">*</span>
                </label>

                <input
                    type="text"
                    value={districtQuery}
                    onChange={(event) =>
                        handleDistrictInput(event.target.value)
                    }
                    onFocus={() => setShowDistricts(true)}
                    onBlur={() =>
                        setTimeout(() => setShowDistricts(false), 150)
                    }
                    placeholder="Search district"
                    disabled={disabled}
                    autoComplete="off"
                    className="w-full rounded-lg border border-[#D6D3D1] bg-white px-4 py-3 text-sm text-[#20252B] outline-none transition focus:border-[#B42332] focus:ring-2 focus:ring-[#B42332]/10 disabled:bg-[#F1EFEA]"
                />

                {showDistricts && !disabled && (
                    <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-[#E7E5E4] bg-white p-1 shadow-lg">
                        {filteredDistricts.length > 0 ? (
                            filteredDistricts.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onMouseDown={() =>
                                        handleDistrictSelect(item)
                                    }
                                    className="w-full rounded-md px-3 py-2 text-left text-sm text-[#292524] hover:bg-[#FCEDEF] hover:text-[#B42332]"
                                >
                                    {item.name}
                                </button>
                            ))
                        ) : (
                            <p className="px-3 py-2 text-sm text-gray-500">
                                No district found.
                            </p>
                        )}
                    </div>
                )}
            </div>

            <div className="relative">
                <label className="mb-2 block text-sm font-medium text-[#292524]">
                    Upazila <span className="text-[#B42332]">*</span>
                </label>

                <input
                    type="text"
                    value={upazilaQuery}
                    onChange={(event) => {
                        setUpazilaQuery(event.target.value);
                        onUpazilaChange("");
                        setShowUpazilas(true);
                    }}
                    onFocus={() => setShowUpazilas(true)}
                    onBlur={() =>
                        setTimeout(() => setShowUpazilas(false), 150)
                    }
                    placeholder={
                        district ? "Search upazila" : "Select district first"
                    }
                    disabled={!district || disabled}
                    autoComplete="off"
                    className="w-full rounded-lg border border-[#D6D3D1] bg-white px-4 py-3 text-sm text-[#20252B] outline-none transition focus:border-[#B42332] focus:ring-2 focus:ring-[#B42332]/10 disabled:cursor-not-allowed disabled:bg-[#F1EFEA]"
                />

                {showUpazilas && district && !disabled && (
                    <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-[#E7E5E4] bg-white p-1 shadow-lg">
                        {filteredUpazilas.length > 0 ? (
                            filteredUpazilas.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onMouseDown={() =>
                                        handleUpazilaSelect(item)
                                    }
                                    className="w-full rounded-md px-3 py-2 text-left text-sm text-[#292524] hover:bg-[#FCEDEF] hover:text-[#B42332]"
                                >
                                    {item.name}
                                </button>
                            ))
                        ) : (
                            <p className="px-3 py-2 text-sm text-gray-500">
                                No upazila found.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}