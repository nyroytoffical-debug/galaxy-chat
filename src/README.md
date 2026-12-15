# Galaxy Chat

Galaxy Chat is a branded community-chat starter with a React web app, an installable Progressive Web App (PWA), and an Electron desktop wrapper. It uses the supplied galaxy mascot as its app identity and a space-blue / violet / pink visual system.

## Run the website locally

Requirements: Node.js 20+ recommended.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Install it like an app from the website

Build and deploy the site over HTTPS:

```bash
npm run build
```

Publish the contents of `dist/` to a static web host. On supported browsers, visitors can choose **Install app** / **Add to Home Screen**. The manifest, icons, and basic service worker are included.

## Run the desktop app in development

```bash
npm run desktop:dev
```

## Build desktop installers

```bash
npm run desktop:dist
```

Electron Builder writes installers to `release/`. Build each operating system on its supported build environment for the most reliable result (Windows installer on Windows, macOS DMG on macOS, Linux AppImage on Linux).

## Connect real account authentication (Supabase)

1. Create a project at [Supabase](https://supabase.com/).
2. In the Supabase SQL Editor, run the complete `supabase/schema.sql` file. It creates the profile table and a database trigger that creates a profile from the signup username.
3. Copy `.env.example` to `.env` in the project root.
4. In Supabase **Project Settings → API**, copy the Project URL and the publishable/anon key into `.env`:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```

5. In Supabase **Authentication → URL Configuration**, set your local Site URL to `http://localhost:5173` and add your deployed website URL plus `http://localhost:5173/**` to the allowed redirect URLs. Add the production domain before launch.
6. In **Authentication → Providers → Email**, enable email signups and keep email confirmation enabled. Configure SMTP/custom email delivery before public launch so confirmation and password reset messages reliably reach users.
7. Restart the dev server after changing `.env`:

   ```bash
   npm install
   npm run dev
   ```

The account screen supports email + username + password signup, email confirmation, email/password sign-in, forgot-password email, password reset, and sign-out. Usernames are 3–20 letters/numbers/underscores. Passwords must be at least 8 characters. Supabase Auth handles password hashing, credential storage, session persistence, and token refresh; Galaxy Chat does not store raw passwords. The browser uses only the Supabase publishable/anon key, never a service-role key.

## Included in this starter

- Galaxy Chat branded React app, installable PWA, and Electron desktop wrapper.
- Supabase Auth UI and client integration for registration, sign-in, email confirmation, password recovery, and sign-out.
- Supabase profile table and auth-user profile creation trigger.
- Mock workspaces, rooms, members, messages, reactions, and local UI interactions.
- PWA manifest, mascot app icons, and basic offline shell cache.

## Important implementation boundary

Authentication is connected in the source code but requires your own Supabase project and `.env` configuration to work. The chat itself is still a mock preview: real-time cross-user messages, persistent server/channel/message CRUD, invitations, direct-message persistence, voice/video, file uploads, push notifications, and full membership-based Row Level Security policies are not implemented yet. Mock messages and created rooms reset on refresh. The service worker only caches the app shell; it does not sync messages offline.

Before public launch, add and test strict membership-based RLS policies for every private table, implement persistent database operations and realtime subscriptions, configure storage rules and production SMTP, and deploy the web build. Never expose a Supabase service-role key in frontend code.
