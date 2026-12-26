import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Github, Menu, X, Twitter } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import serenityLogo from "@/assets/serenity-logo.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isDocsPage = location.pathname.startsWith("/docs");
  const isHome = location.pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  const [hidden, setHidden] = useState(false);
  const [tint, setTint] = useState("transparent");

  useEffect(() => {
    let previous = Math.max(0, window.scrollY);
    setScrolled(previous > 24);
    setHidden(false);

    // the landing bar takes the color of the section under it
    const readTint = () => {
      const under = [...document.querySelectorAll<HTMLElement>("[data-nav-tint]")].find(section => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= 40 && bottom > 40;
      });
      const color = under?.dataset.navTint ?? "#fffdf6";
      setTint(color);
      return color;
    };
    readTint();

    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const overHero = readTint() === "transparent";
      setScrolled(y > 24);
      if (overHero && y > 24) {
        // no surface to separate the bar from the hero copy, so it waits for the top of the page
        setHidden(true);
        previous = y;
        return;
      }
      if (y > 88 && Math.abs(y - previous) < 6) return;
      setHidden(y > 88 && y > previous);
      previous = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [location.pathname]);

  const linkClass = isHome
    ? "text-[#182f49] hover:text-blue-800"
    : "text-muted-foreground hover:text-foreground";

  return (
    <header
      onFocusCapture={() => setHidden(false)}
      style={isHome ? { "--nav-tint": tint } as CSSProperties : undefined}
      className={`fixed top-0 left-0 right-0 z-50 transition-[transform,background-color] duration-200 motion-reduce:transition-none ${hidden && !isOpen ? "-translate-y-full" : ""} ${
        isHome
          ? `flight-nav text-[#182f49] ${scrolled ? "flight-nav-scrolled" : ""} ${hidden ? "flight-nav-hidden" : ""} ${isOpen ? "flight-nav-open" : ""}`
          : "border-b border-border/50 bg-background/80 backdrop-blur-lg"
      }`}
    >
      <div className="container px-4">
        <nav className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" onClick={() => { setIsOpen(false); window.scrollTo(0, 0); }} className="flex items-center gap-2">
            <img src={serenityLogo} alt="" className="w-10 h-10 rounded object-contain" />
            <span className="font-bold text-xl">Serenity</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/docs"
              className={`text-sm font-medium transition-colors ${
                isDocsPage ? "text-foreground" : linkClass
              }`}
            >
              Docs
            </Link>
            <Link
              to="/docs/rules"
              className={`text-sm font-medium transition-colors ${linkClass}`}
            >
              Rules
            </Link>
            <a
              aria-label="GitHub"
              href="https://github.com/serenitysz/serenity"
              target="_blank"
              rel="noopener noreferrer"
              className={`transition-colors ${linkClass}`}
            >
              <Github className="h-5 w-5" />
            </a>
            <a
              aria-label="X (Twitter) @eualmeidazs"
              href="https://x.com/eualmeidazs"
              target="_blank"
              rel="noopener noreferrer"
              className={`transition-colors ${linkClass}`}
            >
              <Twitter className="h-5 w-5" />
            </a>
            <Button
              asChild
              size="sm"
              className={
                isHome
                  ? "rounded-xl border-2 border-[#182f49] bg-[#182f49] px-4 font-bold text-white hover:bg-[#264868]"
                  : "bg-gradient-to-r from-primary to-accent hover:opacity-90 border-0 text-white font-semibold"
              }
            >
              <Link to="/docs">Get Started</Link>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </nav>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            <div className="flex flex-col gap-4">
              <Link
                to="/docs"
                className={`text-sm font-medium ${linkClass}`}
                onClick={() => setIsOpen(false)}
              >
                Docs
              </Link>
              <Link
                to="/docs/rules"
                className={`text-sm font-medium ${linkClass}`}
                onClick={() => setIsOpen(false)}
              >
                Rules
              </Link>
              <a
                href="https://github.com/serenitysz/serenity"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-sm font-medium ${linkClass} flex items-center gap-2`}
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
              <a
                href="https://x.com/eualmeidazs"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-sm font-medium ${linkClass} flex items-center gap-2`}
                onClick={() => setIsOpen(false)}
              >
                <Twitter className="h-4 w-4" />
                @eualmeidazs
              </a>
              <Button asChild size="sm" className={isHome ? "w-fit rounded-xl bg-[#182f49] text-white hover:bg-[#264868]" : "bg-gradient-to-r from-primary to-accent hover:opacity-90 w-fit text-white font-semibold"}>
                <Link to="/docs" onClick={() => setIsOpen(false)}>
                  Get Started
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;