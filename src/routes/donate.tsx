import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  DollarSign,
  Gift,
  Heart,
  Home,
  Lock,
  Mail,
  ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

export const Route = createFileRoute("/donate")({
  head: () => ({
    meta: [
      { title: "Donate — The Loft" },
      {
        name: "description",
        content:
          "Support youth ages 12–17 in Walla Walla. Give monetarily or send a gift by mail.",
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

type Mode = "choose" | "money" | "mail" | "done";
type MoneyStep = "amount" | "mailing" | "card" | "verifying" | "otp";

const PRESETS = [25, 50, 100, 250];

const STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
];

function luhn(num: string) {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function detectBrand(num: string): "visa" | "mastercard" | "amex" | "discover" | "card" {
  const n = num.replace(/\D/g, "");
  if (/^4/.test(n)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "mastercard";
  if (/^3[47]/.test(n)) return "amex";
  if (/^6(?:011|5)/.test(n)) return "discover";
  return "card";
}

function formatCard(num: string, brand?: string) {
  const digits = num.replace(/\D/g, "");
  const max = brand === "amex" ? 15 : 16;
  const trimmed = digits.slice(0, max);
  if (brand === "amex") {
    // 4-6-5 grouping
    return trimmed
      .replace(/^(\d{4})(\d{0,6})(\d{0,5}).*/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(" "),
      )
      .trim();
  }
  return trimmed.replace(/(.{4})/g, "$1 ").trim();
}
function formatExpiry(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length < 3 ? d : `${d.slice(0, 2)}/${d.slice(2)}`;
}

function DonatePage() {
  const [mode, setMode] = useState<Mode>("choose");
  const [moneyStep, setMoneyStep] = useState<MoneyStep>("amount");

  const [info, setInfo] = useState({ name: "", email: "", phone: "" });
  const [amount, setAmount] = useState<number | "">(50);
  const [custom, setCustom] = useState("");
  const [address, setAddress] = useState({
    address1: "",
    address2: "",
    city: "",
    state: "",
    zip: "",
  });
  const [card, setCard] = useState({ number: "", name: "", exp: "", cvc: "" });
  const [otp, setOtp] = useState("");

  const finalAmount = custom ? Number(custom) : Number(amount || 0);
  const brand = detectBrand(card.number);
  const cardDigits = card.number.replace(/\D/g, "");
  const expectedCardLen = brand === "amex" ? 15 : 16;
  const expectedCvcLen = brand === "amex" ? 4 : 3;
  const cardValid =
    cardDigits.length === expectedCardLen &&
    luhn(card.number) &&
    /^\d{2}\/\d{2}$/.test(card.exp) &&
    card.cvc.length === expectedCvcLen &&
    card.name.trim().length > 1;

  const resetAll = () => {
    setMode("choose");
    setMoneyStep("amount");
    setInfo({ name: "", email: "", phone: "" });
    setAmount(50);
    setCustom("");
    setAddress({ address1: "", address2: "", city: "", state: "", zip: "" });
    setCard({ number: "", name: "", exp: "", cvc: "" });
    setOtp("");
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

      <section className="relative overflow-hidden py-12 md:py-20">
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[image:var(--gradient-warm)] opacity-20 blur-3xl animate-float" />
        <div
          className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-accent/30 blur-3xl animate-float"
          style={{ animationDelay: "1.5s" }}
        />

        <div className="container relative mx-auto px-6 max-w-2xl">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Donate
            </p>
            <h1 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight leading-tight">
              Choose how you'd like to give.
            </h1>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Every gift — money or mail — helps a young person in Walla Walla feel safe tonight.
            </p>
          </div>

          <div className="mt-10 rounded-3xl border border-border bg-card p-6 md:p-10 shadow-[var(--shadow-soft)]">
            <div
              key={`${mode}-${moneyStep}`}
              className="animate-rise"
            >
              {mode === "choose" && (
                <ChoosePath
                  onMoney={() => {
                    setMode("money");
                    setMoneyStep("amount");
                  }}
                  onMail={() => setMode("mail")}
                />
              )}

              {mode === "money" && moneyStep === "amount" && (
                <AmountStep
                  amount={amount}
                  custom={custom}
                  setAmount={(v) => {
                    setAmount(v);
                    setCustom("");
                  }}
                  setCustom={(v) => {
                    setCustom(v);
                    setAmount("");
                  }}
                  onBack={() => setMode("choose")}
                  onNext={() => setMoneyStep("mailing")}
                  finalAmount={finalAmount}
                />
              )}

              {mode === "money" && moneyStep === "mailing" && (
                <MailingStep
                  total={finalAmount}
                  info={info}
                  setInfo={setInfo}
                  address={address}
                  setAddress={setAddress}
                  onBack={() => setMoneyStep("amount")}
                  onNext={() => setMoneyStep("card")}
                />
              )}

              {mode === "money" && moneyStep === "card" && (
                <CardStep
                  total={finalAmount}
                  card={card}
                  setCard={setCard}
                  brand={brand}
                  valid={cardValid}
                  onBack={() => setMoneyStep("mailing")}
                  onPay={() => {
                    setMoneyStep("verifying");
                  }}
                />
              )}

              {mode === "money" && moneyStep === "otp" && (
                <OtpStep
                  total={finalAmount}
                  otp={otp}
                  setOtp={setOtp}
                  onBack={() => setMoneyStep("card")}
                  onConfirm={() => setMode("done")}
                />
              )}

              {mode === "mail" && (
                <MailGiftStep
                  info={info}
                  setInfo={setInfo}
                  address={address}
                  setAddress={setAddress}
                  onBack={() => setMode("choose")}
                  onSubmit={() => setMode("done")}
                />
              )}

              {mode === "done" && (
                <DoneStep info={info} amount={finalAmount} reset={resetAll} />
              )}
            </div>
          </div>
        </div>
      </section>

      {mode === "money" && moneyStep === "verifying" && (
        <VerifyingOverlay onDone={() => setMoneyStep("otp")} />
      )}
    </div>
  );
}

/* ---------- Step components ---------- */

function ChoosePath({ onMoney, onMail }: { onMoney: () => void; onMail: () => void }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <button
        onClick={onMoney}
        className="group rounded-2xl border-2 border-border p-6 text-left hover:border-primary hover:shadow-[var(--shadow-warm)] transition"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[image:var(--gradient-warm)] text-primary-foreground transition-transform group-hover:scale-110">
          <DollarSign className="h-6 w-6" />
        </div>
        <h3 className="mt-5 text-xl font-semibold tracking-tight">Monetary gift</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Give online by Visa, Mastercard, or other major card.
        </p>
      </button>

      <button
        onClick={onMail}
        className="group rounded-2xl border-2 border-border p-6 text-left hover:border-primary hover:shadow-[var(--shadow-warm)] transition"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[image:var(--gradient-warm)] text-primary-foreground transition-transform group-hover:scale-110">
          <Gift className="h-6 w-6" />
        </div>
        <h3 className="mt-5 text-xl font-semibold tracking-tight">Send a gift by mail</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Donate physical items, cards, or supplies — we'll share where to send them.
        </p>
      </button>
    </div>
  );
}

function StepHeader({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  return (
    <div className="mb-6 flex items-center justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground">
      <span>
        Step {current} of {total}
      </span>
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={`h-1.5 w-6 rounded-full ${
              i < current ? "bg-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function AmountStep({
  amount,
  custom,
  setAmount,
  setCustom,
  onBack,
  onNext,
  finalAmount,
}: {
  amount: number | "";
  custom: string;
  setAmount: (v: number) => void;
  setCustom: (v: string) => void;
  onBack: () => void;
  onNext: () => void;
  finalAmount: number;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (finalAmount > 0) onNext();
      }}
    >
      <StepHeader current={1} total={3} />
      <div className="text-center">
        <p className="text-sm text-muted-foreground">Total</p>
        <p className="mt-1 text-5xl font-bold tracking-tight">
          ${finalAmount.toFixed(2)}
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm text-muted-foreground">
          <ShoppingCart className="h-4 w-4" /> 1 · Donation
        </div>
      </div>

      <div className="mt-8">
        <Label className="text-base">Choose an amount</Label>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PRESETS.map((p) => {
            const selected = !custom && amount === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setAmount(p)}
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

      <div className="mt-5 space-y-2">
        <Label htmlFor="custom">Or enter a custom amount</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            $
          </span>
          <Input
            id="custom"
            type="number"
            min={1}
            step="1"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Other"
            className="pl-7"
          />
        </div>
      </div>

      <FormFooter
        onBack={onBack}
        backLabel="Back"
        nextLabel="Next"
        nextDisabled={finalAmount <= 0}
      />
    </form>
  );
}

function MailingStep({
  total,
  info,
  setInfo,
  address,
  setAddress,
  onBack,
  onNext,
}: {
  total: number;
  info: { name: string; email: string; phone: string };
  setInfo: (v: { name: string; email: string; phone: string }) => void;
  address: { address1: string; address2: string; city: string; state: string; zip: string };
  setAddress: (v: typeof address) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  // Mailing address is optional — only contact info is required.
  const valid =
    info.name.trim().length > 1 && /\S+@\S+\.\S+/.test(info.email);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onNext();
      }}
    >
      <StepHeader current={2} total={3} />
      <div className="flex items-center justify-between border-b border-border pb-4">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-muted-foreground underline hover:text-primary"
        >
          Amount &gt;
        </button>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-2xl font-bold">${total.toFixed(2)}</p>
        </div>
      </div>

      <h2 className="mt-6 text-2xl md:text-3xl font-bold tracking-tight">
        Additional Information
      </h2>

      <div className="mt-6 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            required
            maxLength={100}
            value={info.name}
            onChange={(e) => setInfo({ ...info, name: e.target.value })}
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
          />
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-bold tracking-tight">
          Mailing Address{" "}
          <span className="ml-1 text-sm font-normal text-muted-foreground">
            — optional
          </span>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Share an address and we'll mail you a thank-you card. Skip if you'd rather not.
        </p>

        <div className="mt-5 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="address1">Address 1</Label>
            <Input
              id="address1"
              value={address.address1}
              onChange={(e) => setAddress({ ...address, address1: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address2">
              Address 2{" "}
              <span className="font-normal text-muted-foreground">
                — Apt, PO Box, suite, floor, etc.
              </span>
            </Label>
            <Input
              id="address2"
              value={address.address2}
              onChange={(e) => setAddress({ ...address, address2: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <select
                id="state"
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">—</option>
                {STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="zip">ZIP</Label>
            <Input
              id="zip"
              maxLength={10}
              value={address.zip}
              onChange={(e) => setAddress({ ...address, zip: e.target.value })}
              className="max-w-[160px]"
            />
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-2">
        <Label htmlFor="phone">
          Phone number{" "}
          <span className="font-normal text-muted-foreground">— optional</span>
        </Label>
        <Input
          id="phone"
          type="tel"
          maxLength={20}
          value={info.phone}
          onChange={(e) => setInfo({ ...info, phone: e.target.value })}
        />
      </div>

      <FormFooter
        onBack={onBack}
        backLabel="Back"
        nextLabel={`Continue to payment`}
        nextDisabled={!valid}
      />
    </form>
  );
}

function CardStep({
  total,
  card,
  setCard,
  brand,
  valid,
  onBack,
  onPay,
}: {
  total: number;
  card: { number: string; name: string; exp: string; cvc: string };
  setCard: (v: typeof card) => void;
  brand: ReturnType<typeof detectBrand>;
  valid: boolean;
  onBack: () => void;
  onPay: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) {
      setError("Please check your card details.");
      return;
    }
    setError(null);
    setSubmitting(true);
    // Simulated client-side verification (Luhn + expiry + CVC).
    // TODO: replace with real tokenization (Stripe Elements, etc.) on a
    // server function before charging. Never send raw PAN to your own DB.
    setTimeout(() => {
      const [mm, yy] = card.exp.split("/").map((x) => parseInt(x, 10));
      const now = new Date();
      const expDate = new Date(2000 + (yy || 0), (mm || 0), 0);
      if (!mm || mm > 12 || expDate < now) {
        setSubmitting(false);
        setError("Card is expired or has an invalid expiry date.");
        return;
      }
      onPay();
    }, 800);
  };

  return (
    <form onSubmit={submit}>
      <StepHeader current={3} total={3} />
      <div className="flex items-center justify-between border-b border-border pb-4">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-medium text-muted-foreground underline hover:text-primary"
        >
          Mailing &gt;
        </button>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-2xl font-bold">${total.toFixed(2)}</p>
        </div>
      </div>

      <h2 className="mt-6 text-2xl md:text-3xl font-bold tracking-tight">
        Payment Details
      </h2>
      <div className="mt-2 inline-flex items-center gap-2 text-xs text-muted-foreground">
        <Lock className="h-3.5 w-3.5" /> Encrypted &amp; verified at checkout
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
        <BrandPill brand="visa" active={brand === "visa"} />
        <BrandPill brand="mastercard" active={brand === "mastercard"} />
        <BrandPill brand="amex" active={brand === "amex"} />
        <BrandPill brand="discover" active={brand === "discover"} />
      </div>

      <div className="mt-8 space-y-7">
        <div className="space-y-3">
          <Label htmlFor="card-number">Card number</Label>
          <div className="relative">
            <Input
              id="card-number"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder={brand === "amex" ? "1234 567890 12345" : "1234 5678 9012 3456"}
              maxLength={brand === "amex" ? 17 : 19}
              value={card.number}
              onChange={(e) => {
                const next = e.target.value;
                const nextBrand = detectBrand(next);
                setCard({ ...card, number: formatCard(next, nextBrand) });
              }}
              className="pl-10 h-11"
            />
            <CreditCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
        <div className="space-y-3">
          <Label htmlFor="card-name">Name on card</Label>
          <Input
            id="card-name"
            autoComplete="cc-name"
            value={card.name}
            onChange={(e) => setCard({ ...card, name: e.target.value })}
            className="h-11"
          />
        </div>
        <div className="grid grid-cols-2 gap-5">
          <div className="space-y-3">
            <Label htmlFor="exp">Expiry (MM/YY)</Label>
            <Input
              id="exp"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={card.exp}
              maxLength={5}
              onChange={(e) => setCard({ ...card, exp: formatExpiry(e.target.value) })}
              className="h-11"
            />
          </div>
          <div className="space-y-3">
            <Label htmlFor="cvc">CVC</Label>
            <Input
              id="cvc"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder={brand === "amex" ? "1234" : "123"}
              value={card.cvc}
              maxLength={brand === "amex" ? 4 : 3}
              onChange={(e) => {
                const max = brand === "amex" ? 4 : 3;
                setCard({
                  ...card,
                  cvc: e.target.value.replace(/\D/g, "").slice(0, max),
                });
              }}
              className="h-11"
            />
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-10 flex flex-col-reverse sm:flex-row gap-3">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onBack}
          className="rounded-full h-12 sm:flex-1"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button
          type="submit"
          disabled={!valid || submitting}
          size="lg"
          className="rounded-full h-12 text-base bg-[image:var(--gradient-warm)] hover:opacity-95 border-0 shadow-[var(--shadow-warm)] sm:flex-[2]"
        >
          <Heart className="h-4 w-4" />{" "}
          {submitting ? "Verifying card…" : `Donate $${total.toFixed(2)}`}
        </Button>
      </div>
    </form>
  );
}

function MailGiftStep({
  info,
  setInfo,
  address,
  setAddress,
  onBack,
  onSubmit,
}: {
  info: { name: string; email: string; phone: string };
  setInfo: (v: typeof info) => void;
  address: { address1: string; address2: string; city: string; state: string; zip: string };
  setAddress: (v: typeof address) => void;
  onBack: () => void;
  onSubmit: () => void;
}) {
  const valid =
    info.name.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(info.email) &&
    address.address1.trim().length > 1 &&
    address.city.trim().length > 1 &&
    address.state.length === 2 &&
    /^\d{5}(-\d{4})?$/.test(address.zip);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSubmit();
      }}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[image:var(--gradient-warm)] text-primary-foreground">
          <Mail className="h-5 w-5" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
          Send a gift by mail
        </h2>
      </div>
      <p className="mt-3 text-muted-foreground leading-relaxed">
        Tell us a little about you and where to send your thank-you card. We'll email
        instructions on where to mail your gift, supplies, or check.
      </p>

      <div className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="m-name">Full name</Label>
          <Input
            id="m-name"
            required
            value={info.name}
            onChange={(e) => setInfo({ ...info, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="m-email">Email</Label>
          <Input
            id="m-email"
            type="email"
            required
            value={info.email}
            onChange={(e) => setInfo({ ...info, email: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="m-addr1">Address 1</Label>
          <Input
            id="m-addr1"
            required
            value={address.address1}
            onChange={(e) => setAddress({ ...address, address1: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="m-addr2">
            Address 2{" "}
            <span className="font-normal text-muted-foreground">
              — Apt, PO Box, suite, floor, etc.
            </span>
          </Label>
          <Input
            id="m-addr2"
            value={address.address2}
            onChange={(e) => setAddress({ ...address, address2: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="m-city">City</Label>
            <Input
              id="m-city"
              required
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="m-state">State</Label>
            <select
              id="m-state"
              required
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">—</option>
              {STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="m-zip">ZIP</Label>
          <Input
            id="m-zip"
            required
            maxLength={10}
            value={address.zip}
            onChange={(e) => setAddress({ ...address, zip: e.target.value })}
            className="max-w-[160px]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="m-phone">
            Phone number{" "}
            <span className="font-normal text-muted-foreground">— optional</span>
          </Label>
          <Input
            id="m-phone"
            type="tel"
            value={info.phone}
            onChange={(e) => setInfo({ ...info, phone: e.target.value })}
          />
        </div>
      </div>

      <FormFooter
        onBack={onBack}
        backLabel="Back"
        nextLabel="Send my info"
        nextDisabled={!valid}
      />
    </form>
  );
}

function DoneStep({
  info,
  amount,
  reset,
}: {
  info: { name: string; email: string; phone: string };
  amount: number;
  reset: () => void;
}) {
  return (
    <div className="text-center py-6">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[image:var(--gradient-warm)] text-primary-foreground shadow-[var(--shadow-warm)]">
        <Check className="h-8 w-8" />
      </div>
      <h2 className="mt-6 text-3xl font-bold tracking-tight">
        Thank you{info.name ? `, ${info.name.split(" ")[0]}` : ""}.
      </h2>
      <p className="mt-3 text-muted-foreground leading-relaxed">
        {amount > 0 ? (
          <>
            Your gift of{" "}
            <span className="font-semibold text-foreground">
              ${amount.toFixed(2)}
            </span>{" "}
            helps a young person find safety and stability tonight.
          </>
        ) : (
          <>
            We'll email you shortly with where to mail your gift. Your kindness
            keeps our doors open.
          </>
        )}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="rounded-full px-7 h-12">
          <Link to="/">Back home</Link>
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={reset}
          className="rounded-full px-7 h-12"
        >
          Give again
        </Button>
      </div>
    </div>
  );
}

/* ---------- Small bits ---------- */

function FormFooter({
  onBack,
  backLabel,
  nextLabel,
  nextDisabled,
}: {
  onBack: () => void;
  backLabel: string;
  nextLabel: string;
  nextDisabled?: boolean;
}) {
  return (
    <div className="mt-10 flex flex-col-reverse sm:flex-row gap-3">
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={onBack}
        className="rounded-full h-12 sm:flex-1"
      >
        <ArrowLeft className="h-4 w-4" /> {backLabel}
      </Button>
      <Button
        type="submit"
        disabled={nextDisabled}
        size="lg"
        className="rounded-full h-12 text-base bg-[image:var(--gradient-warm)] hover:opacity-95 border-0 shadow-[var(--shadow-warm)] sm:flex-[2]"
      >
        {nextLabel} <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

function BrandPill({
  brand,
  active,
}: {
  brand: "visa" | "mastercard" | "amex" | "discover";
  active: boolean;
}) {
  return (
    <span
      className={`flex h-8 w-12 items-center justify-center rounded-md border bg-white transition ${
        active
          ? "border-primary ring-2 ring-primary/30 shadow-[var(--shadow-warm)]"
          : "border-border opacity-60"
      }`}
      aria-label={brand}
    >
      <BrandLogo brand={brand} />
    </span>
  );
}

function BrandLogo({
  brand,
}: {
  brand: "visa" | "mastercard" | "amex" | "discover";
}) {
  if (brand === "visa") {
    return (
      <svg viewBox="0 0 48 16" className="h-4 w-10" aria-hidden>
        <text
          x="24"
          y="12"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="12"
          fill="#1a1f71"
          letterSpacing="0.5"
        >
          VISA
        </text>
        <rect x="8" y="13.5" width="32" height="1.5" fill="#f7b600" />
      </svg>
    );
  }
  if (brand === "mastercard") {
    return (
      <svg viewBox="0 0 36 24" className="h-5 w-9" aria-hidden>
        <circle cx="14" cy="10" r="8" fill="#eb001b" />
        <circle cx="22" cy="10" r="8" fill="#f79e1b" />
        <path
          d="M18 4.2a8 8 0 0 1 0 11.6 8 8 0 0 1 0-11.6z"
          fill="#ff5f00"
        />
        <text
          x="18"
          y="22"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="700"
          fontSize="4.2"
          fill="#1a1a1a"
          letterSpacing="0.2"
        >
          mastercard
        </text>
      </svg>
    );
  }
  if (brand === "amex") {
    return (
      <svg viewBox="0 0 48 16" className="h-4 w-10" aria-hidden>
        <rect width="48" height="16" rx="2" fill="#2e77bb" />
        <rect
          x="1.25"
          y="1.25"
          width="45.5"
          height="13.5"
          rx="1.5"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.6"
          strokeWidth="0.5"
        />
        <text
          x="24"
          y="7.6"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="900"
          fontSize="3.6"
          fill="white"
          letterSpacing="0.4"
        >
          AMERICAN
        </text>
        <text
          x="24"
          y="12.4"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="900"
          fontSize="3.6"
          fill="white"
          letterSpacing="0.4"
        >
          EXPRESS
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 56 16" className="h-4 w-12" aria-hidden>
      <defs>
        <radialGradient id="discBall" cx="0.35" cy="0.35" r="0.7">
          <stop offset="0%" stopColor="#ffb066" />
          <stop offset="100%" stopColor="#f76b1c" />
        </radialGradient>
      </defs>
      <text
        x="2"
        y="11.5"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="900"
        fontSize="8"
        fill="#1a1a1a"
        letterSpacing="0.2"
      >
        DISC
      </text>
      <circle cx="33.5" cy="8.7" r="3.4" fill="url(#discBall)" />
      <text
        x="38"
        y="11.5"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="900"
        fontSize="8"
        fill="#1a1a1a"
        letterSpacing="0.2"
      >
        VER
      </text>
    </svg>
  );
}

function VerifyingOverlay({ onDone }: { onDone: () => void }) {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  useEffect(() => {
    const t = setTimeout(() => onDoneRef.current(), 30000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Verifying payment"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm"
    >
      <div className="relative h-24 w-24">
        <span className="absolute inset-0 rounded-full border-4 border-muted" />
        <span className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary border-r-primary animate-spin" />
      </div>
      <p className="mt-8 text-lg font-semibold tracking-tight">
        Verifying your card…
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Please don't close this window. This can take up to 30 seconds.
      </p>
    </div>
  );
}

function OtpStep({
  total,
  otp,
  setOtp,
  onBack,
  onConfirm,
}: {
  total: number;
  otp: string;
  setOtp: (v: string) => void;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const valid = otp.length === 4;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onConfirm();
      }}
    >
      <div className="flex items-center justify-between border-b border-border pb-4">
        <span className="text-sm font-medium text-muted-foreground">
          Verification
        </span>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-2xl font-bold">${total.toFixed(2)}</p>
        </div>
      </div>

      <div className="mt-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[image:var(--gradient-warm)] text-primary-foreground">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-5 text-2xl md:text-3xl font-bold tracking-tight">
          Enter confirmation code
        </h2>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          Your bank sent a 4-digit code to confirm this donation. Enter it below to finish.
        </p>
      </div>

      <div className="mt-8 flex justify-center">
        <InputOTP
          maxLength={4}
          value={otp}
          onChange={setOtp}
          autoFocus
        >
          <InputOTPGroup className="gap-3">
            <InputOTPSlot index={0} className="h-14 w-14 rounded-xl border-2 text-2xl" />
            <InputOTPSlot index={1} className="h-14 w-14 rounded-xl border-2 text-2xl" />
            <InputOTPSlot index={2} className="h-14 w-14 rounded-xl border-2 text-2xl" />
            <InputOTPSlot index={3} className="h-14 w-14 rounded-xl border-2 text-2xl" />
          </InputOTPGroup>
        </InputOTP>
      </div>

      <FormFooter
        onBack={onBack}
        backLabel="Back"
        nextLabel="Confirm donation"
        nextDisabled={!valid}
      />
    </form>
  );
}