# Samruddhi Siri Infra – PMS

Investor portal for Samruddhi Siri Infra: public website, "I am a…" login with SMS OTP,
Super Admin and District CRM dashboards, and the investor dashboard.

Built with **React 18 + Vite + React Router**. It is a frontend-only app that deploys on Vercel.

## Run on your computer
```bash
npm install
npm run dev        # opens http://localhost:5173
npm run build      # production build in /dist
```

## Deploy on Vercel
1. Push this folder to GitHub.
2. Vercel → Add New → Project → import the repo.
3. Framework preset: **Vite** (Vercel detects it). Build command `npm run build`, output `dist`.
4. Deploy. `vercel.json` already sends every page (e.g. `/portal/investors`) to the app.

## Demo logins (the OTP is shown on screen in demo mode)
| I am a… | Mobile |
|---|---|
| Super Admin | 9000000001 |
| Investor | 9876543210 |
| District CRM | 9000000002 (Bengaluru Urban), 9000000003 (Mysuru) |

## Project structure
```
src/
  data/            demo data as JSON (investors, investments, IBs, CRMs, requests …)
  services/api.js  the ONLY place that loads/saves data  ← connect your database here
  store/Store.jsx  app state, login, district filter and every action (approve, release ROI …)
  utils/plan.js    business rules: 3% ROI, ₹10 L per ID, IB 5% one time on first ID
  utils/documents.js  bond-paper agreement & MoU text + PDF download
  pages/Welcome.jsx   public website
  auth/LoginSheet.jsx "I am a…" → mobile number → OTP
  layout/AppShell.jsx sidebar, header, notifications, district filter
  pages/admin/     Super Admin + District CRM pages
  pages/investor/  investor pages
  modals/          record investment, investor drawer, agreements, add CRM / IB, announcements
  styles/          black & gold theme
```

## Connecting the database later
1. Build your API (for example Vercel serverless functions + your database).
2. Copy `.env.example` to `.env` and set `VITE_API_URL` (also add it in Vercel → Settings → Environment Variables).
3. Fill in the `fetch` calls in `src/services/api.js`:
   - `GET /bootstrap` returns the same shape as the JSON files.
   - `POST /actions/<name>` saves each change (names are in `store/Store.jsx`).
   - `POST /auth/send-otp` and `/auth/verify-otp` send and check the real SMS OTP (MSG91 etc.).
4. Delete the demo data in `src/data` (keep `settings.json` and `districts.json`).

With `VITE_API_URL` empty the site runs on the demo JSON data and resets on refresh.
