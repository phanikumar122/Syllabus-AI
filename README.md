# Syllabus AI

Syllabus AI is a study planner for turning coursework and exam dates into a weekly schedule. The landing page includes an interactive sample planner. The workspace includes subjects, editable study sessions, a calendar, and progress tracking. Manual planning and JSON export work locally in the browser.

## Run locally

Use Node.js 22.12 or later. Node.js 24 is recommended.

```powershell
npm ci
npm run dev
```

Open [the web app](http://127.0.0.1:3000/). Vite serves the frontend on port 3000 and proxies `/api` requests to Express on port 3001. **Start planning free** opens local setup. **Explore the dashboard** opens the sample workspace.

To configure optional services, run `npm run setup:services` and fill in the settings you need in the ignored `.env`. The script preserves existing values and creates a VAPID key pair if needed. Restart the dev server after changing environment variables. [.env.example](.env.example)

## Deploy

- **Cloudflare Free** hosts the Vite site on Pages, the Docker API on Render Free, and accounts and data on Firebase Spark. The guide includes the build settings, secrets, and a way to run reminders on an existing machine. [Cloudflare Free deployment](docs/CLOUDFLARE-FREE.md)
- **Firebase Hosting and Cloud Run** serve the site and API from one origin and run reminders with Cloud Scheduler. This setup requires a Google Cloud billing account. [Firebase and Cloud Run deployment](docs/FIREBASE-PRODUCTION.md)

For split hosting, `VITE_AI_API_URL` is the public backend URL **including `/api`**. Set the backend's `APP_URL` to the public website origin. Vite reads `VITE_` variables at build time, so rebuild after changing them. Store Gemini keys, Firebase Admin credentials, Stripe secrets, SMTP passwords, and private VAPID keys on the backend.

## Accounts and data

Google and GitHub sign-in use Firebase Authentication. Enable the providers and add the website hostname to Firebase's authorized domains. Deploy the included Firestore rules to the same project. For the API, set `FIREBASE_PROJECT_ID` and provide Firebase Admin credentials through Application Default Credentials or `GOOGLE_APPLICATION_CREDENTIALS`. [Google and GitHub sign-in](docs/GITHUB-SIGN-IN.md)

Local workspaces are scoped to the browser and site origin. Use **Settings → Export workspace** to save a copy before switching hosts or resetting data. Account workspaces use versioned records in Firestore. Existing legacy syllabus, topic, and progress records can be read into a new account workspace. The app keeps a local recovery copy for unsent cloud edits and detects conflicting revisions.

## Optional services

| Feature | Setup |
| --- | --- |
| Syllabus extraction and AI Coach | Set `GEMINI_API_KEY` and select a model with `GEMINI_MODEL`. Hosted AI requests require a signed-in Firebase user. For local development only, `ALLOW_LOCAL_AI=true` enables loopback requests without sign-in. |
| Stripe subscriptions | Use test-mode keys, a recurring price, the customer portal, and the signed webhook before enabling live billing. `BILLING_REQUIRED` defaults to `false`. |
| Email and Web Push | Configure a TLS SMTP provider or Web Push VAPID keys. Sign in and opt in from **Settings**. Use the delivery test controls before scheduling reminders. |
| Scheduled reminders | Run the built-in worker on an always-on API host, or run `npm run notifications:once` every minute from a separate scheduler. Enable one runner for the deployment. |

AI extraction accepts TXT, PDF, DOCX, PNG, JPEG, and WebP up to 10 MB. Review the extracted topics and estimates before building the plan. For reminders, set your account time zone and lead time in **Settings**. Weekly digests use recorded study time and are delivered in the account's Monday window. [Provider configuration](docs/CLOUDFLARE-FREE.md#5-enable-optional-integrations)

Run `npm run services:check` with your local service configuration to check provider readiness. It prints status without printing credentials. If Gemini is configured, it makes a small provider request. Verify sign-in, sync, delivery, and billing separately on your deployed site.

## Validate

```powershell
npm run typecheck
npm run lint
npm test
npm run test:rules
npm run test:e2e
npm run test:production
```

The Firestore rules tests use a local emulator with the `demo-syllabus-ai` project and require Java 21 or later. The browser tests use Chrome locally and Playwright Chromium in CI. Local screenshots, study exports, and scratch files under `output/` and `tmp/` are ignored by Git.

## Project layout

- `src/components/LandingPage.tsx` and `WorkspacePreview.tsx` contain the landing page and its interactive sample.
- `src/components/ProductViews.tsx`, `src/hooks/useDemoState.ts`, and `src/domain/` contain the workspace, persistence, and scheduling logic.
- `src/services/workspaceService.ts` handles Firestore workspace reads, saves, and legacy migration.
- `server/` contains the Express API, billing, and reminder delivery. `public/sw.js` handles browser push notifications.
- `firestore.rules` protects account workspaces and server-owned records. `Dockerfile` builds the API runtime.
- `docs/` contains deployment and sign-in guides.
