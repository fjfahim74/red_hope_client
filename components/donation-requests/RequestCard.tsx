
import Link from "next/link";
import type { DonationRequest } from "@/services/donationRequest.service";
import { ArrowRight, CalendarDays, Clock3, MapPin } from "lucide-react";

interface RequestCardProps {
    request: DonationRequest;
}

export default function RequestCard({ request }: RequestCardProps) {
    const formattedDate = new Date(
        `${request.donationDate}T00:00:00`
    ).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    const [hours, minutes] = request.donationTime.split(":");
    const formattedTime = new Date(
        2000,
        0,
        1,
        Number(hours),
        Number(minutes)
    ).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });

    return (
        <article className="flex h-full flex-col rounded-2xl border border-[#E7E3DC] bg-white p-5 transition hover:border-[#D6D0C7] hover:shadow-sm">
            <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#F4C6CB] bg-[#FCEDEF] font-serif text-xl font-bold text-[#B42332]">
                    {request.bloodGroup}
                </div>

                <div className="min-w-0">
                    <h3 className="truncate font-semibold text-[#292524]">
                        {request.recipientName}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-sm text-[#5B6470]">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {request.recipientUpazila}, {request.recipientDistrict}
                    </p>
                </div>
            </div>

            <div className="my-5 border-t border-[#E7E3DC]" />

            <div className="my-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#5B6470]">
                <p className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" />
                    {formattedDate}
                </p>

                <p className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4" />
                    {formattedTime}
                </p>
            </div>

            <Link
                href={`/donation-requests/${request._id}`}
                className="mt-auto flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#D6D0C7] text-sm font-semibold text-[#292524] transition hover:border-[#B42332] hover:bg-[#FCEDEF] hover:text-[#B42332]"
            >
                View Details
                <ArrowRight className="h-4 w-4" />
            </Link>
        </article>
    );
}
