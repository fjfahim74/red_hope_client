import Link from "next/link";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
import { Search } from "lucide-react";

export default function QuickFind() {
    return (
        <section className="bg-[#292524] py-20">
            <div className="section-container text-center">
                <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#F08A93] uppercase">
                    Every blood group matters
                </p>

                <h2 className="display-font text-3xl font-bold text-white sm:text-4xl">
                    Know the blood group you need?
                </h2>

                <p className="mt-4 text-[#E7E3DC]">
                    Choose a blood group and find potential donors.
                </p>

                <div className="mx-auto mt-10 grid max-w-3xl grid-cols-4 gap-3 sm:gap-5">
                    {bloodGroups.map((group) => (
                        <Link
                            key={group}
                            href={`/search?bloodGroup=${encodeURIComponent(group)}`}
                            className="display-font flex aspect-square items-center justify-center rounded-xl border border-[#F4C6CB] bg-[#FCEDEF] text-2xl font-bold text-[#B42332] transition hover:bg-white sm:aspect-auto sm:h-20 sm:text-3xl"
                        >
                            {group}
                        </Link>
                    ))}
                </div>

                <Link href="/search" className="primary-btn mt-9">
                    <Search className="mr-2 h-4 w-4" />
                    Search Donors
                </Link>
            </div>
        </section>
    );
}