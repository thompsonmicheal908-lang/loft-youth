import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Home } from "lucide-react";
import gallery1 from "@/assets/gallery-1.jpg";
import gallery2 from "@/assets/gallery-2.jpg";
import gallery3 from "@/assets/gallery-3.jpg";
import gallery4 from "@/assets/gallery-4.jpg";
import gallery5 from "@/assets/gallery-5.jpg";
import gallery6 from "@/assets/gallery-6.jpg";
import gallery7 from "@/assets/gallery-7.jpg";
import gallery8 from "@/assets/gallery-8.jpg";
import gallery9 from "@/assets/gallery-9.jpg";
import gallery10 from "@/assets/gallery-10.jpg";
import gallery11 from "@/assets/gallery-11.jpg";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — The Loft" },
      { name: "description", content: "Photos and moments from The Loft community in Walla Walla." },
      { property: "og:title", content: "Gallery — The Loft" },
      { property: "og:description", content: "Glimpses of joy and connection from The Loft community." },
    ],
  }),
  component: GalleryPage,
});

const images = [
  gallery1, gallery2, gallery3, gallery4, gallery5, gallery6,
  gallery7, gallery8, gallery9, gallery10, gallery11,
];

function GalleryPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="container mx-auto flex items-center justify-between px-6 py-6">
          <Link to="/" className="flex items-center gap-2 text-primary">
            <Home className="h-6 w-6" />
            <span className="text-xl font-semibold tracking-tight">The Loft</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition"
          >
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
        </div>
      </header>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Gallery</p>
            <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight leading-tight">
              Moments from our community.
            </h1>
            <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
              Glimpses of joy, connection, and the everyday belonging we work to create
              for the youth in our care.
            </p>
          </div>

          <div className="mt-14 columns-1 sm:columns-2 lg:columns-3 gap-4 [column-fill:_balance]">
            {images.map((src, i) => (
              <div
                key={i}
                className="mb-4 break-inside-avoid overflow-hidden rounded-2xl shadow-[var(--shadow-soft)] group"
              >
                <img
                  src={src}
                  alt={`The Loft community moment ${i + 1}`}
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-[image:var(--gradient-soft)] border-t border-border">
        <div className="container mx-auto px-6 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary text-center">About The Loft</p>
          <h2 className="mt-4 text-3xl md:text-5xl font-bold tracking-tight leading-tight text-center">
            Behind every photo is a young person finding their way home.
          </h2>
          <div className="mt-10 space-y-6 text-lg text-muted-foreground leading-relaxed">
            <p>
              The Loft was built on a simple, stubborn belief: that no young person should
              have to face a cold night, an unsafe home, or an uncertain tomorrow alone.
              For youth ages 12 to 17 in Walla Walla and beyond, our doors are open at every
              hour — not as a favor, but as a promise.
            </p>
            <p>
              What you see in these photos isn't staged. It's birthdays remembered, first
              meals shared, laughter that echoes through hallways once filled with worry.
              It's a quiet conversation with a case worker who finally listened. It's the
              moment a teenager realizes that asking for help didn't make them a burden —
              it made them brave.
            </p>
            <p>
              We are case managers, volunteers, donors, and neighbors who chose to show up.
              We believe in family reconciliation when it's possible, in long-term stability
              when it's needed, and in a young person's right to be seen, fed, and safe — always.
              Every smile here is a small victory. Every photo, a reminder of why we keep the
              lights on.
            </p>
            <p className="text-foreground font-medium">
              The Loft isn't just shelter. It's where the next chapter begins.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}