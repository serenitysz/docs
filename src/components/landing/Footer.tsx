import { Link } from "react-router-dom";
import { ArrowUp, Github, Twitter } from "lucide-react";
import serenityLogo from "@/assets/serenity-logo.png";
import meadow from "@/assets/meadow.webp";

export default function Footer() {
  return (
    <footer className="story-footer">
      <div className="meadow">
        <img src={meadow} loading="lazy" alt="" width="1922" height="818" />
        <h2>Ready for <em>takeoff?</em></h2>
        <p>Run your first check without a config file.</p>
        <a href="#quick-start" className="story-button">Install Serenity <ArrowUp /></a>
      </div>
      <div className="story-width footer-row">
        <a href="#top" className="footer-brand"><img src={serenityLogo} width="44" height="44" alt="" />Serenity</a>
        <nav aria-label="Footer">
          <Link to="/docs#getting-started">Getting started</Link>
          <Link to="/docs#cli">CLI</Link>
          <Link to="/docs#rules">Rules</Link>
          <Link to="/docs#configuration">Configuration</Link>
          <a href="https://github.com/serenitysz/serenity" aria-label="GitHub"><Github /></a>
          <a href="https://x.com/eualmeidazs" aria-label="X (Twitter) @eualmeidazs"><Twitter /></a>
        </nav>
        <small>© {new Date().getFullYear()} Serenity · MIT License</small>
      </div>
    </footer>
  );
}
