import { Link } from "react-router-dom";
import { Mail } from "lucide-react";

const FOOTER_LINKS = {
  product: [
    { label: "Escrow", href: "/escrow" },
    { label: "Disputes", href: "/disputes" },
    { label: "Integrations", href: "/integrations" },
    { label: "Changelog", href: "/changelog" },
    { label: "Roadmap", href: "/roadmap" },
  ],
  company: [
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Careers", href: "/careers" },
    { label: "Press", href: "/press" },
    { label: "Contact", href: "/contact" },
  ],
  resources: [
    { label: "Documentation", href: "/docs" },
    { label: "API Reference", href: "/docs/api" },
    { label: "Guides", href: "/guides" },
    { label: "Community", href: "/community" },
    { label: "Status", href: "/status" },
  ],
  legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
    { label: "Security", href: "/security" },
    { label: "Cookies", href: "/cookies" },
  ],
};

const SOCIAL_LINKS = [
  { icon: Mail, href: "mailto:hello@paypact.in", label: "Email" },
];

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="bg-paypact-bg-base border-t border-paypact-bg-border" role="contentinfo">
      <div className="container py-16 md:py-24">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 md:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-2 space-y-6">
            <Link to="/" className="flex items-center gap-2 text-heading-5 text-paypact-text-primary font-bold" aria-label="PayPact Home">
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="text-paypact-accent-primary">
                <rect width="32" height="32" rx="8" fill="currentColor" />
                <path d="M10 16L14 20L22 12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="tracking-tight">PayPact</span>
            </Link>
            <p className="text-body-3 text-paypact-text-muted max-w-xs text-pretty">
              Milestone-based project agreements for clients and freelancers.
            </p>
            <div className="flex items-center gap-4">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="text-paypact-text-muted hover:text-paypact-accent-primary transition-colors duration-300 ease-paypact"
                  aria-label={social.label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <social.icon className="h-5 w-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <nav aria-label="Product links">
            <h3 className="text-title-1 text-paypact-text-primary mb-4">Product</h3>
            <ul className="space-y-3" role="list">
              {FOOTER_LINKS.product.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-body-3 text-paypact-text-secondary hover:text-paypact-accent-primary transition-colors duration-300 ease-paypact"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company */}
          <nav aria-label="Company links">
            <h3 className="text-title-1 text-paypact-text-primary mb-4">Company</h3>
            <ul className="space-y-3" role="list">
              {FOOTER_LINKS.company.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-body-3 text-paypact-text-secondary hover:text-paypact-accent-primary transition-colors duration-300 ease-paypact"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Resources */}
          <nav aria-label="Resources links">
            <h3 className="text-title-1 text-paypact-text-primary mb-4">Resources</h3>
            <ul className="space-y-3" role="list">
              {FOOTER_LINKS.resources.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-body-3 text-paypact-text-secondary hover:text-paypact-accent-primary transition-colors duration-300 ease-paypact"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Legal */}
          <nav aria-label="Legal links">
            <h3 className="text-title-1 text-paypact-text-primary mb-4">Legal</h3>
            <ul className="space-y-3" role="list">
              {FOOTER_LINKS.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-body-3 text-paypact-text-secondary hover:text-paypact-accent-primary transition-colors duration-300 ease-paypact"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-paypact-bg-border pt-6 text-caption-1 text-paypact-text-muted">
          <span>© {CURRENT_YEAR} PayPact</span>
          <span>Milestone-based project payments</span>
        </div>
      </div>
    </footer>
  );
}