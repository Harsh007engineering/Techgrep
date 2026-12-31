# Google / Gmail Sign-In & Progress Sync Setup

Techgrep works completely offline with local browser storage (`localStorage`) and JSON backups out of the box. To let learners sign in with their **Google / Gmail account** and sync both **90-day track progress** and **Handbook progress** across devices without adding a backend server or storing secrets in code, Techgrep uses:

- **Google Identity Services (GIS)** (OAuth 2.0 browser token flow using only a **public** Web Client ID)
- **Google Drive `appDataFolder` REST API** (`https://www.googleapis.com/auth/drive.appdata`) — stores a single private JSON file (`techgrep-progress-v1.json`) inside the user's hidden application-data folder. Techgrep never reads or modifies any visible files in the user's Drive.

No client secret is ever needed or stored in the codebase.

## 1. Create a Google Cloud Project & OAuth Client ID
1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Go to **APIs & Services → Library**, search for **Google Drive API**, and click **Enable**.
3. Go to **APIs & Services → OAuth consent screen**:
   - Choose **External** (for any Gmail / Google account).
   - Fill in app name (`Techgrep`), support email, and developer contact email.
   - Add scopes: `openid`, `email`, `profile`, and `https://www.googleapis.com/auth/drive.appdata`.
   - While in **Testing** mode, add test Gmail accounts under **Test users** (or publish when ready).
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**.
   - Name: `Techgrep Web`.
   - Under **Authorized JavaScript origins**, add every origin where you run Techgrep:
     - `http://127.0.0.1:4173` (production preview / `npm start`)
     - `http://127.0.0.1:5173` (Vite dev server / `npm run dev`)
     - `http://localhost:5173` (if you open via `localhost`)
     - `https://techgrep.vercel.app` (your live Vercel origin, or your custom domain)
   - Click **Create** and copy the **Client ID** (looks like `1234567890-abc...apps.googleusercontent.com`). Do **not** copy or store the Client Secret.

## 2. Configure the Public Client ID
### Local development
1. Copy `.env.example` to `.env.local` (already gitignored):
   ```sh
   VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```
2. Restart `npm run dev` or rebuild (`npm run build`).

### Vercel deployment
1. Open your Vercel project → **Settings → Environment Variables**.
2. Add:
   - **Key:** `VITE_GOOGLE_CLIENT_ID`
   - **Value:** `your-client-id.apps.googleusercontent.com`
3. Trigger a redeploy so Vite embeds the public client ID at build time.

## 3. How Sign-In & Merging Work
- Clicking the profile avatar in the header opens **Your workspace & account**.
- Clicking **Sign in with Google** opens Google's account chooser (`select_account`).
- On sign-in, Techgrep **non-destructively merges** existing local progress with any saved `techgrep-progress-v1.json` in Drive `appDataFolder` (completed lessons/topics, bookmarks, task checklists, and quiz answers are combined via union so existing progress is preserved), then writes the merged snapshot back to Drive.
- The OAuth access token is held **in memory only** (never written to `localStorage`). When the ~1-hour browser session expires, Techgrep keeps displaying the signed-in account metadata and offers a one-click **Reconnect Google** button.
- Signing out revokes the active session token and keeps local progress intact inside the browser.

## 4. Known Limitations
- Because Techgrep uses a client-side SPA without a backend refresh-token server, access tokens expire after ~1 hour and require clicking **Reconnect Google** to resume cloud sync on returning visits.
- While in Google Cloud **Testing** mode, only listed test Gmail accounts can sign in (up to 100 users) until you submit the OAuth consent screen for verification.
- On deployments where `VITE_GOOGLE_CLIENT_ID` is not set, cloud sync displays an honest setup notice and local storage + JSON export/import continue working normally.
