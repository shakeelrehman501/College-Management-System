# College Management System

Next.js App Router with strict TypeScript, Tailwind CSS, and MongoDB through Mongoose. The web app and authentication API run in one Node.js process.

## Local development

Requires Node.js 22.13 or newer, npm, and a running MongoDB server.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Set `ACCESS_TOKEN_SECRET_KEY` in `.env.local` to a locally generated secret before logging in. If you already have the old server configuration, reuse its `MONGO_URI` and access-token signing key. The default database is `CMS`, and the app continues to use its existing `users` collection. Public student registration is available at `/register` and requires matching `password` and `confirmPassword` fields. The other portals require existing accounts with the corresponding roles and approval flags.

For live verification and password reset emails, set `RESEND_API_KEY` and `EMAIL_FROM` with a sender authorized in Resend. An application can start and support local login and registration without email credentials. Production cookies are Secure by default and expect HTTPS.

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

## Project structure

```text
src/
  app/
    (public)/         Landing page, portal logins, email verification, password reset
    (dashboard)/      Role-specific layouts and dashboard routes
    api/v1/auth/      Authentication handler entry points
  components/         Shared UI
  features/           Screens organized by portal and feature
  server/
    auth/             Validation, session handling, authentication and OTP workflows
    db/               Shared MongoDB connection
    email/            Resend adapter and email templates
    http/             Request parsing and typed API responses
    users/            Mongoose user schema
public/               Static assets
```

The authentication API uses the existing `/api/v1/auth` prefix. `send-reset-otp` requests a code, `verify-reset-otp` checks a code, and `reset-password` accepts `email`, `otp`, and the new `password` and consumes the code on success.

The original dashboards used example data and display-only management controls. Those screens still use sample data. Authentication and account records are backed by MongoDB.
