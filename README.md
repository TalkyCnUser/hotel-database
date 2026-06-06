# Raffles Hotel Data Command Center

A browser-based hotel management dashboard for tracking operations, finances, occupancy, staff attendance, and generating standard hotel reports.

All data is user-editable through the Settings page and persisted in the browser's localStorage.

## Live Demo

Open `raffael/index.html` in any modern browser. No build step or server is required.

## Features

- Dashboard with key hotel KPIs: Occupancy, RevPAR, ADR, Revenue, Expenses, Net Profit
- Financial overview with revenue vs expense trends and cost breakdown
- Occupancy floor plan visualization and room-type analytics
- Staff directory and daily attendance tracking
- Monthly attendance summary with exportable CSV
- Report generation: Balance Sheet, Income Statement (P&L), Cash Flow Statement
- One-click CSV export for tables and reports

## Data Management

All numbers are entered by you. No mock data is hard-coded into the views.

Open the **Settings** page to configure:

- Hotel configuration: total rooms, room types, and base prices
- Department list
- Staff directory
- Daily operating data: occupancy, ADR, revenue by category, expenses by category
- Balance sheet items: assets, liabilities, and equity

Use the **Load Demo Data** button to pre-fill example records for exploration. Use **Clear All Data** to reset everything. You can also export and import the entire dataset as JSON for backup.

## Tech Stack

- HTML5 + vanilla JavaScript
- Tailwind CSS (via CDN)
- Chart.js (via CDN)
- Font Awesome (via CDN)
- Data persistence via localStorage

## How to Run

Open directly in a browser:

```bash
# On macOS / Linux
open raffael/index.html

# On Windows
start raffael/index.html
```

Or serve locally:

```bash
cd raffael
npx serve .
```

Then visit `http://localhost:3000`.

## Notes

- Dashboard charts render based on the daily operating data you enter.
- The occupancy floor plan reflects the most recent day's `occupied` count from your data.
- Attendance records are stored per date and summarized in the monthly view.
