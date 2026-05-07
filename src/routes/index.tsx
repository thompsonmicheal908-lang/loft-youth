import { createFileRoute, Link } from "@tanstack/react-router";
import heroImage from "@/assets/hero-loft.jpg";
import gallery1 from "@/assets/gallery-1.jpg";
import gallery2 from "@/assets/gallery-2.jpg";
import gallery3 from "@/assets/gallery-3.jpg";
import { Button } from "@/components/ui/button";
import { Heart, Home, Phone, MapPin, Clock, Users, Shield, HandHeart, ArrowRight, Menu, MessageCircle } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Loft — Safe Shelter for Walla Walla Youth" },
      {
        name: "description",
        content:
          "The Loft is a 24/7 emergency shelter in Walla Walla, WA supporting youth ages 12–17 facing homelessness with safety, case management, and family reconciliation.",
      },
      { property: "og:title", content: "The Loft — Safe Shelter for Walla Walla Youth" },
      {
        property: "og:description",
        content: "A safe, supportive place for youth ages 12–17 during times of crisis.",
      },
      { property: "og:image", content: "/og-loft.jpg" },
    ],
  }),
  component: Index,
});

function Index() {
  const services = [
    { icon: Shield, title: "Emergency Shelter", desc: "Immediate, safe overnight refuge for youth in crisis — open 24 hours, every day." },
    { icon: Users, title: "Case Management", desc: "One-on-one support to help youth navigate their situation and plan next steps." },
    { icon: Home, title: "Permanency Planning", desc: "Working toward stable, long-term housing solutions tailored to each youth." },
    { icon: HandHeart, title: "Family Reconciliation", desc: "Mediation and support to help rebuild family relationships when possible." },
    { icon: Heart, title: "Community Resources", desc: "Connecting youth to education, healthcare, and local support networks." },
    { icon: Clock, title: "Always Open", desc: "Crisis doesn't wait. Neither do we — staff on-site around the clock." },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="absolute top-0 left-0 right-0 z-20">
        <div className="container mx-auto flex items-center justify-between px-6 py-6">
          <div className="flex items-center gap-2 text-primary-foreground">
            <Home className="h-6 w-6" />
            <span className="text-xl font-semibold tracking-tight">The Loft</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="tel:+15098760130"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-primary-foreground/95 px-5 py-2 text-sm font-medium text-primary shadow-md hover:bg-primary-foreground"
            >
              <Phone className="h-4 w-4" /> (509) 876-0130
            </a>
            <Sheet>
              <SheetTrigger asChild>
                <button
                  aria-label="Open menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground backdrop-blur hover:bg-primary-foreground/20 transition"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[85vw] sm:w-96">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Home className="h-5 w-5 text-primary" /> The Loft
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-8 flex flex-col gap-1 px-1">
                  <a href="#mission" className="rounded-lg px-4 py-3 text-base font-medium text-foreground hover:bg-muted transition">Our Mission</a>
                  <Link to="/gallery" className="rounded-lg px-4 py-3 text-base font-medium text-foreground hover:bg-muted transition">Gallery</Link>
                  <a href="#contact" className="rounded-lg px-4 py-3 text-base font-medium text-foreground hover:bg-muted transition">Contact</a>
                </nav>
                <div className="mt-8 space-y-3 border-t border-border pt-6 px-1">
                  <Link
                    to="/donate"
                    className="flex items-center gap-3 rounded-lg bg-[image:var(--gradient-warm)] px-4 py-3 text-primary-foreground shadow-[var(--shadow-warm)]"
                  >
                    <Heart className="h-4 w-4" /> Donate
                  </Link>
                  <a href="https://maps.google.com/?q=534+S+3rd+Ave,+Walla+Walla,+WA+99362" target="_blank" rel="noreferrer" className="flex items-start gap-3 px-4 py-2 text-sm text-muted-foreground hover:text-primary">
                    <MapPin className="h-4 w-4 mt-0.5" /> 534 S 3rd Ave<br/>Walla Walla, WA 99362
                  </a>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <img
          src={heroImage}
          alt="Warm, welcoming common room at The Loft youth shelter"
          width={1920}
          height={1080}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/70 via-foreground/50 to-foreground/80" />
        <div className="relative container mx-auto px-6 pt-40 pb-28 md:pt-48 md:pb-36">
          <div className="max-w-3xl text-primary-foreground">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-4 py-1.5 text-xs font-medium uppercase tracking-wider backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-accent" /> Open 24 hours · Walla Walla, WA
            </span>
            <h1 className="mt-6 text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight">
              A safe place to land,<br/>when there's nowhere else to go.
            </h1>
            <p className="mt-6 text-lg md:text-xl text-primary-foreground/85 max-w-2xl leading-relaxed">
              The Loft supports youth ages 12–17 experiencing homelessness or housing instability —
              offering shelter, care, and a path forward during times of crisis.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button asChild size="lg" className="rounded-full px-7 h-12 text-base shadow-[var(--shadow-warm)] bg-[image:var(--gradient-warm)] hover:opacity-95 border-0">
                <a href="tel:+15098760130">
                  <Phone className="h-4 w-4" /> Get Help Now
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-7 h-12 text-base bg-primary-foreground/10 border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground hover:text-primary backdrop-blur">
                <a href="#support">
                  Support Our Youth <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section id="mission" className="py-24 md:py-32">
        <div className="container mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Our Mission</p>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight leading-tight">
              Every young person deserves shelter, stability, and someone in their corner.
            </h2>
          </div>
          <div className="space-y-5 text-lg text-muted-foreground leading-relaxed">
            <p>
              The Loft is a youth emergency shelter operated by Catholic Charities of Eastern
              Washington. We open our doors to youth ages 12–17 who are facing homelessness,
              housing instability, or family crisis.
            </p>
            <p>
              Beyond a warm bed and a hot meal, we offer compassionate case management,
              permanency planning, and family reconciliation — working alongside each young
              person to find a stable path forward.
            </p>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="relative py-24 md:py-28 bg-[image:var(--gradient-soft)] overflow-hidden">
        {/* Decorative animated blobs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[image:var(--gradient-warm)] opacity-20 blur-3xl animate-float" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-accent/30 blur-3xl animate-float" style={{ animationDelay: "1.5s" }} />
        <div className="relative container mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">What We Offer</p>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight">
              Whole-person support, around the clock.
            </h2>
          </div>
          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={title}
                className="group rounded-2xl bg-card p-8 shadow-[var(--shadow-soft)] border border-border/50 hover:shadow-[var(--shadow-warm)] hover:-translate-y-1 transition-all duration-300 animate-rise"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[image:var(--gradient-warm)] text-primary-foreground transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-6 text-xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20">
        <div className="container mx-auto px-6 grid sm:grid-cols-3 gap-8 text-center">
          {[
            { n: "12–17", l: "Ages we serve" },
            { n: "24/7", l: "Always open, always staffed" },
            { n: "100%", l: "Confidential & free" },
          ].map((s) => (
            <div key={s.l} className="rounded-3xl border border-border bg-card p-10">
              <div className="text-5xl md:text-6xl font-bold tracking-tight bg-[image:var(--gradient-warm)] bg-clip-text text-transparent">{s.n}</div>
              <div className="mt-3 text-muted-foreground font-medium">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA / Support */}
      <section id="support" className="py-24 md:py-32">
        <div className="container mx-auto px-6">
          <div className="relative overflow-hidden rounded-3xl bg-[image:var(--gradient-warm)] px-8 py-20 md:px-20 md:py-28 text-primary-foreground shadow-[var(--shadow-warm)]">
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
                Help us keep the lights on for a young person tonight.
              </h2>
              <p className="mt-6 text-lg text-primary-foreground/90 leading-relaxed">
                Your support — through donations, volunteering, or spreading the word — keeps
                our doors open and our youth safe.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Button asChild size="lg" className="rounded-full px-7 h-12 bg-primary-foreground text-primary hover:bg-primary-foreground/90 border-0">
                  <Link to="/donate">
                    Donate <Heart className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-full px-7 h-12 bg-transparent border-primary-foreground/60 text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                  <a href="https://www.cceasternwa.org" target="_blank" rel="noreferrer">
                    Volunteer
                  </a>
                </Button>
              </div>
            </div>
            <div className="absolute -right-20 -bottom-20 h-80 w-80 rounded-full bg-primary-foreground/10 blur-3xl" />
            <div className="absolute -right-10 -top-10 h-60 w-60 rounded-full bg-accent/30 blur-3xl" />
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="py-24 md:py-28 bg-[image:var(--gradient-soft)]">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Gallery</p>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight">
              Moments from our community.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Glimpses of joy, connection, and the everyday belonging we work to create for youth in our care.
            </p>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[gallery1, gallery2, gallery3].map((src, i) => (
              <div
                key={i}
                className={`group relative overflow-hidden rounded-2xl shadow-[var(--shadow-soft)] ${i === 1 ? "lg:translate-y-8" : ""}`}
              >
                <img
                  src={src}
                  alt={`The Loft community moment ${i + 1}`}
                  loading="lazy"
                  className="h-72 sm:h-80 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
          <div className="mt-12 lg:mt-20 flex justify-center">
            <Button asChild size="lg" variant="outline" className="rounded-full px-7 h-12 text-base border-primary/30 hover:bg-primary hover:text-primary-foreground">
              <Link to="/gallery">
                See more photos <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="relative overflow-hidden border-t border-border bg-[image:var(--gradient-warm)]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
        />
        <div className="container mx-auto px-6 py-20 md:py-24 relative">
          <div className="text-center max-w-2xl mx-auto text-primary-foreground">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur px-4 py-1.5 text-xs font-semibold tracking-widest uppercase">
              <MessageCircle className="h-3.5 w-3.5" /> Get in touch
            </span>
            <h2 className="mt-5 text-3xl md:text-5xl font-bold tracking-tight">
              We're here, day or night.
            </h2>
            <p className="mt-4 text-base md:text-lg text-primary-foreground/90 leading-relaxed">
              Need help, have a question, or want to support a youth in our care?
              Reach out any way that feels easiest.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
            <a
              href="tel:+15098760130"
              className="group rounded-2xl bg-white/95 hover:bg-white p-6 shadow-[var(--shadow-soft)] transition transform hover:-translate-y-1"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Phone className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">Call us</h3>
              <p className="mt-1 text-foreground/80 font-medium">(509) 876-0130</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Tap to call — answered 24/7.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">
                Call now <ArrowRight className="h-4 w-4" />
              </span>
            </a>

            <a
              href="https://maps.google.com/?q=534+S+3rd+Ave,+Walla+Walla,+WA+99362"
              target="_blank"
              rel="noreferrer"
              className="group rounded-2xl bg-white/95 hover:bg-white p-6 shadow-[var(--shadow-soft)] transition transform hover:-translate-y-1"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MapPin className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">Visit</h3>
              <p className="mt-1 text-foreground/80 font-medium">
                534 S 3rd Ave
              </p>
              <p className="text-sm text-muted-foreground">Walla Walla, WA 99362</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">
                Get directions <ArrowRight className="h-4 w-4" />
              </span>
            </a>

            <div className="rounded-2xl bg-white/95 p-6 shadow-[var(--shadow-soft)] sm:col-span-2 lg:col-span-1">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">Hours</h3>
              <p className="mt-1 text-foreground/80 font-medium">Open 24 hours</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Every day of the year — no appointment needed.
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="rounded-full px-7 h-12 text-base bg-white text-primary hover:bg-white/90 border-0"
            >
              <a href="tel:+15098760130">
                <Phone className="h-4 w-4" /> Call us now
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full px-7 h-12 text-base bg-transparent border-white/60 text-primary-foreground hover:bg-white hover:text-primary"
            >
              <Link to="/donate">
                <Heart className="h-4 w-4" /> Donate
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/40">
        <div className="container mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Home className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">The Loft</span>
            <span className="hidden md:inline">·</span>
            <a
              href="https://www.cceasternwa.org"
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary transition"
            >
              Operated by Catholic Charities of Eastern Washington
            </a>
          </div>
          <p>© {new Date().getFullYear()} The Loft. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
