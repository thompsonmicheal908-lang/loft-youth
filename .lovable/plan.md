## 1. Real card brand visuals

Replace the current text-in-SVG `BrandLogo` component in `src/routes/donate.tsx` with proper brand-mark SVGs (still inline, no external requests):

- **Visa** — italic wordmark in Visa blue (#1a1f71) with the orange swoosh/underline accent
- **Mastercard** — the two interlocking circles (red #eb001b + yellow #f79e1b, orange overlap) with the "mastercard" wordmark beneath
- **Amex** — blue rounded card (#2e77bb) with white "AMERICAN EXPRESS" stack inside a thin border
- **Discover** — black "DISCOVER" wordmark with the orange ball inside the "O"

The `BrandPill` wrapper stays the same (white tile, highlights the active brand as you type the card number). Sizing tightened so all four pills line up evenly.

## 2. Refresh the Contact section

Right now Contact is just the footer with `#contact`. I'll redesign it (still on the index page, still anchored at `#contact`, no new route) so it actually looks like a contact section instead of a plain footer:

```text
┌─────────────────────────────────────────────────────────────┐
│  GET IN TOUCH                                               │
│  We're here 24/7 — reach out any time                       │
│                                                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │  📞 Call     │ │  📍 Visit    │ │  🕐 Hours    │        │
│  │ (509) 876... │ │ 534 S 3rd... │ │ Open 24h     │        │
│  │ Tap to call  │ │ Get directions│ │ Every day    │        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
│                                                             │
│  [ Call us now ]   [ Donate ]                               │
└─────────────────────────────────────────────────────────────┘
   ─── slim footer below: logo · operated by · copyright ───
```

Details:
- New full-width `#contact` section with the warm gradient background used elsewhere on the page, soft rounded contact cards, hover lift, icons in tinted circles
- Two prominent CTAs (Call now → `tel:`, Donate → `/donate`)
- The old footer shrinks to a slim strip underneath with just the brand line, "Operated by Catholic Charities…", and copyright — no longer doing double duty as the contact block

## Files touched

- `src/routes/donate.tsx` — rewrite the four `BrandLogo` SVG branches
- `src/routes/index.tsx` — replace the current footer/contact block with the new contact section + slim footer
