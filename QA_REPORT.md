# Release Candidate QA Report

## Passed

- JavaScript syntax checks for home, case-study, and project data modules
- HTML duplicate-ID and local-asset validation
- CSS parser validation
- Four project records and circular next-project navigation
- GitHub Pages relative paths and deployment workflow
- Keyboard menu focus containment and Escape handling
- Reduced-motion and reduced-data fallbacks
- Back/forward transition reset
- Dynamic case-study title, description, and canonical metadata
- Mobile-specific layout guards and coarse-pointer cursor removal

## Browser-rendering note

The container Chromium binary does not complete headless rendering in this environment, including for a blank page. Runtime browser screenshots could not be regenerated here. The release was therefore checked through source validation, parsers, link/asset checks, server responses, and defensive runtime changes. A final visual pass should be performed in Chrome/Safari on the deployed preview before replacing the public site.
