# AJANTA Public Website 

This package contains the public-facing website source and its visual assets only.

## Excluded deliberately
- Owner/Admin/Staff pages and dashboard components
- Login/authentication screens
- API server and private business logic
- SQLite/database files and migrations
- `.env` files, credentials, tokens, passwords and backups
- Staff-only service worker and owner app manifest

## Run locally
Requires Node.js 24 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:3000).

## Production build
```bash
npm run build
npm run preview
```
Upload the generated `dist/` folder to a static hosting provider.

## Important: public API integration is not included
The public page currently calls `/api/public`, `/api/request`, `/api/review`, `/api/ticket`, and `/api/ask`.
The original private server/API was intentionally excluded from this public-only package. Therefore product data, enquiry submission, reviews, support tickets and assistant requests require a separately deployed, security-reviewed **public-only API** before those functions will work online. Do not expose the original admin API or any service-role credentials in browser code.

This package has not been built or browser-tested in this environment. Run `npm install` and `npm run build` before deployment.
Website deployment
AJANTA GLASS WEBSITE
