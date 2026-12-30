# Real Estate Investment Calculator

A simple, browser-based real estate investment calculator for Hong Kong properties.

## Features

- Calculate Internal Rate of Return (IRR), Net Present Value (NPV), and year-by-year cash flows
- 12 inputs including Hong Kong Property Tax (15% default)
- Screening tab with configurable threshold profiles (pass / marginal) for HK screening metrics
- Optimize tab with a Pareto solver over down payment, rent, and interest rate
- Buy vs Rent tab — owner-occupier comparison of buying and living in a flat versus renting an
  equivalent flat: monthly cashflow per year and the wealth gap at the holding period, with
  stamp duty, property rates, and selling costs included
- HKD currency formatting
- Mobile-responsive layout, with a summary of the result pinned to the top while you type
- Inputs and the active tab persist across reloads — the browser stores them locally, and the
  "Reset inputs" button in the header puts every field back to its default
- No dependencies — pure HTML, CSS, and JavaScript

## Usage

Open `index.html` in any modern browser.

## Stored data

The shared inputs (price, size, rent per sq ft, …) and the active tab are kept in the browser's
`localStorage` under `homer-inputs-v1`, so Homer reopens on the same tab with the same numbers.
The screening thresholds are stored separately under `homer-thresholds-v1` and have their own
reset control. "Reset inputs" restores every property field to its default without changing the
active tab. Nothing leaves the browser.

## Deployment

This site is hosted on GitHub Pages.

To deploy your own version:

1. Fork this repository
2. Go to Settings → Pages
3. Select "Deploy from a branch" and choose `main` / `root`
4. Your calculator will be live at `https://yourusername.github.io/repo-name/`

## Assumptions

- 15% Hong Kong Property Tax (with 20% repairs allowance)
- 7% selling costs (agent fees + closing costs)
- No property taxes beyond input 12, no insurance, maintenance, or HOA

Buy vs Rent tab (owner-occupier):

- Stamp duty (AVD) on purchase: the progressive residential scale effective 26 February 2026 — a flat HKD 100 up to HKD 4M, then progressive bands topping out at 6.5%. The duty is the same whether or not you occupy the flat, and does not depend on buyer status.
- Property rates 3% of gross annual rent
- 7% selling costs if the flat is sold at the horizon
- The renter pays 12 months of rent (vacancy is the landlord's cost)
- Surplus cash on both paths compounds at the discount rate
- Not modelled: insurance, government rent, major repairs beyond the CAPEX reserve
