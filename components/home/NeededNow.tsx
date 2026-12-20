import Link from "next/link";

export default function NeededNow() {
    return (
        <section className="bg-white py-20">
            <div className="section-container">
                <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#B42332] uppercase">
                            Make a difference today
                        </p>

                        <h2 className="section-title">Needed now</h2>

                        <p className="mt-3 text-[#5B6470]">
                            People near you are waiting for a donor.
                        </p>
                    </div>

                    <Link
                        href="/donation-requests"
                        className="font-bold text-[#B42332] hover:underline"
                    >
                        View all requests →
                    </Link>
                </div>

                <div className="rounded-2xl border border-[#F4C6CB] bg-[#FCEDEF]/60 px-6 py-14 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl text-[#B42332]">
                        ♥
                    </div>

                    <h3 className="display-font mt-5 text-2xl font-bold text-[#292524]">
                        No urgent requests right now.
                    </h3>

                    <p className="mt-2 text-[#5B6470]">
                        Thank you for being ready. Your willingness to help matters.
                    </p>

                    <Link href="/register" className="primary-btn mt-6">
                        Become a Donor
                    </Link>
                </div>
            </div>
        </section>
    );
}