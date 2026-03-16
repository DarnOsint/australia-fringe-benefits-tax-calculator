## 💖 Support This Free Tool — Donate to Keep It Running!

This tool is 100% free. If it saved you time or money, please consider a small donation:

- **Bitcoin (BTC):** `bc1pzwa89e05x3ym25729tdduc0t77ktpe2xf24mwlw6ryamx3dz6v9q478eul`
- **Solana (SOL):** `DScse4Skd1JpW3sc7RrdMeJdZVkUpXw6X98B28Uv9Gmp`

Your support keeps this project free for everyone. Thank you! 🙏

---

# FBT Calculator Australia 2025 | Fringe Benefits Tax Estimator

A free, accurate, and easy-to-use **Fringe Benefits Tax (FBT) Calculator** for Australian employers and employees — covering the **2024–25 FBT year** (1 April 2024 to 31 March 2025).

> Or simply visit: https://DarnOsint.github.io/australia-fringe-benefits-tax-calculator

---

## Features

- **Car Benefit Calculator** — Statutory method (20% flat rate) with private use days and employee contributions
- **Operating Cost Method** — Logbook-based calculation using total operating costs and private use percentage
- **Loan Benefit Calculator** — Uses the ATO 2024–25 benchmark rate of 8.77% p.a.
- **Expense Payment Benefit** — Type 1 (GST-creditable) and Type 2 (no GST credit) gross-up
- **Property Benefit Calculator** — GST-inclusive or exclusive market value with gross-up
- **Residual Benefit Calculator** — Catch-all for all other benefit types
- **EV Exemption Check** — Battery EV, hydrogen fuel cell EV, and PHEV exemption status (under LCT threshold of $89,332)
- **Employee Contribution Offset** — Calculates how contributions reduce FBT payable
- **Gross-Up Calculations** — Type 1 rate: 2.0802 | Type 2 rate: 1.8868
- **FBT Rate 2025** — 47% (matching the top marginal income tax rate + Medicare levy)
- **Dark Mode UI** — Easy on the eyes for long calculation sessions
- **Mobile-First Responsive Design** — Works on any device, no app install required
- **No data sent to any server** — All calculations run locally in your browser
- **Instant results** — No loading, no waiting

---

## Install & Run Locally

```bash
# Clone the repository
git clone https://github.com/DarnOsint/australia-fringe-benefits-tax-calculator.git

# Enter the directory
cd australia-fringe-benefits-tax-calculator

# Open in your browser (no build step required)
open index.html
```

Or with a local server:

```bash
# Using Python 3
python3 -m http.server 8080
# Then visit: http://localhost:8080

# Using Node.js (npx)
npx serve .
# Then visit: http://localhost:3000
```

---

## FBT Reference Data (2024–25)

| Parameter | Value |
|---|---|
| FBT Rate | 47% |
| FBT Year | 1 April 2024 – 31 March 2025 |
| Type 1 Gross-Up Rate (GST creditable) | 2.0802 |
| Type 2 Gross-Up Rate (no GST credit) | 1.8868 |
| Car Statutory Fraction | 20% (flat, post-2014) |
| Loan Benchmark Interest Rate | 8.77% p.a. |
| LCT Threshold (EV exemption) | $89,332 |

---

## How FBT Is Calculated

**FBT Payable = Taxable Value × Gross-Up Rate × 47%**

- **Car Benefit (Statutory Method):** `(Base Value × 20%) × (Days Private Use / 365) − Employee Contributions`
- **Loan Benefit:** `(Loan Amount × 8.77%) − Interest Actually Paid`
- **Expense/Property/Residual:** `Employer-paid amount (grossed up at Type 1 or Type 2 rate)`

---

## License

MIT License — Copyright (c) 2025 DarnOsint

See [LICENSE](LICENSE) for full terms.
