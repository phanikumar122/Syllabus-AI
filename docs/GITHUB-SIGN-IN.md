# Google and GitHub sign-in

The landing page's **Sign in** button opens a provider chooser. Google and
GitHub use the same Firebase authentication state and user profile storage.
**Start planning** still supports local onboarding when Firebase is unconfigured.

## Enable live sign-in

1. In Firebase Console, select the project where you enabled GitHub. Open
   **Project settings → General → Your apps**, select a Web app (or register
   one with the `</>` icon), and choose **SDK setup and configuration → Config**.
2. Copy the six web configuration values into the matching `VITE_FIREBASE_*`
   fields in your local, ignored `.env`. Keep all values from the same project.
   Do not paste private OAuth credentials into the web configuration.
3. In **Authentication → Sign-in method**, enable Google and GitHub. GitHub's
   Client ID and Client Secret belong in its Firebase provider configuration.
4. Copy Firebase's exact GitHub callback URL into your GitHub OAuth app's
   **Authorization callback URL**. The **Homepage URL** is your app origin,
   such as `http://localhost:3000` for local development.
5. In Firebase **Authentication → Settings → Authorized domains**, add
   `localhost`, `127.0.0.1` if you use it, and your deployed app domain.
6. Restart `npm run dev` after updating `.env`. Production builds require
   rebuilding and redeploying the frontend after configuration changes.

The callback URL supplied during setup belongs to `gen-lang-client-0377622087`.
The repository's `.firebaserc` currently selects `syllabus-ai-c35aa` for
deployment. Confirm your intended project before deploying; enable Firestore
and deploy its rules in the same project used by the frontend.

## Existing accounts

If Firebase reports an account already exists with another provider, sign in
with that original provider to access the existing workspace. Automatic
linking between Google and GitHub accounts is not implemented.

## Verification

The browser tests cover both provider choices, busy state, unconfigured
sign-in, keyboard dismissal, and the landing entry point on a narrow screen.
Live OAuth requires the configured Firebase project and a real GitHub account;
automated browser tests do not authorize an external account.
