# Google and GitHub sign-in

The landing page's **Sign in** button opens the Firebase provider chooser.
Google and GitHub use the same Firebase project and Firestore user profiles.
**Start planning free** opens the browser's local workspace.

## Enable live sign-in

1. In Firebase Console, select the project that will store your accounts and
   workspaces. Open
   **Project settings → General → Your apps**, select a Web app (or register
   one with the `</>` icon), and choose **SDK setup and configuration → Config**.
2. Copy the six public web values into the corresponding `VITE_FIREBASE_*`
   fields in your ignored `.env` for local development. For a hosted site,
   set the values in the frontend build environment.
3. In **Authentication → Sign-in method**, enable Google and GitHub. Store
   GitHub's Client ID and Client Secret in the Firebase provider settings.
4. Copy the exact callback URL shown in the Firebase GitHub provider into
   the GitHub OAuth app's **Authorization callback URL**. For the
   **Homepage URL**, enter your deployed website origin or
   `http://127.0.0.1:3000` for local development.
5. In Firebase **Authentication → Settings → Authorized domains**, add your
   deployed app hostname without a scheme or path. Add `localhost` or
   `127.0.0.1` if you use that hostname for local sign-in.
6. Restart `npm run dev` after updating `.env`. Production builds require
   rebuilding and redeploying the frontend after configuration changes.

Create Firestore and deploy the repo's rules to the same project used by the
frontend. If the API is deployed, use that project for `FIREBASE_PROJECT_ID`
and the Firebase Admin credentials as well. [Cloudflare Free deployment](CLOUDFLARE-FREE.md) · [Firebase and Cloud Run deployment](FIREBASE-PRODUCTION.md)

## Existing accounts

If Firebase reports that the email already belongs to another provider, sign
in using the original provider to open the existing workspace.

## Verification

Test both enabled providers on the final HTTPS site. Create a subject, sign
out, and confirm it loads after signing in again with the same account.
[Firebase Google setup](https://firebase.google.com/docs/auth/web/google-signin) · [Firebase GitHub setup](https://firebase.google.com/docs/auth/web/github-auth)
