import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Heart, Home, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/donate")({
  head: () => ({
    meta: [
      { title: "Donate — The Loft" },
      {
        name: "description",
        content:
          "Support youth ages 12–17 in Walla Walla. Your donation keeps The Loft's doors open 24/7.",
      },
      { property: "og:title", content: "Donate — The Loft" },
      {
        property: "og:description",
        content: "Help us keep the lights on for a young person tonight.",
      },
    ],
  }),
  component: DonatePage,
});

type Step = "info" | "amount" | "done";

const PRESETS = [25, 50, 100, 250];

function DonatePage() {
  const [step, setStep] = useState<Step>("info");
  const [info, setInfo] = useState({ name: "", email: "", phone: "" });
  const [amount, setAmount] = useState<number | "">(50);
  const [custom, setCustom] = useState("");

  const canContinueInfo = info.name.trim().length > 1 && /\S+@\S+\.\S+/.test(info.email);
  const finalAmount = custom ? Number(custom) : Number(amount || 0);
  const canDonate = finalAmount > 0;

  const handleSubmitInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canContinueInfo) return;
    setStep("amount");
  };

  const handleSubmitAmount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canDonate) return;
    // TODO: send { ...info, amount: finalAmount } to DB
    setStep("done");
  };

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

      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[image:var(--gradient-warm)] opacity-20 blur-3xl animate-float" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-accent/30 blur-3xl animate-float" style={{ animationDelay: "1.5s" }} />

        <div className="container relative mx-auto px-6 max-w-2xl">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Donate</p>
            <h1 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight leading-tight">
              Keep the lights on for a young person tonight.
            </h1>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Every gift helps us stay open 24/7 for youth ages 12–17 in crisis.
            </p>
          </div>

          {/* Progress */}
          <div className="mt-10 flex items-center justify-center gap-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <Pill active={step === "info"} done={step !== "info"}>1. Your info</Pill>
            <span className="h-px w-8 bg-border" />
            <Pill active={step === "amount"} done={step === "done"}>2. Amount</Pill>
            <span className="h-px w-8 bg-border" />
            <Pill active={step === "done"}>3. Done</Pill>
          </div>

          <div className="mt-10 rounded-3xl border border-border bg-card p-6 md:p-10 shadow-[var(--shadow-soft)]">
            <div key={step} className="animate-rise">
              {step === "info" && (
                <form onSubmit={handleSubmitInfo} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input
                      id="name"
                      required
                      maxLength={100}
                      value={info.name}
                      onChange={(e) => setInfo({ ...info, name: e.target.value })}
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      maxLength={255}
                      value={info.email}
                      onChange={(e) => setInfo({ ...info, email: e.target.value })}
                      placeholder="jane@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    <Input
                      id="phone"
                      type="tel"
                      maxLength={20}
                      value={info.phone}
                      onChange={(e) => setInfo({ ...info, phone: e.target.value })}
                      placeholder="(509) 555-0130"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={!canContinueInfo}
                    size="lg"
                    className="w-full rounded-full h-12 text-base bg-[image:var(--gradient-warm)] hover:opacity-95 border-0 shadow-[var(--shadow-warm)]"
                  >
                    Next <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>
              )}

              {step === "amount" && (
                <form onSubmit={handleSubmitAmount} className="space-y-6">
                  <div>
                    <Label className="text-base">Choose an amount</Label>
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {PRESETS.map((p) => {
                        const selected = !custom && amount === p;
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => { setAmount(p); setCustom(""); }}
                            className={`rounded-xl border px-4 py-4 text-lg font-semibold transition ${
                              selected
                                ? "border-primary bg-primary text-primary-foreground shadow-[var(--shadow-warm)]"
                                : "border-border bg-background hover:border-primary/50"
                            }`}
                          >
                            ${p}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="custom">Or enter a custom amount</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        id="custom"
                        type="number"
                        min={1}
                        step="1"
                        value={custom}
                        onChange={(e) => { setCustom(e.target.value); setAmount(""); }}
                        placeholder="Other"
                        className="pl-7"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col-reverse sm:flex-row gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => setStep("info")}
                      className="rounded-full h-12 sm:flex-1"
                    >
                      <ArrowLeft className="h-4 w-4" /> Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={!canDonate}
                      size="lg"
                      className="rounded-full h-12 text-base bg-[image:var(--gradient-warm)] hover:opacity-95 border-0 shadow-[var(--shadow-warm)] sm:flex-[2]"
                    >
                      <Heart className="h-4 w-4" /> Donate ${finalAmount || 0}
                    </Button>
                  </div>
                </form>
              )}

              {step === "done" && (
                <div className="text-center py-6">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[image:var(--gradient-warm)] text-primary-foreground shadow-[var(--shadow-warm)]">
                    <Check className="h-8 w-8" />
                  </div>
                  <h2 className="mt-6 text-3xl font-bold tracking-tight">Thank you, {info.name.split(" ")[0]}.</h2>
                  <p className="mt-3 text-muted-foreground leading-relaxed">
                    Your gift of <span className="font-semibold text-foreground">${finalAmount}</span> helps a young person
                    in Walla Walla find safety and stability tonight.
                  </p>
                  <Button asChild size="lg" className="mt-8 rounded-full px-7 h-12">
                    <Link to="/">Back home</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Pill({ children, active, done }: { children: React.ReactNode; active?: boolean; done?: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 transition ${
        active
          ? "bg-primary text-primary-foreground"
          : done
            ? "bg-primary/10 text-primary"
            : "bg-muted text-muted-foreground"
      }`}
    >
      {children}
    </span>
  );
}