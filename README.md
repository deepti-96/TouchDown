# Touchdown

Touchdown is a static relocation-tracking web app for people managing international moves. This build brings onboarding, move details, checklist progress, document handling, and profile management into one guided experience.

This repository contains the shipped frontend artifact rather than the original source codebase. It works best as a deployable UI snapshot for demos, reviews, stakeholder walkthroughs, and lightweight static hosting.

## Best For

This artifact repository is especially useful when you need to:

- preview the current Touchdown UI quickly
- share a static build with reviewers or non-technical stakeholders
- deploy a simple hosted demo without rebuilding from source

## At a Glance

Touchdown currently presents a relocation workflow centered around:

- account registration and sign-in
- destination, visa, arrival-date, and nationality setup
- dashboard task tracking, search, bulk actions, and CSV export
- document upload, organization, and preparation guide downloads
- profile management with prefill and readiness helpers
- data export, backup import review, local sign-out controls, and dark mode support

The app uses hash-based client-side routing, so it can be hosted as a static single-page application without extra rewrite complexity.

## Product Flow

1. Create an account or sign in.
2. Complete onboarding with move details.
3. Review dashboard progress and urgent tasks.
4. Use preparation guides and manage uploaded files.
5. Review profile information from the profile area.

## Quick Preview

Because this repository is already a compiled static build, you can preview it locally with a simple file server. Run the command from the repository root.

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000/](http://localhost:8000/). Opening `index.html` directly over `file://` will not work, because the module scripts and hash routing require an HTTP server.

This command serves the static frontend only. API-backed authentication, profile, task, and document flows require the separately deployed backend/API described below.

## Validating the Build

A lightweight validation script checks that the shipped artifact is intact after manual edits to the compiled assets. Run it from the repository root:

```bash
node test/check.mjs
```

It verifies that the core files exist, the JavaScript bundle parses, the asset references in `index.html` resolve to real files, and key `data-testid` hooks are present and unique. It also checks document metadata (viewport, Open Graph, theme-color, a valid SVG favicon), the stylesheet (`:root` theme tokens, balanced braces, the reduced-motion guard), that external links use `rel="noopener"`, that no `console.log` remains in the bundle, and that retired terminology has not returned. It exits non-zero if any check fails. This validates the build artifact; it is not a substitute for the original source test suites.

## Repository Contents

The repository intentionally stays small and tracks just the shipped app shell plus minimal repo metadata. The `assets/` bundle filenames are content-hashed and change on every rebuild, so the exact names below are specific to the current build.

| Path | Purpose |
| --- | --- |
| `index.html` | Static application entry point |
| `assets/index-CRLi9VJE.js` | Bundled JavaScript application code |
| `assets/index-CVMP6SqA.css` | Compiled stylesheet bundle |
| `favicon.svg` | Accessible SVG favicon with ARIA title |
| `.gitignore` | Local-environment and deploy-artifact exclusions |
| `README.md` | Project documentation and maintenance guide |

## Main App Areas

| Area | What it covers |
| --- | --- |
| Authentication | Login and registration screens with a demo account path and email-based sign-in |
| Onboarding | Destination country, visa type, arrival date, and nationality capture |
| Dashboard | Checklist progress, filtering, search, urgent-task visibility, bulk complete/skip, per-task copy, and CSV export |
| Documents | Preparation guides, document uploads, document category grouping, downloads, and a combined filter reset |
| Profile | Profile details, move details and copy/download tools, profile prefill helpers, collapsible sections, and JSON export |
| Privacy | Local data export, backup import review, and device sign-out controls |

## Routes

The bundled app currently exposes the following client routes.

| Route | Area |
| --- | --- |
| `#/` | Landing page |
| `#/login` | Login |
| `#/register` | Registration |
| `#/onboarding` | Relocation setup |
| `#/dashboard` | Progress dashboard |
| `#/documents` | Preparation guides and document storage |
| `#/profile` | Profile and local privacy tools |

If no hash route is present, the app redirects to `#/`.

## Frontend Deployment Notes

The Touchdown frontend can be deployed to any static hosting provider, including Netlify, Vercel, GitHub Pages, Cloudflare Pages, or S3-backed static hosting. API-backed flows additionally require a separately deployed backend/API.

Deployment checklist:

1. Upload the frontend repository contents as-is.
2. Serve `index.html` as the entry point.
3. Preserve the `assets/` directory structure.
4. Keep `favicon.svg` at the repository root.

Because routing is hash-based, additional SPA rewrite rules are generally not required.

Before sharing a deployment, it is worth quickly checking that:

- the `assets/` directory is intact
- the theme toggle loads correctly on first paint
- hash routes still open the expected screens
- login, registration, and 404 recovery links keep users inside the static app
- API-backed flows are pointed at same-origin paths and require a separately deployed backend/API
- Open Graph metadata is present and its image resolves at the deployed URL (check `/favicon.svg`)
- print output shows content without navigation chrome (Cmd+P / Ctrl+P)
- animations are suppressed when OS reduced-motion is enabled

## Repository Scope

This is not the original development repository. It should be treated as a reviewable frontend artifact and deployable product snapshot.

What is not included here:

- source React components
- build configuration
- test suites
- environment files
- backend services
- deployment automation

## API Data Contract

The frontend is static, but its data-backed flows call a backend/API over HTTP.
This section documents the endpoints the shipped bundle expects, so a backend
can be built or connected to match. All paths are same-origin.

### Authentication

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Sign in with email and password |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/google` | Sign in with Google |

### Resources

Paths are keyed by the signed-in user id (`:userId`) or a record id (`:id`).

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/onboarding/:userId` | Submit onboarding (destination, visa, arrival date, nationality) |
| `GET` | `/api/profile/:userId` | Fetch profile information |
| `POST` | `/api/profile/:userId` | Save profile information |
| `GET` | `/api/tasks/:userId` | List relocation checklist tasks |
| `PATCH` | `/api/tasks/:id` | Update a task's status |
| `GET` | `/api/uploads/:userId` | List uploaded documents |
| `POST` | `/api/uploads/:userId` | Upload a document |
| `GET` | `/api/uploads/file/:id` | Download a document file |
| `DELETE` | `/api/uploads/:id` | Delete a document |

### Export / backup JSON shape

The "Export My Data" action produces a JSON file with this top-level shape. The
backup-import review on the Privacy screen validates against the same shape.

```json
{
  "user": { "...": "account fields, without the password hash" },
  "profile": { "...": "profile information" },
  "tasks": [ "...task records" ],
  "uploads": [ "...upload records" ],
  "exportDate": "ISO 8601 timestamp"
}
```

### Request and response conventions

- Requests and responses use `application/json`.
- Requests are made same-origin; no cross-origin base URL is configured in this build.
- A `401` response is treated as unauthenticated and sends the user back to sign-in.

## Current Limitations

A few boundaries are important to call out clearly when sharing this repo:

- API-backed login, registration, onboarding, dashboard, profile, task, upload, and delete flows require a separately deployed backend/API; none is included in this shipped build
- repository-level edits happen against compiled assets rather than source components
- deeper architecture details are not recoverable from this artifact alone
- validation and behavior changes should be treated as bundle-level patches, not full source maintenance
- backup import only validates and summarizes an exported file; restoring its contents requires the connected backend/API and is not available in this static build

## Current Build Highlights

This snapshot already includes a number of usability and cleanup improvements, including:

- corrected Touchdown-branded export filenames
- improved favicon handling with accessible ARIA attributes
- improved mobile viewport behavior with viewport-fit and iOS home screen support
- persistent dark mode with public and in-app theme toggles
- clearer sign-out and privacy messaging
- more reliable object-URL download flows with safe revoke timing
- stricter document upload validation and error handling
- self-contained stylesheet loading without external font requests
- dashboard search, filter feedback, urgent-task visibility, and richer status cues
- document search with filtered-result feedback and summary badges
- move details, destination copy/download actions, and profile readiness indicators
- removal of stray injected markup and unused font imports from the app shell
- Open Graph meta tags for rich link previews in social media and messaging apps
- modulepreload hint for faster ES module loading
- hash-routed 404 recovery links to keep users inside the SPA
- system-aware theme-color for correct browser chrome on first paint
- cross-browser scrollbar styling with Firefox support
- scrollbar-gutter stability to prevent layout shift on modal open
- search engine discoverability with explicit robots meta
- prefers-reduced-motion support to suppress animations for motion-sensitive users
- dynamic document title updates per route for screen reader navigation
- inline color-scheme declaration to prevent dark-mode FOUC
- print stylesheet that strips navigation chrome for clean printed output
- native app structure with semantic landmarks for assistive technology orientation
- backup import that validates an exported JSON file and summarizes its contents
- dashboard task CSV export of the currently filtered tasks
- bulk "mark all complete" and "skip all" actions for visible tasks
- per-task copy action and a profile export to JSON
- collapsible profile sections with collapse-all and expand-all controls
- dashboard status and category filters that persist across reloads

## Maintenance Notes

When updating this artifact repo, the safest workflow is:

1. Make narrowly scoped edits.
2. Re-verify the shipped bundle after each change.
3. Keep README statements tied to behavior visible in the current build.
4. Avoid describing missing source code, backend behavior, or unreleased features as present.
5. Prefer small, reviewable commit slices when patching compiled assets directly.
6. Re-check the bundled app shell after any manual asset patch.

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the full compiled-asset edit workflow, verification steps, and commit conventions.

## Suggested Next Step

For long-term maintainability, pair this frontend build with the original source repository so future documentation can cover the real stack, setup flow, environment variables, and deployment pipeline.
