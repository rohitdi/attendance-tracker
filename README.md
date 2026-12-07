# attendance-tracker

Lightweight, mobile-friendly student attendance register with daily marking, monthly percentage reports, low-attendance alerts, and CSV export.

## Features

- Manage multiple classes and student rosters locally in the browser (`localStorage`).
- Mobile-first daily marking UI with quick **P / A / L** buttons and one-tap **Mark All Present**.
- Monthly attendance report with per-student breakdown, class average, and `<75%` low-attendance warning.
- One-click monthly CSV report export.
- Pre-loaded with sample classes (`CS-101`, `MATH-202`) so it runs immediately.

![attendance-tracker demo](docs/demo.svg)

## Install

```bash
cd projects/attendance-tracker
npm install
npm run build
```

## Usage

Start the local app:

```bash
npm run dev
```

Or preview the production build:

```bash
npm run preview
```

## Running tests

```bash
npm test
```

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and commit guidelines.

### Good first issues

1. Add a CSV student roster import button (`rollNo,name`) inside the Classes tab.
2. Make the low-attendance threshold (currently `75%`) configurable in the Monthly Report view.
3. Add JSON export/import backup for the entire `AttendanceStore`.

## Roadmap

- [ ] Subject/session-wise multiple slots per day
- [ ] Optional search filter in the student list
- [ ] Printable monthly attendance register view
