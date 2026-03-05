# Semcom Label Generator

A5 landscape label generator web app. Upload Excel → match client logos & product images from server library → export multi-page PDF.

---

## Quick Start (local)

```bash
npm install
npm start
# Open http://localhost:3000
# Login: semcom / labels2025
```

---

## Deployment

### Option A — Railway (recommended, free tier available)

1. Push this folder to a GitHub repo
2. Go to https://railway.app → New Project → Deploy from GitHub repo
3. Select your repo — Railway auto-detects Node.js
4. Set environment variables in Railway dashboard:
   - `AUTH_USER` = your chosen username
   - `AUTH_PASS` = your chosen password
   - `PORT` = 3000 (Railway sets this automatically)
5. Add a **Volume** in Railway so uploads persist:
   - Mount path: `/app/uploads`
6. Deploy — you get a public HTTPS URL

### Option B — Render (free tier available)

1. Push to GitHub
2. Go to https://render.com → New → Web Service
3. Connect your repo
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables: `AUTH_USER`, `AUTH_PASS`
7. Add a **Disk** (Render paid feature) mounted at `/opt/render/project/src/uploads`
   - OR use free tier and accept that uploads reset on redeploy (use the library to re-upload)
8. Deploy

### Option C — VPS (DigitalOcean, Linode, etc.)

```bash
# On your server
git clone <your-repo> /var/www/semcom-labels
cd /var/www/semcom-labels
npm install

# Install PM2 to keep it running
npm install -g pm2
AUTH_USER=semcom AUTH_PASS=yourpassword pm2 start server.js --name semcom-labels
pm2 save
pm2 startup

# Nginx reverse proxy (optional, for port 80/443)
# /etc/nginx/sites-available/semcom-labels
server {
    listen 80;
    server_name yourdomain.com;
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        client_max_body_size 50M;
    }
}
```

---

## Environment Variables

| Variable    | Default      | Description              |
|-------------|--------------|--------------------------|
| `AUTH_USER` | `semcom`     | Login username           |
| `AUTH_PASS` | `labels2025` | Login password           |
| `PORT`      | `3000`       | Port to run on           |

---

## Features

- **Excel/CSV upload** — reads FINAL CSV2 sheet (or any sheet you specify)
- **Client Logo Library** — persistent server storage, matched to CLIENT column by filename
- **Product Image Library** — persistent server storage, matched to IMAGES NAME column
- **Footer Logo** — upload once, locked in, replaces default semcom wordmark on all labels
- **A5 Landscape PDF export** — pixel-perfect multi-page PDF, one label per page
- **Password protected** — HTTP Basic Auth

## Excel Column Mapping

| Excel Column        | Label Field          |
|---------------------|----------------------|
| `DD NO`             | Label number (header)|
| `CLIENT`            | Logo matching key    |
| `BRAND NAME`        | Brand Name field     |
| `PRODUCT DESCRIPTION` | Description field  |
| `PRODUCT CODE`      | Code field           |
| `TOTAL QTY`         | Total QTY row        |
| `QTY PER CARTON`    | QTY Per Carton row   |
| `CARTON QTY`        | Carton QTY row       |
| `JOB NO`            | Job number (footer)  |
| `IMAGES NAME`       | Product image key    |
| `@IMAGE`            | Product image path   |
| `@LOGO`             | Client logo path     |
