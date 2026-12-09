# RoleFit — Frontend

A polished, responsive React + TypeScript frontend for the **RoleFit** n8n backend. Sign in with Google, upload your CV, browse matched jobs, track applications in a drag-and-drop Kanban board, and generate tailored Apply Kits.

## 1. Environment Variables

Copy `.env.example` to `.env` and configure the three keys:

```env
VITE_N8N_WEBHOOK_URL=https://n8n.example.com/webhook/jobmatch
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
VITE_USE_MOCK=true
```

- `VITE_N8N_WEBHOOK_URL`: Full URL of your n8n webhook endpoint.
- `VITE_GOOGLE_CLIENT_ID`: Google OAuth 2.0 Web Client ID.
- `VITE_USE_MOCK`: Set to `true` to run with realistic fake data and a **"Continue as demo user"** button. Set to `false` when connecting to your live n8n backend.

## 2. Google OAuth Web Client ID Setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) and select or create a project.
2. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
3. Choose **Web application** as the application type.
4. Under **Authorized JavaScript origins**, add every domain where this frontend will be served:
   - Local development: `http://localhost:5173`
   - Production: `https://your-domain.com` (no trailing slash)
5. Copy the generated **Client ID** into `VITE_GOOGLE_CLIENT_ID`.

## 3. Local Development & Build

```bash
npm install
npm run dev
```

To build the static production bundle into `dist/`:

```bash
npm run build
```

## 4. Hosting Options

### Option A: Cloudflare Pages / Netlify (Static Upload)

1. Run `npm run build` (or connect your Git repository with build command `npm run build` and output directory `dist`).
2. Add `VITE_N8N_WEBHOOK_URL`, `VITE_GOOGLE_CLIENT_ID`, and `VITE_USE_MOCK=false` in the hosting dashboard's environment variables.
3. Ensure your n8n webhook allows CORS requests from your Pages/Netlify domain, and add that domain to Google OAuth **Authorized JavaScript origins**.

### Option B: Same Server as n8n Using Caddy (No CORS Needed)

Serve the built `dist/` folder and reverse-proxy `/webhook/jobmatch` to n8n on the same domain. Set `VITE_N8N_WEBHOOK_URL=/webhook/jobmatch` (or `https://jobs.example.com/webhook/jobmatch`) before running `npm run build`.

Sample `Caddyfile`:

```caddyfile
jobs.example.com {
    # Reverse proxy the n8n webhook endpoint
    handle /webhook/jobmatch* {
        reverse_proxy localhost:5678
    }

    # Serve the static JobMatch AI frontend
    handle {
        root * /var/www/jobmatch-ai/dist
        try_files {path} /index.html
        file_server
    }
}
```

## 5. Connection Verification Checklist

After setting `VITE_USE_MOCK=false` and deploying/running against n8n:

- [ ] **Sign in**: Click the Google Sign-In button and confirm your name and avatar appear.
- [ ] **Upload a CV**: On the Onboarding screen, upload a PDF (under 5 MB) or paste CV text.
- [ ] **Check profile**: Confirm your extracted name, headline, skills, and target roles appear on the Profile review card.
- [ ] **Save filters**: Open **Preferences**, adjust regions/job types/keywords, click **Save preferences**, and confirm the toast confirms success.
- [ ] **Wait for a scan**: Note the **Next scan in ...** countdown in the header (scans run at 08:00, 14:00, and 20:00 `Asia/Karachi`).
- [ ] **See matches**: Confirm scored job cards load on the Dashboard with match rings, missing skills, and red flags.
- [ ] **Generate an Apply Kit**: Click **Apply Kit** on any job card, verify the cover letter, CV highlights, and Q&A load, and test **Mark as applied**.
