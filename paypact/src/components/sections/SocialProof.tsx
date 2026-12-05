import * as React from "react";
import { cn } from "@/lib/utils";
import { Star, Quote, Shield, Verified } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Priya Sharma",
    role: "React Developer",
    company: "ZenoPay",
    avatar: "PS",
    rating: 4.8,
    date: "2024-11-15",
    content:
      "Finally, a platform that understands freelancers. The 7-day auto-approve saved me ₹45K last month when a client ghosted. Money released automatically — no awkward conversations needed.",
    verified: true,
  },
  {
    name: "Arjun Patel",
    role: "UI/UX Designer",
    company: "Velox Labs",
    avatar: "AP",
    rating: 4.7,
    date: "2024-10-28",
    content:
      "Used to lose 15-20% to marketplace fees. PayPact's 2% flat fee means I keep ₹1.2L more per year on average. The capped revisions feature alone is worth it — clients can't scope creep anymore.",
    verified: true,
  },
  {
    name: "Sneha Reddy",
    role: "Full Stack Engineer",
    company: "Aether Finance",
    avatar: "SR",
    rating: 4.9,
    date: "2024-11-03",
    content:
      "Dispute resolution is actually fair. Had a client claim work wasn't done — uploaded my commits, timestamps, and the immutable log settled it in 6 hours. Got paid in full.",
    verified: true,
  },
  {
    name: "Karan Mehta",
    role: "Backend Developer",
    company: "Nimbus Tech",
    avatar: "KM",
    rating: 4.6,
    date: "2024-09-22",
    content:
      "The mutual termination clause gave me confidence to take on a risky project. When scope changed completely, we split the escrow 60/40 and moved on. No drama, no lawyers.",
    verified: true,
  },
];

const STATS = [
  { value: "₹12.4Cr+", label: "Protected in escrow" },
  { value: "2,400+", label: "Active freelancers" },
  { value: "94%", label: "Auto-approved on time" },
  { value: "4.8★", label: "Average rating" },
  { value: "< 6 hrs", label: "Avg dispute resolution" },
  { value: "2%", label: "Platform fee" },
];

export function SocialProof() {
  return (
    <section
      id="social-proof"
      className="section bg-paypact-bg-elevated/50"
      aria-labelledby="social-proof-heading"
    >
      <div className="container">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2
            id="social-proof-heading"
            className="text-heading-2 md:text-heading-1 text-balance mb-4 scroll-reveal"
          >
            Freelancers who got paid
          </h2>
          <p className="text-body-1 text-paypact-text-secondary text-pretty scroll-reveal" style={{ animationDelay: '100ms' }}>
            Real developers, designers, and engineers. Real money protected. Real problems solved.
          </p>
        </div>

        {/* Stats */}
        <div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16"
          role="list"
          aria-label="Platform statistics"
        >
          {STATS.map((stat, index) => (
            <div
              key={stat.label}
              className="card p-4 md:p-6 text-center scroll-reveal"
              style={{ animationDelay: `${200 + index * 50}ms` }}
              role="listitem"
            >
              <div className="text-heading-2 md:text-heading-1 font-mono text-paypact-accent-primary mb-1">
                {stat.value}
              </div>
              <div className="text-caption-1 text-paypact-text-muted">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Testimonials */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6" role="list" aria-label="Testimonials">
          {TESTIMONIALS.map((testimonial, index) => (
            <article
              key={testimonial.name}
              className="card p-6 flex flex-col scroll-reveal group"
              style={{ animationDelay: `${400 + index * 100}ms` }}
              role="listitem"
            >
              {/* Header */}
              <div className="flex items-start gap-3 mb-4">
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-full bg-paypact-accent-muted text-paypact-accent-primary flex items-center justify-center font-semibold text-sm"
                  aria-hidden="true"
                >
                  {testimonial.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-title-1 text-paypact-text-primary truncate">
                      {testimonial.name}
                    </h4>
                    {testimonial.verified && (
                      <Verified
                        className="h-4 w-4 text-paypact-accent-primary flex-shrink-0"
                        aria-label="Verified freelancer"
                      />
                    )}
                  </div>
                  <p className="text-caption-1 text-paypact-text-muted">
                    {testimonial.role} at {testimonial.company}
                  </p>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1 mb-4" role="img" aria-label={`${testimonial.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      "h-4 w-4",
                      star <= Math.floor(testimonial.rating)
                        ? "fill-paypact-accent-primary text-paypact-accent-primary"
                        : star - 0.5 <= testimonial.rating
                        ? "fill-paypact-accent-primary/50 text-paypact-accent-primary/50"
                        : "text-paypact-bg-border"
                    )}
                    aria-hidden="true"
                  />
                ))}
                <span className="text-caption-1 text-paypact-text-muted ml-1">
                  {testimonial.rating}
                </span>
              </div>

              {/* Content */}
              <blockquote className="flex-1 mb-4">
                <Quote className="h-5 w-5 text-paypact-bg-border mb-3" aria-hidden="true" />
                <p className="text-body-3 text-paypact-text-secondary text-pretty leading-relaxed">
                  {testimonial.content}
                </p>
              </blockquote>

              {/* Date */}
              <div className="flex items-center gap-2 text-caption-2 text-paypact-text-muted pt-4 border-t border-paypact-bg-border">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                <time dateTime={testimonial.date}>
                  {new Date(testimonial.date).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </time>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}