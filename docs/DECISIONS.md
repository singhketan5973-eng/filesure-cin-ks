# Technical Decision Log

## FileSure CIN / LLPIN Checker

This document records the important technical and architectural decisions made during the development of the FileSure CIN / LLPIN Checker, including the reasoning behind each decision and the verification performed.

## 1. Technology Stack

**Decision:** Use React, Vite and JavaScript.

**Reasoning:**
- React provides a component-based approach for building the dashboard.
- Vite offers a lightweight development environment and production build process.
- JavaScript keeps the implementation consistent with the existing validation engine.
- CSS provides control over the dashboard appearance and themes.

**Verification:** The application runs successfully using Vite, and the production build completes successfully.

## 2. Preserve the Existing Validation Engine

**Decision:** Keep the existing CIN/LLPIN validation engine unchanged while integrating it with the React interface.

**Reasoning:**
- The validation engine already contained the core identifier validation logic.
- Keeping it independent avoids unnecessary changes to tested functionality.
- The frontend can consume the engine through its existing exports.

**Verification:** The engine's automated tests continue to pass after frontend integration.

## 3. Client-Side Validation Architecture

**Decision:** Perform identifier validation entirely in the browser.

**Reasoning:**
- CIN and LLPIN format validation does not require a backend.
- Avoids unnecessary server infrastructure.
- Identifier inputs do not need to be transmitted to an external service for structural validation.

**Verification:** The application performs validation locally without requiring a backend API.

## 4. Separate Single and Bulk Validation

**Decision:** Provide separate interfaces for individual and bulk validation.

**Reasoning:**
- Single validation offers a straightforward experience for checking one identifier.
- Bulk validation supports multiple identifiers through newline-separated input.
- Separate components make the application easier to maintain.

**Verification:** Both validation workflows were implemented and tested.

## 5. Bulk Processing Limit

**Decision:** Set a maximum of 1,000 entries per bulk validation submission.

**Reasoning:**
- Provides a practical limit for browser-based processing.
- Helps avoid unnecessarily large submissions that could affect interface responsiveness.

**Verification:** Bulk utility tests cover input parsing and validation behaviour.

## 6. Duplicate Detection and CSV Export

**Decision:** Include duplicate detection and CSV export in bulk validation.

**Reasoning:**
- Duplicate detection helps users identify repeated identifiers.
- CSV export allows validation results to be retained and analysed outside the application.

**Verification:** Bulk utility tests cover summary generation and CSV output.

## 7. Validation History

**Decision:** Include a validation history feature.

**Reasoning:**
- Allows users to review previously performed validations.
- Makes the application more useful for repeated checking.
- Keeps history functionality separate from the validation engine.

**Verification:** History utility tests pass, and the history interface is integrated into the dashboard.

## 8. Light and Dark Themes

**Decision:** Support both light and dark themes.

**Reasoning:**
- Gives users control over the dashboard appearance.
- CSS variables allow theme colours to be managed consistently.
- Browser local storage preserves the selected theme between visits.

**Verification:** Theme switching and theme persistence were implemented in the application.

## 9. Automated Testing

**Decision:** Use Vitest for automated testing.

**Reasoning:**
- Vitest integrates well with the Vite development environment.
- Automated tests help detect regressions in validation and utility functions.
- Testing provides confidence when integrating new features.

**Verification:** The completed project test suite reports 64 passing tests.

## 10. Production Build Verification

**Decision:** Verify the application using the production build process before publishing.

**Reasoning:**
- A successful development server alone does not guarantee that the production build will work.
- Production build verification helps identify compilation and integration problems.

**Verification:** `npm run build` completed successfully.

## 11. Git and GitHub Version Control

**Decision:** Use Git for local version control and GitHub for public source-code hosting.

**Reasoning:**
- Git tracks project changes.
- GitHub provides a publicly accessible repository.
- Version control makes future updates and collaboration easier.

**Verification:** The project was committed locally and successfully pushed to the public GitHub repository.

Repository: https://github.com/singhketan5973-eng/filesure-cin-ks

## 12. Scope and Validation Limitations

**Decision:** Restrict the current application to structural and format validation.

**Reasoning:**
- Authoritative MCA database integration is outside the current project scope.
- A structurally valid identifier does not establish that an entity is registered or currently active.
- Avoiding unsupported claims makes validation results more transparent.

**Verification:** The README documents these limitations.

## 13. Rejected or Deferred Approaches

The following approaches were not included in the current implementation:

- **MCA database integration:** Deferred because authoritative live data access is outside the current scope.
- **Backend API:** Not required for the current client-side validation functionality.
- **User authentication:** Not required for the current assignment.
- **File upload for bulk validation:** Deferred in favour of newline-separated text input.
- **Additional export formats:** Deferred; CSV export covers the current requirement.

## Conclusion

The implementation prioritises separation of concerns, preservation of the existing validation engine, browser-based processing, automated testing and maintainability.

The major technical decisions were made to deliver a functional and reliable CIN/LLPIN validation dashboard within the assignment scope.
