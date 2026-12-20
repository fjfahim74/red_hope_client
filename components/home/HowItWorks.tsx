const steps = [
    {
        number: "01",
        title: "Create your profile",
        description: "Join our community and add your blood group and location.",
    },
    {
        number: "02",
        title: "Post or find a request",
        description: "Create a blood request or search for someone who needs help.",
    },
    {
        number: "03",
        title: "Donate and update",
        description: "Connect with someone, donate blood, and make a difference.",
    },
];

export default function HowItWorks() {
    return (
        <section className="bg-[#F8F7F4] py-20">
            <div className="section-container">
                <div className="mx-auto mb-14 max-w-xl text-center">
                    <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#B42332] uppercase">
                        Simple steps, meaningful impact
                    </p>

                    <h2 className="section-title">How RedHope works</h2>

                    <p className="mt-4 text-[#5B6470]">
                        Helping someone find blood should be simple. We make every step
                        easier.
                    </p>
                </div>

                <div className="grid gap-12 md:grid-cols-3">
                    {steps.map((step) => (
                        <div key={step.number} className="relative">
                            <p className="display-font text-6xl font-bold text-[#B42332]">
                                {step.number}
                            </p>

                            <h3 className="mt-4 text-xl font-bold text-[#292524]">
                                {step.title}
                            </h3>

                            <p className="mt-3 max-w-sm leading-7 text-[#5B6470]">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}