import { Link } from "react-router-dom";
import { Github, Terminal } from "lucide-react";
import AgentSetup from "./AgentSetup";
import scarf from "@/assets/scarf.webp";
import aviator from "@/assets/aviator.webp";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
import "./flight.css";

const Hero = () => {
  return (
    <section className="flight-hero" data-nav-tint="transparent" aria-labelledby="hero-title">
      <div className="flight-scene" aria-hidden="true">
        <div className="pilot pilot-left">
          <svg viewBox="0 0 250 130">
            <path d="M0 0C64 149 184 139 164 77C150 36 84 90 143 111Q190 128 250 54" />
          </svg>
          <img src={scarf} alt="" width="960" height="686" />
        </div>
        <div className="pilot pilot-right">
          <svg viewBox="0 0 250 130">
            <path d="M0 79C24 18 89 5 106 52C126 106 42 112 75 53Q118 -9 250 42" />
          </svg>
          <img src={aviator} alt="" width="960" height="686" />
        </div>
      </div>

      <div className="flight-copy">
        <h1 id="hero-title">
          A{" "}
          <span>
            friendlier
            <svg viewBox="0 0 340 38" aria-hidden="true">
              <path fill="#ffda57" d="M3 20Q108 -4 324 7L318 11L339 16L326 20L332 25Q168 16 8 35L14 30L1 29Z" />
            </svg>
          </span>{" "}
          way to<br /> lint your Go code.
        </h1>
        <p className="flight-description">
          Serenity catches common Go mistakes, shows you why they matter,
          and applies <strong>safe fixes</strong> in one command.
        </p>
        <div className="flight-actions">
          <a className="story-button" href="#quick-start"><Terminal aria-hidden="true" /> Install Serenity</a>
          <AgentSetup />
        </div>
        <div className="flight-links">
          <a href="https://github.com/serenitysz/serenity" target="_blank" rel="noopener noreferrer">
            <Github size={16} /> Star on GitHub
          </a>
          <span aria-hidden="true">·</span>
          <Link to="/docs">Read the docs</Link>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <a href="#examples">See examples ↓</a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
