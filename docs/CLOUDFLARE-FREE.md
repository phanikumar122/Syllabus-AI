# Deploy on Cloudflare Free

This setup uses Cloudflare Pages Free for the website, Render Free for the existing Docker API, and Firebase Spark for sign-in and Firestore. The included `pages.dev` address provides HTTPS. Cloudflare Containers require Workers Paid, so this guide runs the Docker API on Render. Render Free is suitable for personal and demo deployments with cold starts. [Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Containers pricing](https://developers.cloudflare.com/containers/platform/pricing/) · [Render Free limits](https://render.com/docs/free)

The examples use `https://syllabus-ai.pages.dev` and `https://YOUR-RENDER-SERVICE.onrender.com`. Substitute the actual production URLs throughout.

## 1. Create the Cloudflare Pages project

In Cloudflare, open **Workers & Pages → Create application → Continue to Pages**. Choose **Import an existing Git repository**, connect GitHub, and select **phanikumar122/Syllabus-AI**. [Repository](https://github.com/phanikumar122/Syllabus-AI)

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | React (Vite) |
| Build command | `npm run build` |
| Output directory | `dist` |
| Root directory | Leave blank |
| Build environment variable | `NODE_VERSION=24.23.0` |

Select **Save and Deploy**. Copy the production `pages.dev` URL. Local planning works on the first deployment. Sign-in and server features become available after Steps 2–4. [Pages build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Node version on Pages](https://developers.cloudflare.com/pages/configuration/build-image/)

## 2. Set up Firebase Auth and Firestore

1. Open or create your Firebase project on the Spark plan. Reuse the project that already holds your accounts and cloud workspaces if you are moving the site. Use an explicit project ID in deployment commands. [Firebase Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
2. Under **Project settings → General → Your apps**, register or select a Web app and copy its public configuration.
3. Enable Google and, optionally, GitHub authentication. Add the exact production Pages hostname, such as `syllabus-ai.pages.dev`, to Firebase's **Authentication → Settings → Authorized domains**. For GitHub, set the OAuth app homepage to the production Pages URL and copy the exact Firebase callback URL into GitHub. [Google and GitHub sign-in](GITHUB-SIGN-IN.md)
4. Create the `(default)` Firestore database in Standard edition and Native mode. Spark includes one free database per project within its usage limits. The app sends syllabus files through the API, so Cloud Storage is optional. [Firestore quotas](https://firebase.google.com/docs/firestore/quotas)

From the repository root, with Node.js installed, deploy the repository's Firestore rules and indexes to that project.

```powershell
npm ci
npx firebase login
npx firebase deploy --only firestore:rules,firestore:indexes --project YOUR_FIREBASE_PROJECT_ID
```

## 3. Deploy the Docker API on Render

In Render, choose **New → Web Service** and connect the same GitHub repository on `main`. Select **Docker**, use the root `Dockerfile`, and choose the **Free** instance type. Set the health check path to `/api/health`. You can reuse an existing API service and update its settings. [Render web services](https://render.com/docs/web-services)

In the Render service's **Environment** settings, enter the following values.

```dotenv
NODE_ENV=production
PORT=8080
APP_URL=https://syllabus-ai.pages.dev
FIREBASE_PROJECT_ID=YOUR_FIREBASE_PROJECT_ID
GOOGLE_APPLICATION_CREDENTIALS=/etc/secrets/firebase-admin.json
ALLOW_LOCAL_AI=false
BILLING_REQUIRED=false
NOTIFICATION_WORKER_ENABLED=false
```

Use the Pages origin for `APP_URL`, without any path. In Firebase, open **Project settings → Service accounts → Firebase Admin SDK** and generate a private key for the same project. Upload the JSON to **Render → Environment → Secret Files** as `firebase-admin.json`. Keep the local key outside the repository. [Firebase Admin setup](https://firebase.google.com/docs/admin/setup) · [Render secret files](https://render.com/docs/configure-environment-variables#secret-files)

Deploy the service. Open its `/api/health` URL and check for `"ok": true`. Free instances sleep after 15 minutes of inactivity and can take time to wake on the next request. [Render Free limits](https://render.com/docs/free)

## 4. Connect Cloudflare to Firebase and Render

Open **Settings → Variables and Secrets** in your Pages project and add the following build variables to **Production**.

| Variable | Value |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase Web config `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Web config `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Web config `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Web config `storageBucket`. If absent, use `YOUR_FIREBASE_PROJECT_ID.firebasestorage.app` as an unused config value. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Web config `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | Firebase Web config `appId` |
| `VITE_AI_API_URL` | `https://YOUR-RENDER-SERVICE.onrender.com/api` |

Leave `VITE_FIREBASE_DATABASE_ID` unset for the default database. The public API base must end in `/api`. Vite bundles these settings at build time, so redeploy Pages after saving them. Keep the service-account JSON, provider keys, and private VAPID key on the server. [Pages build variables](https://developers.cloudflare.com/pages/configuration/build-image/)

Use the production Pages hostname for sign-in and API access. The backend accepts the public frontend origin configured in `APP_URL`. If you switch to a custom domain later, update Firebase Authorized domains and the API's `APP_URL`.

## 5. Enable optional integrations

### Gemini

Create an API key in Google AI Studio and set `GEMINI_API_KEY` on Render. Set `GEMINI_MODEL=gemini-3.1-flash-lite` if that model is available on your account. It supports text, images, PDF inputs, and structured output and has a listed Free Tier. Hosted requests require a Firebase account. [Gemini pricing](https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite) · [Gemini model details](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite)

### Stripe

In Stripe test mode, create a recurring Price and enable the customer portal. Set `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, and `STRIPE_WEBHOOK_SECRET` on Render. Point the Stripe webhook to `https://YOUR-RENDER-SERVICE.onrender.com/api/billing/webhook` and enable these events.

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

Leave `BILLING_REQUIRED=false` while testing. Confirm that checkout, the signed webhook, and cancellation update the account in Settings before switching to live keys and prices. Live Stripe payments have processing fees. [Stripe testing](https://docs.stripe.com/testing) · [Stripe pricing](https://stripe.com/pricing)

### Browser push

Run `npm run setup:services` locally to generate a VAPID key pair in your ignored `.env`. Copy `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` to Render and set `VAPID_SUBJECT` to your public HTTPS site URL or `mailto:` contact. Keep the pair stable across deployments. Sign in on the production site, use **Enable this browser**, save delivery preferences, and send a test push. On iOS and iPadOS, install the site to the Home Screen first.

### Email

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` with an authorized sender. Render Free blocks outbound ports `25`, `465`, and `587`. An SMTP provider with STARTTLS on a reachable port such as `2525` can be used from Render. Otherwise, run email delivery from a machine that can reach the provider. Send a test email through Settings when your API host can reach SMTP. Email delivery uses the signed-in account's verified email address. [Render network limits](https://render.com/docs/free)

## 6. Schedule automatic reminders

Keep `NOTIFICATION_WORKER_ENABLED=false` on Render Free. On a machine that stays awake, configure the repository's local `.env` with the same Firebase project, production `APP_URL`, and email or push credentials. Set `GOOGLE_APPLICATION_CREDENTIALS` to the absolute path of the local Admin JSON. Use the same VAPID pair as the API if sending push notifications.

Run the one-shot job to process due reminders. Schedule it every minute using your OS scheduler.

```powershell
npm run notifications:once
```

On Windows, use **Task Scheduler** with the absolute `node.exe` path, `scripts\notifications-once.mjs` as the argument, and the repository root as **Start in**. Configure the task to skip a new run while the previous one is active. Set your time zone and lead time in the app, then test an upcoming session after closing the tab.

If you already own a domain connected to Cloudflare, you can also host the API on an always-on machine through Cloudflare Tunnel. Publish `api.yourdomain.com` to `http://localhost:3001`, run the production API with `NOTIFICATION_WORKER_ENABLED=true`, and update Pages to use `https://api.yourdomain.com/api`. Use the built-in worker on that host or the separate minute job. [Cloudflare Tunnel setup](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel/)

## 7. Check the deployed site

1. Open the production site and use the local planner.
2. Sign in, create a subject, and verify that it loads in another browser with the same account.
3. Open the Render `/api/health` endpoint. If Gemini is configured, try a short syllabus and a chat message while signed in.
4. Verify only the payment and reminder channels you enabled, using your own account and Stripe test mode for payments.

| If you see | Check |
| --- | --- |
| Sign-in buttons are disabled | All six Firebase web settings are present in Pages Production and the latest build includes them. |
| `auth/unauthorized-domain` | The production hostname is in Firebase Authorized domains. |
| Sign-in works but cloud sync fails | Firestore exists, the repository rules are deployed, and all services use the same project. |
| `403` or a CORS error from the API | Render's `APP_URL` is the exact production website origin. |
| API unavailable | Open `/api/health` on Render to check connectivity, then confirm `VITE_AI_API_URL` ends in `/api`. |
| Test push works but automatic reminders do not arrive | The minute job is running, the host is awake, and delivery preferences are saved. |
