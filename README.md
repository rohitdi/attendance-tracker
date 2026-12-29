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

### Import a class roster

In **Classes**, select a class and choose **Import CSV**. Use one student per line
with a `rollNo,name` header. Quote names that contain a comma.

```csv
rollNo,name
05,"Reed, Sam"
06,Jo Lee
```

The import appends students without changing attendance. A missing field or a
duplicate roll number in the file or selected class cancels the entire import.

## Running tests

```bash
npm test
```

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and commit guidelines.

### Good first issues

1. Make the low-attendance threshold (currently `75%`) configurable in the Monthly Report view.
2. Add JSON export/import backup for the entire `AttendanceStore`.

## Roadmap

- [ ] Subject/session-wise multiple slots per day
- [ ] Optional search filter in the student list
- [ ] Printable monthly attendance register view
