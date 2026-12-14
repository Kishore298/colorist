# Chittacang Vijayadas — Senior DI Colorist Portfolio & Suite CMS

Cinematic portfolio and full-stack CMS for **Chittacang Vijayadas**, Senior DI Colorist based in Chennai, India.

## Architecture & Tech Stack

- **Frontend (`/client`)**: React 18, Vite, React Router v6, Tailwind CSS (custom grading-suite tokens & self-hosted `Cormorant Garamond`, `Inter Tight`, and `JetBrains Mono` fonts), GSAP + ScrollTrigger, Lenis, Framer Motion, TanStack Query, React Hook Form + Zod, `@dnd-kit`, `socket.io-client`, Firebase Web Push (`firebase/messaging`).
- **Backend (`/server`)**: Node.js 18+, Express, MongoDB Atlas (Mongoose), JWT (`httpOnly` + `Secure` + `SameSite=Strict` cookies) + CSRF double-submit protection, `bcrypt` (with `bcryptjs` fallback), `helmet`, strict `cors`, `express-rate-limit`, Zod validation, `multer`, resumable 8 MB chunked video uploads, `sharp` responsive WebP/AVIF variants (with graceful fallback), Socket.IO (`/admin` real-time enquiry alerts), and `firebase-admin` (FCM push notifications).
- **No `ffmpeg` dependency**: The server never invokes `ffmpeg` or heavy media binaries.

---

## Project Structure

```text
/client
  public/
    .htaccess                # Apache SPA fallback, MIME types, gzip/brotli, crawler SEO rewrites
    firebase-messaging-sw.js # Service worker for FCM background push notifications
    fonts/                   # Self-hosted .woff2 subsets
  src/{admin, components, hooks, lib, pages, sections, styles}
/server
  src/{controllers, middleware, models, routes, seed, services, utils}
  .env.example
/scripts
  prepare-deploy.mjs         # Builds & packages deploy/public_html and deploy/colorist-api
```

---

## Local Development Setup

### 1. Configure Environment Variables

Copy templates:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:
- `MONGODB_URI` — MongoDB Atlas connection string (free M0 tier works).
- `JWT_SECRET` — strong random string (at least 32 characters).
- `COOKIE_SECURE=false` for `http://localhost` development (`true` in production HTTPS).
- `CLIENT_ORIGIN=http://localhost:5173`
- `MEDIA_DIR=./media`
- `ADMIN_EMAIL` & `ADMIN_PASSWORD` — credentials for the initial seeded admin account (you will be prompted to change the password on first login).
- Optional Firebase Admin push credentials (`FIREBASE_SERVICE_ACCOUNT_JSON` or `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`). If omitted, push notifications safely no-op while Socket.IO live inbox notifications continue working.

Optional `client/.env` (for Firebase web push in `/admin`):
- Fill `VITE_FIREBASE_*` and `VITE_FIREBASE_VAPID_KEY` from your Firebase Project -> Cloud Messaging -> Web Push certificates.

### 2. Install & Seed

```bash
cd server
npm install
npm run seed
npm run dev
```

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` (public site) and `http://localhost:5173/admin` (admin dashboard). Vite proxies `/api` and `/media` to `http://localhost:5000`.

---

## Offline Video Encoding Recipe

Prepare reels and loops locally with `ffmpeg` before uploading via the Admin Dashboard or `MEDIA_DIR/incoming`:

```bash
# Full reel, 1080p, web-optimised
ffmpeg -i input.mov -c:v libx264 -preset slow -crf 20 -vf "scale=-2:1080" -c:a aac -b:a 128k -movflags +faststart reel_1080.mp4

# Hero loop: 6-10 s, no audio, small file (aim for 3 MB or less)
ffmpeg -i input.mov -an -c:v libx264 -crf 24 -vf "scale=-2:720,fps=24" -movflags +faststart hero_loop.mp4

# Poster frame
ffmpeg -ss 00:00:03 -i reel_1080.mp4 -frames:v 1 -q:v 2 poster.jpg
```

---

## MilesWeb Shared / cPanel Deployment Guide

### Option A: MilesWeb Plan WITH cPanel "Setup Node.js App" (Recommended)

1. **Prepare Deployment Artifacts Locally**
   ```bash
   node scripts/prepare-deploy.mjs
   ```
   This builds `/client` and generates:
   - `deploy/public_html/` (static SPA, `.htaccess`, `firebase-messaging-sw.js`, fonts, hashed assets)
   - `deploy/colorist-api/` (Express app without `node_modules` or local `.env`)

