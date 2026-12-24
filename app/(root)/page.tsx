import Hero from "@/components/home/Hero";
import BloodMarquee from "@/components/home/BloodMarquee";
import NeededNow from "@/components/home/NeededNow";
import HowItWorks from "@/components/home/HowItWorks";
import QuickFind from "@/components/home/QuickFind";
import Contact from "@/components/home/Contact";
import Compatibility from "@/components/home/Compatibility";

export default function Home() {
    return (
        <>
            <Hero />
            <BloodMarquee />
            <NeededNow />
            <Compatibility />
            <HowItWorks />
            <QuickFind />
            <Contact />
        </>
    );
}