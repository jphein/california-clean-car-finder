# California Clean Car Finder

**Find, compare, and research clean vehicles in California — with transparent incentive, dealer, availability, and recall evidence.**

A community digital-equity project of [TechEMPOWER / TechPorch](https://techporch.org), designed to make affordable electric vehicles and plug-in hybrids easier to find and purchase. It is an independent research tool, not a dealer, grant administrator, or government endorsement.

[**Open the live Finder**](https://california-clean-car-finder.techempower-2586.chatgpt.site) · [**Browse the public vehicle database**](dist/catalog.json) · [**Maintenance workflow**](scripts/README.md)

## Features

- Browse used battery EVs, electric trucks and plug-in hybrids across California; filter by model, price, mileage order, drivetrain, dealer route and listing status.
- Screen possible vehicle matches for **DCAP**, **MyFirstEV**, **RIDEca**, and **PG&E's pre-owned EV rebate**. These are preliminary vehicle screens, not applicant or transaction approvals.
- Compare manufacturer-advertised or documented features such as battery capacity, original EPA range, towing capability, certified pre-owned claims and heated seats.
- See dated VIN recall evidence, dealer-reported sold status, unavailable or uncertain listings, and original seller links. Historical sold records remain visible.
- Track the statewide dealer-inventory review with separate complete, partial, unresolved, service-only and duplicate categories.

## Data and methodology

The portable database lives in [`dist/catalog.json`](dist/catalog.json). It is a dated research snapshot, not a real-time inventory feed or full census of every eligible California vehicle.

| Data | Description |
| --- | --- |
| `inventory` | VIN-keyed vehicle records with price, mileage, powertrain, seller link, dealer route, availability and recall evidence; optional equipment and certification facts |
| `audit` | Published individual dealer-review rows, source links, review states and available evidence |
| `coverage` | Statewide roster crosswalk totals and review date |
| `sources` / `methodUrl` | Published source and methodology references |

**Initial GitHub snapshot (December 30, 2026):** 428 distinct VINs; 156 of 570 printed DCAP roster entries fully reviewed (27.4%). 342 partial, 66 unresolved or out-of-scope, one service-only and five duplicate/alias records. **Latest refresh (December 30, 2026):** 458 tracked VINs, 161 complete reviews (28.2%), 339 partial, 63 unresolved/out-of-scope, two service-only and five duplicate/alias records. Counts may change on future refreshes. The [570-entry official roster crosswalk](dist/roster-crosswalk.json) preserves printed order and preliminary name-match candidates; a suggested match is not a completed inventory review.

### Where the information comes from

The catalog is assembled from public, branch-specific dealer inventory pages and structured dealer inventory feeds, public listing discovery, official program documentation and VIN-specific recall checks. Search and research passes may use agents and public-source extraction; there is no universal dealer inventory API, and this repository does not contain a standalone automated crawler or private commercial inventory feed. The website itself reads the local JSON catalog; it does not call live vehicle-search services or transmit eligibility questionnaire answers.

Seller facts and program eligibility are tracked separately. An inaccessible page is not evidence of a sale, a roster-listed seller is not proof that a specific car qualifies, and a recall result is not a title or condition report. Battery capacities and ranges are original vehicle specifications, not measured battery health. All prices should be confirmed with the seller; no grant or rebate is automatically deducted.

Official starting points:

- [Driving Clean Assistance Program (DCAP)](https://drivingcleanca.org/about-us/dcap-eligibility/) and [participating dealer roster](https://drivingcleanca.org/vehicles/dealership-network/)
- [MyFirstEV](https://ww2.arb.ca.gov/myfirstev) and [participating manufacturers](https://ww2.arb.ca.gov/myfirstev-participating-manufacturers)
- [RIDEca eligibility and application](https://rideca.org/eligibility)
- [PG&E pre-owned EV rebate](https://evrebates.pge.com/program-requirements)
- [NHTSA VIN recall lookup](https://www.nhtsa.gov/recalls)

## Run locally

The Finder is a buildless, responsive static site using HTML, CSS, JavaScript and JSON. No API keys, backend or package installation are required.

```sh
git clone https://github.com/jphein/california-clean-car-finder.git
cd california-clean-car-finder
python3 -m http.server 8000 --directory dist
```

Open <http://localhost:8000>. For a static web host, publish the contents of `dist/` as a directory, keeping the relative paths and `catalog.json` together. The project can be hosted alongside other TechPorch pages without the current hosted Finder service.

## Project structure

```text
dist/
  index.html                 Vehicle browser and dealer audit
  app.js / app.css           Filters, badges, presentation
  catalog.json               Public VIN and dealer dataset
  roster-crosswalk.json      Official roster rows and preliminary mappings
  incentives.html            Program guide and eligibility screener
  eligibility.js             Preliminary screening logic
  buying-routes.html         Direct dealer and broker information
  specs.js                   Vehicle-specification references
scripts/
  catalog-workflow.cjs       Guarded VIN merge, coverage updates and validation
  catalog-workflow.test.cjs  Regression checks
  README.md                  Refresh and publication workflow
```

## Maintain and validate the database

Use Node.js (no third-party packages) and review [the workflow documentation](scripts/README.md) before changing records. Fresh research produces dated evidence patches; the merge script deduplicates exact VINs and preserves saved-card identities and historical statuses. The dealer-coverage script applies evidence-backed transitions without double-counting.

```sh
node scripts/catalog-workflow.cjs merge /absolute/path/to/vehicle-patch.json
node scripts/catalog-workflow.cjs coverage /absolute/path/to/coverage-patch.json
node scripts/catalog-workflow.test.cjs
node scripts/catalog-workflow.cjs validate
```

Do not include personal buyer information, credentials, private shortlists, home locations, or negotiated private offers in a public patch. Never mark a vehicle sold or clear an open recall without the appropriate dated source evidence. Review current official program rules before editing incentive screens.

## Feedback and corrections

Found an outdated listing, incorrect vehicle detail or dealer coverage issue? [Open a GitHub issue](https://github.com/jphein/california-clean-car-finder/issues) with the public VIN or dealer name, original source URL, the correction and the date. Please omit private applicant and personal information.

This project is intended to help people make informed decisions. Confirm funding, eligibility, title, recalls, stock, fees and final transaction terms before purchase.
