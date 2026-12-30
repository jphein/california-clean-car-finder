# California Clean Car Finder

An independent TechEMPOWER / TechPorch project to help Californians compare advertised electric and plug-in hybrid vehicles, dealer routes, recall evidence and potential purchase incentives. It is not a statement of vehicle availability or program approval.

## Run locally

No external dependencies or build step are required. With Python 3:

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000 in a browser.

## Data

`dist/catalog.json` is the public data snapshot, keyed by VIN. It includes vehicle listings, dated status and recall evidence, dealer coverage records and counts. Sold cars remain in the historical catalog; provisional listings are not verified in stock. On December 30, 2026, the snapshot contains 428 listings, 156 complete public inventory reviews, 342 partial reviews, 66 unresolved or out-of-scope entries, one verified service-only entry and five duplicates/aliases (570 roster entries in all).

The app applies preliminary vehicle criteria for DCAP, MyFirstEV, PG&E and RIDEca. Eligibility depends separately on official program rules, the applicant, the exact vehicle and transaction. No grant or rebate is deducted from listed prices. Vehicle specifications are original model specifications, not measured battery health.

## Maintenance

See [the refresh workflow](scripts/README.md). All catalog modifications should use the VIN merge and roster-coverage scripts. Run the tests before publishing:

```sh
node scripts/catalog-workflow.test.cjs
node scripts/catalog-workflow.cjs validate
```

The live site: https://california-clean-car-finder.techempower-2586.chatgpt.site

The data is a dated public research snapshot, not a complete statewide inventory. Private buyer details and the private watch list are not part of this repository.
