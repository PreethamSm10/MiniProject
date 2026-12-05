import * as React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Sun,
  Moon,
  ArrowRight,
} from "lucide-react";
import { useTheme } from "./useTheme";

const NAV_LINKS = [
  { href: "/", label: "Product" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Docs" },
  { href: "/blog", label: "Blog" },
];

export default function Navbar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const { isDark, toggleTheme } = useTheme();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  React.useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const navClassName = (base: string) =>
    base +
    (isScrolled
      ? " bg-paypact-bg-base/80 backdrop-blur-md border-b border-paypact-bg-border"
      : " bg-transparent");

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <nav
        className={navClassName("fixed left-0 right-0 top-0 z-[200] flex transition-all duration-300 ease-paypact")}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="container">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2 text-heading-6 text-paypact-text-primary font-bold"
              aria-label="PayPact Home"
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
                className="text-paypact-accent-primary"
              >
                <rect width="32" height="32" rx="8" fill="currentColor" />
                <path
                  d="M10 16L14 20L22 12"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="tracking-tight">PayPact</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex md:items-center md:gap-8">
              <div className="flex items-center gap-6">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`text-body-3 font-medium transition-colors duration-300 ease-paypact relative ${
                      location.pathname === link.href
                        ? "text-paypact-accent-primary"
                        : "text-paypact-text-secondary hover:text-paypact-text-primary"
                    }`}
                  >
                    {link.label}
                    {location.pathname === link.href && (
                      <span
                        className="absolute bottom-[-6px] left-0 right-0 h-0.5 bg-paypact-accent-primary rounded-full"
                      />
                    )}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-3 ml-4">
                <button
                  type="button"
                  className="p-2 rounded-sm text-paypact-text-secondary hover:text-paypact-text-primary hover:bg-paypact-bg-elevated transition-colors duration-300 ease-paypact"
                  onClick={toggleTheme}
                  aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  aria-pressed={isDark}
                >
                  {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>
                <Link to="/login" className="inline-flex min-h-10 items-center rounded-sm border border-paypact-bg-border px-3 text-sm font-semibold text-paypact-text-secondary transition-colors duration-300 ease-paypact hover:border-paypact-bg-border-hover">
                    Sign in
                </Link>
                <Link to="/signup" className="inline-flex min-h-10 items-center gap-2 rounded-sm bg-paypact-accent-primary px-3 text-sm font-semibold text-paypact-text-inverse transition-colors duration-300 ease-paypact hover:bg-paypact-accent-hover">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="md:hidden p-2 rounded-sm text-paypact-text-secondary hover:text-paypact-text-primary hover:bg-paypact-bg-elevated transition-colors duration-300 ease-paypact"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div
            id="mobile-menu"
            className="md:hidden bg-paypact-bg-base border-t border-paypact-bg-border animate-transform-opacity"
            role="dialog"
            aria-label="Mobile menu"
          >
            <div className="container py-6 space-y-4 stagger-entrance">
              {NAV_LINKS.map((link, index) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`block px-3 py-2.5 rounded-sm text-body-2 font-medium transition-colors duration-300 ease-paypact ${
                    location.pathname === link.href
                      ? "bg-paypact-accent-muted text-paypact-accent-primary"
                      : "text-paypact-text-secondary hover:text-paypact-text-primary hover:bg-paypact-bg-elevated"
                  }`}
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-paypact-bg-border space-y-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="px-3 py-1.5 rounded-sm text-sm font-semibold flex items-center gap-2"
                    onClick={toggleTheme}
                    aria-pressed={isDark}
                  >
                    {isDark ? (
                      <>
                        <Sun className="h-5 w-5" />
                        Light mode
                      </>
                    ) : (
                      <>
                        <Moon className="h-5 w-5" />
                        Dark mode
                      </>
                    )}
                  </button>
                </div>
                <Link to="/login" className="flex min-h-11 w-full items-center rounded-sm border border-paypact-bg-border px-3 py-1.5 text-sm font-semibold text-paypact-text-secondary">
                    Sign in
                </Link>
                <Link to="/signup" className="flex min-h-11 w-full items-center rounded-sm px-3 py-1.5 text-sm font-semibold text-paypact-accent-primary">
                    Get Started
                    <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}