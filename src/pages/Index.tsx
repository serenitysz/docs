import Capabilities from "@/components/landing/Capabilities";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import Configuration from "@/components/landing/Configuration";
import Comparison from "@/components/landing/Comparison";
import CISetup from "@/components/landing/CISetup";
import HowItWorks from "@/components/landing/HowItWorks";
import TerminalOutput from "@/components/landing/TerminalOutput";
import FAQ from "@/components/landing/FAQ";
import "@/components/landing/story.css";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/layout/Navbar";

const Index = () => {
  return (
    <div className="landing" id="top">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Capabilities />
        <TerminalOutput />
        <Configuration />
        <CISetup />
        <Comparison />
        <HowItWorks />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
