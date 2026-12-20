import Hero from "@/components/home/Hero";
import NeededNow from "@/components/home/NeededNow";
import HowItWorks from "@/components/home/HowItWorks";
import QuickFind from "@/components/home/QuickFind";
import Contact from "@/components/home/Contact";

export default function Home() {
    return (
        <>
            <Hero />
            <NeededNow />
            <HowItWorks />
            <QuickFind />
            <Contact />
        </>
    );
}