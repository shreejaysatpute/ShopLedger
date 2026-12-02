# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express point-of-sale and Khata ledger app. The entry point is `server.js`; `config.js` holds shop, tax, coupon, and inventory settings. API handlers are in `routes/`; business logic and JSON persistence are in `lib/`. The browser interface lives in `public/` (`index.html`, `js/app.js`, `css/style.css`). Runtime records are stored in `data/db.json`. Architecture reference: `docs/architecture.svg`. No test directory or test files are currently present.

## Build, Test, and Development Commands

- `npm start` starts the Express server on port 3000, or the port set by `PORT`.
- `npm test` is currently a placeholder that exits with an error; there is no configured test suite.
- There is no build or lint command configured. Do not treat a successful install or start as a substitute for tests.

## Coding Style & Naming Conventions

Match the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Use lowercase file names such as `pricing.js`; export library functions through `exports.name` and keep route handlers grouped by resource. Keep calculations in `lib/` rather than duplicating them in routes or UI. No formatter or linter is configured.

## Testing Guidelines

There is no established framework, coverage target, or test naming pattern. For changes, manually review affected paths and add focused automated tests when introducing a test framework is in scope. Pricing, GST, coupon, stock, cancellation, and Khata changes should cover boundary cases such as rounding, credit limits, and insufficient stock. Avoid modifying live-looking records in `data/db.json` during checks.

## Commit & Pull Request Guidelines

Recent history uses short, lowercase, descriptive subjects (for example, “support hsn gst slabs and coupon maxDiscount caps”). Follow that pattern and state the behavior changed. Pull requests should explain the user-visible change, list relevant routes or modules, note validation performed and known gaps, and include UI screenshots when the interface changes. Link an issue when one exists.

## Security & Data Handling

Keep secrets and deployment-specific values out of source control; `config.js` currently contains an admin key and should be handled cautiously. The JSON database contains customer and sales data: use synthetic data for development, and take care not to expose or overwrite operational records.

