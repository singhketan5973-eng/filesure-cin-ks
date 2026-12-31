**Live Demo:** https://filesure-cin-ks.vercel.app

**GitHub Repository:** https://github.com/singhketan5973-eng/filesure-cin-ks

# FileSure CIN / LLPIN Checker

A professional corporate identifier validation dashboard built with React, Vite and JavaScript.

FileSure CIN / LLPIN Checker helps users validate the structure and format of Indian Corporate Identification Numbers (CIN) and Limited Liability Partnership Identification Numbers (LLPIN).

## Features

- **Single validation:** Validate an individual CIN or LLPIN.
- **Bulk validation:** Validate multiple identifiers by entering one identifier per line.
- **Automatic type detection:** Identify CIN and LLPIN inputs.
- **Validation results:** Display valid and invalid results with relevant explanations.
- **Duplicate detection:** Identify repeated identifiers in bulk submissions.
- **Summary dashboard:** View total, valid, invalid and duplicate counts.
- **CSV export:** Export bulk validation results.
- **Validation history:** Review previously performed validations.
- **Theme switching:** Switch between light and dark modes.
- **Responsive interface:** Professional dashboard layout.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| CSS | Styling and themes |
| Vitest | Automated testing |
| Lucide React | Interface icons |

## Getting Started

### Prerequisites

- Node.js
- npm
- Git (optional)

### Installation

Clone the repository:

```bash
git clone https://github.com/singhketan5973-eng/filesure-cin-ks
```

Navigate into the project directory:

```bash
cd filesure-cin
```

Install dependencies:

```bash
npm install
```

### Run the application

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Testing

Run the automated test suite:

```bash
npx vitest run
```

The project currently has **64 passing automated tests** covering the validation engine, bulk validation utilities and validation history utilities.

## Production Build

Generate the production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The generated production files are placed in the `dist` directory.

## Project Scope and Limitations

This application performs **identifier format and structural validation**.

It does not connect to the Ministry of Corporate Affairs (MCA) database and does not verify:

- Whether a company or LLP is actually registered.
- Whether an entity is currently active or inactive.
- Whether a company is currently listed on a stock exchange.
- Whether the identifier belongs to a particular company.

A structurally valid identifier should not be interpreted as proof of actual registration or current legal status.

## Architecture

The project separates the validation engine from the React interface.

- **Validation engine:** Contains the identifier normalization and validation logic.
- **Utility modules:** Handle bulk processing, summaries, CSV generation and validation history.
- **React components:** Provide the single-validation, bulk-validation and history interfaces.
- **Styling:** Provides the dashboard layout and light/dark themes.

The validation engine is designed to work independently of the user interface.

## Future Improvements

- Integration with an authoritative MCA data source, subject to availability and access.
- Additional validation coverage and reference-data verification.
- More export formats.
- Enhanced accessibility and browser-level testing.

## Author

Developed as part of the FileSure CIN Checker assignment.

