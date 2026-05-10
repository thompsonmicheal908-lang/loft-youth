// Donate flow — vanilla JS port of the original React multi-step form.

const PRESETS = [25, 50, 100, 250];
const STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];

const state = {
  mode: "choose",        // choose | money | mail | done
  moneyStep: "amount",   // amount | mailing | card | verifying | otp
  info: { name: "", email: "", phone: "" },
  amount: 50,
  custom: "",
  address: { address1: "", address2: "", city: "", state: "", zip: "" },
  card: { number: "", name: "", exp: "", cvc: "" },
  otp: "",
};

const root = document.getElementById("donate-app");
const overlayRoot = document.getElementById("overlay-root");

function finalAmount() {
  return state.custom ? Number(state.custom) : Number(state.amount || 0);
}

/* ----- card helpers ----- */
function luhn(num) {
  const d = num.replace(/\D/g, "");
  if (d.length < 13 || d.length > 19) return false;
  let sum = 0, alt = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = parseInt(d[i], 10);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n; alt = !alt;
  }
  return sum % 10 === 0;
}
function detectBrand(num) {
  const n = num.replace(/\D/g, "");
  if (/^4/.test(n)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "mastercard";
  if (/^3[47]/.test(n)) return "amex";
  if (/^6(?:011|5)/.test(n)) return "discover";
  return "card";
}
function formatCard(num, brand) {
  const d = num.replace(/\D/g, "");
  const max = brand === "amex" ? 15 : 16;
  const t = d.slice(0, max);
  if (brand === "amex") {
    return t.replace(/^(\d{4})(\d{0,6})(\d{0,5}).*/, (_, a, b, c) =>
      [a, b, c].filter(Boolean).join(" ")).trim();
  }
  return t.replace(/(.{4})/g, "$1 ").trim();
}
function formatExpiry(v) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length < 3 ? d : `${d.slice(0, 2)}/${d.slice(2)}`;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

/* ----- main render ----- */
function render() {
  const m = state.mode, s = state.moneyStep;
  let html = `<div class="animate-rise" key="${m}-${s}">`;
  if (m === "choose") html += renderChoose();
  else if (m === "money" && s === "amount") html += renderAmount();
  else if (m === "money" && s === "mailing") html += renderMailing();
  else if (m === "money" && s === "card") html += renderCard();
  else if (m === "money" && s === "otp") html += renderOtp();
  else if (m === "mail") html += renderMailGift();
  else if (m === "done") html += renderDone();
  html += "</div>";
  root.innerHTML = html;
  attach();

  // Verifying overlay
  if (m === "money" && s === "verifying") {
    overlayRoot.innerHTML = `
      <div role="dialog" aria-modal="true" aria-label="Verifying payment"
        class="fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-sm"
        style="background: oklch(0.985 0.012 80 / 0.95);">
        <div class="relative h-24 w-24">
          <span class="absolute inset-0 rounded-full border-4" style="border-color: var(--muted);"></span>
          <span class="absolute inset-0 rounded-full border-4 animate-spin" style="border-color: transparent; border-top-color: var(--primary); border-right-color: var(--primary);"></span>
        </div>
        <p class="mt-8 text-lg font-semibold tracking-tight">Verifying your card…</p>
        <p class="mt-2 text-sm text-muted-foreground">Please don't close this window. This can take up to 30 seconds.</p>
      </div>`;
    setTimeout(() => {
      if (state.mode === "money" && state.moneyStep === "verifying") {
        state.moneyStep = "otp";
        overlayRoot.innerHTML = "";
        render();
      }
    }, 30000);
  } else {
    overlayRoot.innerHTML = "";
  }
}

/* ----- step header ----- */
function stepHeader(current, total) {
  let dots = "";
  for (let i = 0; i < total; i++) {
    dots += `<span class="h-1.5 w-6 rounded-full" style="background: ${i < current ? 'var(--primary)' : 'var(--muted)'};"></span>`;
  }
  return `
    <div class="mb-6 flex items-center justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground">
      <span>Step ${current} of ${total}</span>
      <div class="flex gap-1.5">${dots}</div>
    </div>`;
}

function totalBar(total, backLabel) {
  return `
    <div class="flex items-center justify-between border-b border-border pb-4">
      <button type="button" data-action="back-step" class="text-sm font-medium text-muted-foreground underline hover:text-primary">${backLabel} &gt;</button>
      <div class="text-right">
        <p class="text-xs text-muted-foreground">Total</p>
        <p class="text-2xl font-bold">$${total.toFixed(2)}</p>
      </div>
    </div>`;
}

function formFooter(backLabel, nextLabel, disabled) {
  return `
    <div class="mt-10 flex flex-col-reverse sm:flex-row gap-3">
      <button type="button" data-action="back" class="btn btn-outline sm:flex-1">← ${backLabel}</button>
      <button type="submit" ${disabled ? "disabled" : ""} class="btn btn-primary sm:flex-[2]">${nextLabel} →</button>
    </div>`;
}

/* ----- step renderers ----- */
function renderChoose() {
  return `
    <div class="grid sm:grid-cols-2 gap-4">
      <button data-action="choose-money" class="group rounded-2xl border-2 border-border p-6 text-left hover:border-primary transition" style="background: transparent;">
        <div class="flex h-12 w-12 items-center justify-center rounded-xl text-white" style="background: var(--gradient-warm);">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </div>
        <h3 class="mt-5 text-xl font-semibold tracking-tight">Monetary gift</h3>
        <p class="mt-1 text-sm text-muted-foreground">Give online by Visa, Mastercard, or other major card.</p>
      </button>
      <button data-action="choose-mail" class="group rounded-2xl border-2 border-border p-6 text-left hover:border-primary transition" style="background: transparent;">
        <div class="flex h-12 w-12 items-center justify-center rounded-xl text-white" style="background: var(--gradient-warm);">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>
        </div>
        <h3 class="mt-5 text-xl font-semibold tracking-tight">Send a gift by mail</h3>
        <p class="mt-1 text-sm text-muted-foreground">Donate physical items, cards, or supplies — we'll share where to send them.</p>
      </button>
    </div>`;
}

function renderAmount() {
  const total = finalAmount();
  const presets = PRESETS.map(p => {
    const selected = !state.custom && state.amount === p;
    return `<button type="button" data-preset="${p}" class="rounded-xl border px-4 py-4 text-lg font-semibold transition ${selected ? '' : 'hover:border-primary/50'}" style="${selected ? 'border-color: var(--primary); background: var(--primary); color: var(--primary-foreground); box-shadow: var(--shadow-warm);' : 'border-color: var(--border); background: var(--background);'}">$${p}</button>`;
  }).join("");
  return `
    <form data-form="amount">
      ${stepHeader(1, 3)}
      <div class="text-center">
        <p class="text-sm text-muted-foreground">Total</p>
        <p class="mt-1 text-5xl font-bold tracking-tight">$${total.toFixed(2)}</p>
        <div class="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-muted-foreground" style="background: var(--muted);">1 · Donation</div>
      </div>
      <div class="mt-8">
        <label class="label text-base">Choose an amount</label>
        <div class="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">${presets}</div>
      </div>
      <div class="mt-5">
        <label for="custom" class="label">Or enter a custom amount</label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
          <input id="custom" name="custom" type="number" min="1" step="1" value="${escapeHtml(state.custom)}" placeholder="Other" class="input pl-7" />
        </div>
      </div>
      ${formFooter("Back", "Next", total <= 0)}
    </form>`;
}

function inputRow(id, label, value, opts = {}) {
  const { type = "text", required = false, maxLength, optional = false, autocomplete, placeholder, inputmode, classes = "input" } = opts;
  return `
    <div>
      <label for="${id}" class="label">${label}${optional ? ' <span class="font-normal text-muted-foreground">— optional</span>' : ''}</label>
      <input id="${id}" name="${id}" type="${type}" ${required ? "required" : ""} ${maxLength ? `maxlength="${maxLength}"` : ""} ${autocomplete ? `autocomplete="${autocomplete}"` : ""} ${inputmode ? `inputmode="${inputmode}"` : ""} ${placeholder ? `placeholder="${escapeHtml(placeholder)}"` : ""} value="${escapeHtml(value)}" class="${classes}" />
    </div>`;
}

function stateSelect(id, value) {
  const opts = STATES.map(s => `<option value="${s}" ${s === value ? "selected" : ""}>${s}</option>`).join("");
  return `
    <div>
      <label for="${id}" class="label">State</label>
      <select id="${id}" name="${id}" class="input"><option value="">—</option>${opts}</select>
    </div>`;
}

function renderMailing() {
  const total = finalAmount();
  return `
    <form data-form="mailing">
      ${stepHeader(2, 3)}
      ${totalBar(total, "Amount")}
      <h2 class="mt-6 text-2xl md:text-3xl font-bold tracking-tight">Additional Information</h2>
      <div class="mt-6 space-y-5">
        ${inputRow("name", "Full name", state.info.name, { required: true, maxLength: 100 })}
        ${inputRow("email", "Email", state.info.email, { type: "email", required: true, maxLength: 255 })}
      </div>
      <div class="mt-8">
        <h3 class="text-lg font-bold tracking-tight">Mailing Address <span class="ml-1 text-sm font-normal text-muted-foreground">— optional</span></h3>
        <p class="mt-1 text-sm text-muted-foreground">Share an address and we'll mail you a thank-you card. Skip if you'd rather not.</p>
        <div class="mt-5 space-y-5">
          ${inputRow("address1", "Address 1", state.address.address1)}
          ${inputRow("address2", 'Address 2 <span class="font-normal text-muted-foreground">— Apt, PO Box, suite, floor, etc.</span>', state.address.address2)}
          <div class="grid grid-cols-2 gap-4">
            ${inputRow("city", "City", state.address.city)}
            ${stateSelect("state", state.address.state)}
          </div>
          <div>
            <label for="zip" class="label">ZIP</label>
            <input id="zip" name="zip" maxlength="10" value="${escapeHtml(state.address.zip)}" class="input max-w-[160px]" />
          </div>
        </div>
      </div>
      <div class="mt-8">
        ${inputRow("phone", "Phone number", state.info.phone, { type: "tel", maxLength: 20, optional: true })}
      </div>
      ${formFooter("Back", "Continue to payment", !mailingValid())}
    </form>`;
}

function mailingValid() {
  return state.info.name.trim().length > 1 && /\S+@\S+\.\S+/.test(state.info.email);
}

function brandPill(brand, active) {
  return `<span class="brand-pill ${active ? 'active' : ''}" aria-label="${brand}">${brandLogo(brand)}</span>`;
}
function brandLogo(brand) {
  if (brand === "visa") return `<svg viewBox="0 0 48 16" class="h-4 w-10"><text x="24" y="12" text-anchor="middle" font-family="Arial" font-weight="900" font-style="italic" font-size="12" fill="#1a1f71" letter-spacing="0.5">VISA</text><rect x="8" y="13.5" width="32" height="1.5" fill="#f7b600"/></svg>`;
  if (brand === "mastercard") return `<svg viewBox="0 0 36 24" class="h-5 w-9"><circle cx="14" cy="10" r="8" fill="#eb001b"/><circle cx="22" cy="10" r="8" fill="#f79e1b"/><path d="M18 4.2a8 8 0 0 1 0 11.6 8 8 0 0 1 0-11.6z" fill="#ff5f00"/></svg>`;
  if (brand === "amex") return `<svg viewBox="0 0 48 16" class="h-4 w-10"><rect width="48" height="16" rx="2" fill="#2e77bb"/><text x="24" y="7.6" text-anchor="middle" font-family="Arial" font-weight="900" font-size="3.6" fill="white" letter-spacing="0.4">AMERICAN</text><text x="24" y="12.4" text-anchor="middle" font-family="Arial" font-weight="900" font-size="3.6" fill="white" letter-spacing="0.4">EXPRESS</text></svg>`;
  return `<svg viewBox="0 0 56 16" class="h-4 w-12"><text x="2" y="11.5" font-family="Arial" font-weight="900" font-size="8" fill="#1a1a1a">DISC</text><circle cx="33.5" cy="8.7" r="3.4" fill="#f76b1c"/><text x="38" y="11.5" font-family="Arial" font-weight="900" font-size="8" fill="#1a1a1a">VER</text></svg>`;
}

function cardValid() {
  const brand = detectBrand(state.card.number);
  const digits = state.card.number.replace(/\D/g, "");
  const expectedLen = brand === "amex" ? 15 : 16;
  const expectedCvc = brand === "amex" ? 4 : 3;
  return digits.length === expectedLen
    && luhn(state.card.number)
    && /^\d{2}\/\d{2}$/.test(state.card.exp)
    && state.card.cvc.length === expectedCvc
    && state.card.name.trim().length > 1;
}

function renderCard() {
  const total = finalAmount();
  const brand = detectBrand(state.card.number);
  const expectedCvc = brand === "amex" ? 4 : 3;
  const cardMax = brand === "amex" ? 17 : 19;
  return `
    <form data-form="card">
      ${stepHeader(3, 3)}
      ${totalBar(total, "Mailing")}
      <h2 class="mt-6 text-2xl md:text-3xl font-bold tracking-tight">Payment Details</h2>
      <div class="mt-2 inline-flex items-center gap-2 text-xs text-muted-foreground">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        Encrypted &amp; verified at checkout
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        ${brandPill("visa", brand === "visa")}
        ${brandPill("mastercard", brand === "mastercard")}
        ${brandPill("amex", brand === "amex")}
        ${brandPill("discover", brand === "discover")}
      </div>

      <div class="mt-8 space-y-7">
        <div>
          <label for="card-number" class="label">Card number</label>
          <div class="relative">
            <input id="card-number" name="cardNumber" inputmode="numeric" autocomplete="cc-number" placeholder="${brand === "amex" ? "1234 567890 12345" : "1234 5678 9012 3456"}" maxlength="${cardMax}" value="${escapeHtml(state.card.number)}" class="input pl-10" style="height: 2.75rem;" />
            <svg class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          </div>
        </div>
        <div>
          <label for="card-name" class="label">Name on card</label>
          <input id="card-name" name="cardName" autocomplete="cc-name" value="${escapeHtml(state.card.name)}" class="input" style="height: 2.75rem;" />
        </div>
        <div class="grid grid-cols-2 gap-5">
          <div>
            <label for="exp" class="label">Expiry (MM/YY)</label>
            <input id="exp" name="exp" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" maxlength="5" value="${escapeHtml(state.card.exp)}" class="input" style="height: 2.75rem;" />
          </div>
          <div>
            <label for="cvc" class="label">CVC</label>
            <input id="cvc" name="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="${brand === "amex" ? "1234" : "123"}" maxlength="${expectedCvc}" value="${escapeHtml(state.card.cvc)}" class="input" style="height: 2.75rem;" />
          </div>
        </div>
      </div>

      <div id="card-error" class="hidden mt-4 rounded-lg px-4 py-3 text-sm" style="background: oklch(0.577 0.245 27.325 / 0.1); color: var(--destructive);"></div>

      <div class="mt-10 flex flex-col-reverse sm:flex-row gap-3">
        <button type="button" data-action="back" class="btn btn-outline sm:flex-1">← Back</button>
        <button type="submit" id="pay-btn" ${!cardValid() ? "disabled" : ""} class="btn btn-primary sm:flex-[2]">♥ Donate $${total.toFixed(2)}</button>
      </div>
    </form>`;
}

function renderOtp() {
  const total = finalAmount();
  const slots = [0,1,2,3].map(i => {
    const ch = state.otp[i] || "";
    return `<input data-otp-slot="${i}" type="text" inputmode="numeric" maxlength="1" value="${escapeHtml(ch)}" class="h-14 w-14 rounded-xl border-2 text-center text-2xl font-semibold input" style="height: 3.5rem; width: 3.5rem; padding: 0;" />`;
  }).join("");
  return `
    <form data-form="otp">
      <div class="flex items-center justify-between border-b border-border pb-4">
        <span class="text-sm font-medium text-muted-foreground">Verification</span>
        <div class="text-right">
          <p class="text-xs text-muted-foreground">Total</p>
          <p class="text-2xl font-bold">$${total.toFixed(2)}</p>
        </div>
      </div>
      <div class="mt-6 text-center">
        <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white" style="background: var(--gradient-warm);">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </div>
        <h2 class="mt-5 text-2xl md:text-3xl font-bold tracking-tight">Enter confirmation code</h2>
        <p class="mt-3 text-muted-foreground leading-relaxed">Your bank sent a 4-digit code to confirm this donation. Enter it below to finish.</p>
      </div>
      <div class="mt-8 flex justify-center gap-3">${slots}</div>
      ${formFooter("Back", "Confirm donation", state.otp.length !== 4)}
    </form>`;
}

function renderMailGift() {
  const valid =
    state.info.name.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(state.info.email) &&
    state.address.address1.trim().length > 1 &&
    state.address.city.trim().length > 1 &&
    state.address.state.length === 2 &&
    /^\d{5}(-\d{4})?$/.test(state.address.zip);
  return `
    <form data-form="mail">
      <div class="flex items-center gap-3">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl text-white" style="background: var(--gradient-warm);">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
        </div>
        <h2 class="text-2xl md:text-3xl font-bold tracking-tight">Send a gift by mail</h2>
      </div>
      <p class="mt-3 text-muted-foreground leading-relaxed">Tell us a little about you and where to send your thank-you card. We'll email instructions on where to mail your gift, supplies, or check.</p>
      <div class="mt-8 space-y-5">
        ${inputRow("name", "Full name", state.info.name, { required: true })}
        ${inputRow("email", "Email", state.info.email, { type: "email", required: true })}
        ${inputRow("address1", "Address 1", state.address.address1, { required: true })}
        ${inputRow("address2", 'Address 2 <span class="font-normal text-muted-foreground">— Apt, PO Box, suite, floor, etc.</span>', state.address.address2)}
        <div class="grid grid-cols-2 gap-4">
          ${inputRow("city", "City", state.address.city, { required: true })}
          ${stateSelect("state", state.address.state)}
        </div>
        <div>
          <label for="zip" class="label">ZIP</label>
          <input id="zip" name="zip" required maxlength="10" value="${escapeHtml(state.address.zip)}" class="input max-w-[160px]" />
        </div>
        ${inputRow("phone", "Phone number", state.info.phone, { type: "tel", optional: true })}
      </div>
      ${formFooter("Back", "Send my info", !valid)}
    </form>`;
}

function renderDone() {
  const amt = finalAmount();
  const first = state.info.name ? `, ${state.info.name.split(" ")[0]}` : "";
  const body = amt > 0
    ? `Your gift of <span class="font-semibold text-foreground">$${amt.toFixed(2)}</span> helps a young person find safety and stability tonight.`
    : `We'll email you shortly with where to mail your gift. Your kindness keeps our doors open.`;
  return `
    <div class="text-center py-6">
      <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white" style="background: var(--gradient-warm); box-shadow: var(--shadow-warm);">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <h2 class="mt-6 text-3xl font-bold tracking-tight">Thank you${first}.</h2>
      <p class="mt-3 text-muted-foreground leading-relaxed">${body}</p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <a href="/" class="btn btn-primary">Back home</a>
        <button type="button" data-action="reset" class="btn btn-outline">Give again</button>
      </div>
    </div>`;
}

/* ----- attach handlers ----- */
function attach() {
  // Action buttons
  root.querySelectorAll("[data-action]").forEach(el => {
    el.addEventListener("click", e => {
      const a = el.dataset.action;
      if (a === "choose-money") { state.mode = "money"; state.moneyStep = "amount"; render(); }
      else if (a === "choose-mail") { state.mode = "mail"; render(); }
      else if (a === "back") {
        if (state.mode === "money" && state.moneyStep === "amount") state.mode = "choose";
        else if (state.mode === "money" && state.moneyStep === "mailing") state.moneyStep = "amount";
        else if (state.mode === "money" && state.moneyStep === "card") state.moneyStep = "mailing";
        else if (state.mode === "money" && state.moneyStep === "otp") state.moneyStep = "card";
        else if (state.mode === "mail") state.mode = "choose";
        render();
      }
      else if (a === "back-step") {
        // small underline link in totalBar — same behavior as back
        if (state.mode === "money" && state.moneyStep === "mailing") state.moneyStep = "amount";
        else if (state.mode === "money" && state.moneyStep === "card") state.moneyStep = "mailing";
        render();
      }
      else if (a === "reset") { resetAll(); render(); }
    });
  });

  // Preset amount buttons
  root.querySelectorAll("[data-preset]").forEach(b => {
    b.addEventListener("click", () => {
      state.amount = Number(b.dataset.preset);
      state.custom = "";
      render();
    });
  });

  // Custom amount
  const custom = root.querySelector("#custom");
  if (custom) {
    custom.addEventListener("input", e => {
      state.custom = e.target.value;
      state.amount = "";
      // re-enable button without full re-render
      const submit = root.querySelector('button[type="submit"]');
      if (submit) submit.disabled = finalAmount() <= 0;
      // update total display
      const totalEl = root.querySelector(".text-5xl");
      if (totalEl) totalEl.textContent = `$${finalAmount().toFixed(2)}`;
    });
  }

  // Card field formatting
  const cardNumberEl = root.querySelector("#card-number");
  if (cardNumberEl) {
    cardNumberEl.addEventListener("input", e => {
      const next = e.target.value;
      const brand = detectBrand(next);
      const formatted = formatCard(next, brand);
      state.card.number = formatted;
      // re-render to update brand pills + maxlength + placeholder
      const sel = e.target.selectionStart;
      render();
      const newEl = root.querySelector("#card-number");
      if (newEl) { newEl.focus(); try { newEl.setSelectionRange(sel, sel); } catch {} }
    });
  }
  const expEl = root.querySelector("#exp");
  if (expEl) expEl.addEventListener("input", e => { state.card.exp = formatExpiry(e.target.value); e.target.value = state.card.exp; updatePayBtn(); });
  const cvcEl = root.querySelector("#cvc");
  if (cvcEl) cvcEl.addEventListener("input", e => {
    const brand = detectBrand(state.card.number);
    const max = brand === "amex" ? 4 : 3;
    state.card.cvc = e.target.value.replace(/\D/g, "").slice(0, max);
    e.target.value = state.card.cvc;
    updatePayBtn();
  });
  const cardNameEl = root.querySelector("#card-name");
  if (cardNameEl) cardNameEl.addEventListener("input", e => { state.card.name = e.target.value; updatePayBtn(); });

  // OTP slots
  const otpInputs = root.querySelectorAll("[data-otp-slot]");
  otpInputs.forEach((inp, idx) => {
    inp.addEventListener("input", e => {
      const ch = e.target.value.replace(/\D/g, "").slice(0, 1);
      e.target.value = ch;
      const arr = state.otp.split("");
      arr[idx] = ch || "";
      state.otp = arr.join("").padEnd(0, "").slice(0, 4);
      // also rebuild
      let s = "";
      otpInputs.forEach(x => s += x.value || "");
      state.otp = s;
      const submit = root.querySelector('button[type="submit"]');
      if (submit) submit.disabled = state.otp.length !== 4;
      if (ch && idx < 3) otpInputs[idx + 1].focus();
    });
    inp.addEventListener("keydown", e => {
      if (e.key === "Backspace" && !e.target.value && idx > 0) otpInputs[idx - 1].focus();
    });
    inp.addEventListener("paste", e => {
      e.preventDefault();
      const pasted = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 4);
      otpInputs.forEach((x, i) => x.value = pasted[i] || "");
      state.otp = pasted;
      const submit = root.querySelector('button[type="submit"]');
      if (submit) submit.disabled = state.otp.length !== 4;
      otpInputs[Math.min(pasted.length, 3)].focus();
    });
  });

  // Generic info/address binding
  bindField("#name", v => { state.info.name = v; });
  bindField("#email", v => { state.info.email = v; });
  bindField("#phone", v => { state.info.phone = v; });
  bindField("#address1", v => { state.address.address1 = v; });
  bindField("#address2", v => { state.address.address2 = v; });
  bindField("#city", v => { state.address.city = v; });
  bindField("#state", v => { state.address.state = v; });
  bindField("#zip", v => { state.address.zip = v; });

  // Form submissions
  const form = root.querySelector("form[data-form]");
  if (form) form.addEventListener("submit", onSubmit);
}