2. **Create Media Directories Outside the Node App**
   In cPanel File Manager (or SSH), create:
   - `/home/<cpanel_user>/public_html/media`
   - `/home/<cpanel_user>/public_html/media/incoming`
   - `/home/<cpanel_user>/public_html/media/placeholders`

   Because `MEDIA_DIR` lives inside `public_html/media` and outside `~/colorist-api`, Apache serves `/media/*` directly (with HTTP `Range` support for video scrubbing) and redeploying `~/colorist-api` never overwrites uploaded media.

3. **Upload Frontend to `public_html/`**
   Upload all files inside `deploy/public_html/` (including hidden `.htaccess`) into `/home/<cpanel_user>/public_html/`.

4. **Upload & Configure Node.js App in cPanel**
   - Upload `deploy/colorist-api/` contents into `/home/<cpanel_user>/colorist-api/`.
   - Open **cPanel -> Software -> Setup Node.js App -> Create Application**:
     - **Node.js version**: `18.x` or `20.x` (or latest LTS available)
     - **Application mode**: `Production`
     - **Application root**: `colorist-api`
     - **Application URL**: `yourdomain.com/api` (mounted under `/api`)
     - **Application startup file**: `src/server.js`
   - Add Environment Variables in the cPanel Node.js App UI (or upload `.env` into `~/colorist-api/.env` with `chmod 600`):
     - `NODE_ENV=production`
     - `PORT=5000` (Passenger overrides/assigns port automatically)
     - `MONGODB_URI=<your MongoDB Atlas URI>`
     - `JWT_SECRET=<strong 32+ char secret>`
     - `COOKIE_SECURE=true`
     - `CLIENT_ORIGIN=https://yourdomain.com,https://www.yourdomain.com`
     - `SITE_URL=https://yourdomain.com`
     - `CLIENT_DIST_DIR=/home/<cpanel_user>/public_html`
     - `MEDIA_DIR=/home/<cpanel_user>/public_html/media`
     - `MEDIA_PUBLIC_BASE=/media`
     - `ADMIN_EMAIL=<your email>`
     - `ADMIN_PASSWORD=<strong initial password>`
     - Optional `FIREBASE_*` variables for push notifications
   - Click **Run NPM Install** inside cPanel Node.js App (or run `npm install --omit=dev` in the cPanel virtual environment via SSH).
   - Run the seed script once:
     ```bash
     npm run seed
     ```
   - Restart the Node.js application in cPanel.

5. **Verify Live Deployment**
   - Visit `https://yourdomain.com/api/health` -> verify `ok: true` and `database: "connected"`.
   - Visit `https://yourdomain.com/sitemap.xml` and `https://yourdomain.com/robots.txt`.
   - Sign in at `https://yourdomain.com/admin` and immediately complete the forced initial password change.

6. **Uploading Large Reels**
   - Use either the **Chunked Video Uploader** (8 MB resumable chunks) in `/admin/media`, **or** upload huge `.mp4` files via FTP/cPanel File Manager into `/home/<cpanel_user>/public_html/media/incoming` and click **Import** in `/admin/media`.

---

### Option B: If Your MilesWeb Plan Does NOT Support Node.js (VPS Fallback)

Some budget shared-hosting plans do not include cPanel's **Setup Node.js App** (Phusion Passenger). If **Setup Node.js App** is missing in your cPanel:

1. **Do not attempt to run Express via CGI/cron on shared hosting.**
2. Provision a small VPS (e.g., Ubuntu 22.04/24.04 with Node.js 20 LTS, Nginx, PM2, and Certbot SSL):
   - Point your domain (or `api.yourdomain.com` if keeping frontend on shared hosting) to the VPS, or host both frontend (`public_html` static build) and `/server` on the VPS behind Nginx.
   - Start Express with PM2: `pm2 start src/server.js --name colorist-api`.
   - Configure Nginx reverse proxy for `/api/` (including WebSocket `Upgrade` & `Connection` headers for `/api/socket.io`), serve `client/dist` as root, and serve `/media/` directly with `alias /var/www/colorist-media/;` and `Accept-Ranges bytes;`.
   - If keeping the frontend on MilesWeb shared hosting and only hosting `/api` on a VPS (`https://api.yourdomain.com`), set `CLIENT_ORIGIN=https://yourdomain.com` and configure Apache `ProxyPass` or a Vite `VITE_API_BASE` proxy.

---

## Security Checklist

- Change the seeded admin password on first login.
- Keep `COOKIE_SECURE=true` in production over HTTPS.
- Never commit `.env` files or Firebase service account JSONs to Git.
- Ensure `/admin` stays unindexed (`X-Robots-Tag: noindex, nofollow` in `.htaccess`, `<meta name="robots" content="noindex, nofollow">` in React, `Disallow: /admin` in `robots.txt`).
- Whitelist your MilesWeb / VPS outbound IP (or configure Atlas Network Access properly) in MongoDB Atlas.
