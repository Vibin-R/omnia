# Omnia

A private, single-user app for personal records and goals. Next.js (App Router), MongoDB, Google sign-in.

## Run it

Needs Node 20.9+ and MongoDB (local or Atlas).

```bash
npm install
cp .env.example .env.local   # PowerShell: copy .env.example .env.local
npm run dev                  # http://localhost:3000
```

## Fill in `.env.local`

| Variable                                   | What to put                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------ |
| `MONGODB_URI`                            | Local `mongodb://127.0.0.1:27017/omnia`, or your Atlas string with a database name |
| `AUTH_SECRET`                            | Run `npx auth secret`, or use any long random string                               |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | From Google Cloud (below)                                                            |
| `ALLOWED_EMAILS`                         | Your Google email. Empty means nobody can sign in                                    |

## Google sign-in setup

1. Open https://console.cloud.google.com and create a project.
2. **Google Auth Platform** > set the app name and your email, choose **External**, and add yourself as a test user.
3. **Clients** > **Create client** > **Web application**.
4. Authorised JavaScript origin: `http://localhost:3000`
5. Authorised redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy the client ID and secret into `.env.local`, then restart `npm run dev`.

When you deploy, add your domain's origin and redirect URI too.

## Documents (Google Drive)

The Documents page shows an `Omnia` folder in your Drive. Your own Google account creates it and uploads into it (`drive.file` scope); a service account reads it, and can see nothing else.

In the same Google Cloud project as sign-in:

1. **APIs & Services** > **Library** > enable **Google Drive API**.
2. **Google Auth Platform** > **Data access** > add the scope `.../auth/drive.file`.
3. **IAM & Admin** > **Service accounts** > create one. It needs no roles.
4. Open it > **Keys** > **Add key** > **JSON**. Save the file **outside this project**, and never share or commit it.
5. In `.env.local` set `GOOGLE_SERVICE_ACCOUNT_FILE` to its path, using forward slashes, e.g. `C:/keys/omnia-service-account.json`.
6. Restart the app, open **Documents**, then **Connect Google Drive** and **Create folder**.

While the Google app is in "Testing", the Drive connection expires every 7 days; publish it under **Audience** to stop that.

- Files you add to the folder in Drive show up after a refresh. Delete those in Drive too.
- Uploading and new folders work only in folders Omnia created.
- Uploads are limited to 20 MB. Deleting moves the file to the Drive bin.

## Install as an app (PWA)

- **This computer:** run `npm run build` then `npm start`, open the site in Chrome or Edge, and use the install icon in the address bar.
- **Phone:** installing needs HTTPS, so deploy first and add the new origin and redirect URI in Google Cloud. Android: Chrome menu > **Install app**. iPhone: Safari **Share** > **Add to Home Screen**.

Nothing private is cached on the device. Without a connection the app only shows an offline notice (`public/sw.js`).

## Deploy to Vercel

1. Push the project to a private GitHub repository and import it at https://vercel.com/new.
2. Encode the service account key and copy it (PowerShell):
   `[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\keys\omnia-service-account.json")) | Set-Clipboard`
3. In **Settings** > **Environment Variables** add `MONGODB_URI`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ALLOWED_EMAILS` and `GOOGLE_SERVICE_ACCOUNT_KEY`. Mark the secrets **Sensitive**.
4. In MongoDB Atlas > **Network Access**, allow Vercel to connect (`0.0.0.0/0`, with a strong database password).
5. In Google Cloud add the origin `https://your-app.vercel.app` and the redirect URI `https://your-app.vercel.app/api/auth/callback/google`.
6. Redeploy.

Uploads are limited to 4 MB on Vercel. Add larger files in Google Drive.

## Security

- Only verified Google accounts listed in `ALLOWED_EMAILS` can sign in; every page and action checks again.
- Every document is stored with its owner and queried by owner.
- **Record fields and Drive files are not encrypted by the app.** Do not put passwords or ID numbers in records; files are protected only by your Google account, so turn on 2-step verification.
- The Drive refresh token is stored encrypted with a key derived from `AUTH_SECRET`; changing that secret means connecting Drive again.

## Layout

```
src/auth.ts, src/proxy.ts   Google sign-in and route protection
src/models/                 Goal, Entry (record), Activity, DriveAccount
src/lib/                    database, queries (data.ts), server actions (actions.ts)
src/app/(app)/              dashboard, goals, records, documents, profile
src/app/api/drive/          upload and download
src/lib/drive*.ts           Google Drive client, token storage, actions
src/lib/sections.ts         record categories and their fields
src/components/             sidebar, charts
```

## Next

Profile and ID details with encryption, backup and export.