function updatePayBtn() {
  const btn = root.querySelector("#pay-btn");
  if (btn) btn.disabled = !cardValid();
}

function bindField(sel, set) {
  const el = root.querySelector(sel);
  if (!el) return;
  el.addEventListener("input", e => {
    set(e.target.value);
    // update validity on submit button without full render
    const submit = root.querySelector('button[type="submit"]');
    if (!submit) return;
    if (state.mode === "money" && state.moneyStep === "mailing") submit.disabled = !mailingValid();
    if (state.mode === "mail") {
      const valid =
        state.info.name.trim().length > 1 &&
        /\S+@\S+\.\S+/.test(state.info.email) &&
        state.address.address1.trim().length > 1 &&
        state.address.city.trim().length > 1 &&
        state.address.state.length === 2 &&
        /^\d{5}(-\d{4})?$/.test(state.address.zip);
      submit.disabled = !valid;
    }
  });
}

function onSubmit(e) {
  e.preventDefault();
  const f = e.target.dataset.form;
  if (f === "amount") {
    if (finalAmount() > 0) { state.moneyStep = "mailing"; render(); }
  } else if (f === "mailing") {
    if (mailingValid()) { state.moneyStep = "card"; render(); }
  } else if (f === "card") {
    if (!cardValid()) { showCardError("Please check your card details."); return; }
    const [mm, yy] = state.card.exp.split("/").map(x => parseInt(x, 10));
    const now = new Date();
    const expDate = new Date(2000 + (yy || 0), (mm || 0), 0);
    if (!mm || mm > 12 || expDate < now) { showCardError("Card is expired or has an invalid expiry date."); return; }
    const btn = root.querySelector("#pay-btn");
    if (btn) { btn.disabled = true; btn.textContent = "Verifying card…"; }
    setTimeout(() => { state.moneyStep = "verifying"; render(); setTimeout(() => { if (state.moneyStep === "verifying") { state.moneyStep = "otp"; render(); } }, 1200); }, 600);
  } else if (f === "otp") {
    if (state.otp.length === 4) { state.mode = "done"; render(); }
  } else if (f === "mail") {
    state.mode = "done"; render();
  }
}

function showCardError(msg) {
  const el = root.querySelector("#card-error");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
}

function resetAll() {
  state.mode = "choose";
  state.moneyStep = "amount";
  state.info = { name: "", email: "", phone: "" };
  state.amount = 50;
  state.custom = "";
  state.address = { address1: "", address2: "", city: "", state: "", zip: "" };
  state.card = { number: "", name: "", exp: "", cvc: "" };
  state.otp = "";
}

render();