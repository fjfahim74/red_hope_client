
const messages = [
    "Every blood group matters",
    "Be someone's reason to hope",
    "One community, countless acts of kindness",
    "Give blood. Give hope.",
];

export default function BloodMarquee() {
    return (
        <section
            aria-label="RedHope community message"
            className="overflow-hidden border-y border-[#F4C6CB] bg-[#FCEDEF] py-4"
        >
            <p className="sr-only">
                Every blood group matters. Be someone's reason to hope.
                One community, countless acts of kindness. Give blood. Give hope.
            </p>

            <div className="redhope-marquee-track" aria-hidden="true">
                {[0, 1].map((group) => (
                    <div className="redhope-marquee-group" key={group}>
                        {messages.map((message, index) => (
                            <span
                                key={index}
                                className="inline-flex shrink-0 items-center gap-8 px-5 text-sm font-bold tracking-wide text-[#B42332] sm:text-base"
                            >
                                {message}
                                <span className="text-[#B42332]/50">✦</span>
                            </span>
                        ))}
                    </div>
                ))}
            </div>
        </section>
    );
}
