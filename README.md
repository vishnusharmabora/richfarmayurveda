# Rich Farm Ayurveda

Storefront and admin panel for Rich Farm Ayurveda. The browser app is React, TypeScript, Vite, and Tailwind. The API is a separate Node.js, Express, TypeScript, and MongoDB service.

The storefront covers the catalog, cart, Razorpay checkout, customer accounts, order confirmation, and order tracking. The admin panel at `/admin` covers the dashboard, products, orders, customers, coupons, and settings.

## What you need

- Node.js 20 or newer
- MongoDB as a replica set. MongoDB Atlas (the free M0 tier is enough) already is one. Payment confirmation and stock updates run in one transaction, which MongoDB only allows on a replica set.
- Razorpay test or live keys
- A Gmail account with an App Password, for signup codes and password reset
- A Cloudflare R2 bucket with public access, for product photos

## Run it locally

Install the storefront and the API:

```bash
npm install
npm install --prefix backend
cp backend/.env.example backend/.env
```

Put your Atlas URL, JWT secrets, Razorpay keys, Gmail settings, and R2 settings in `backend/.env`. Do not commit that file. Add your own public IP under Atlas > Network Access.

To work without Atlas, run a local single-node replica set instead and point `MONGODB_URI` at it:

```bash
mkdir -p .mongo-data
mongod --replSet rs0 --port 27018 --bind_ip 127.0.0.1 --dbpath .mongo-data
# once, in another terminal:
mongosh --port 27018 --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27018"}]})'
# MONGODB_URI=mongodb://127.0.0.1:27018/rich-farm-ayurveda?replicaSet=rs0
```

Then start the API and the storefront:

```bash
npm run dev --prefix backend
npm run dev
```

The storefront is at http://localhost:5173. Vite forwards `/api` to http://127.0.0.1:4001, so `VITE_API_URL` can stay empty locally. Port 4000 on this machine is already used by another app. Docker Compose still runs the API on port 4000 inside its own network.

The first API start seeds the admin account (and the second admin, if `ADMIN2_PASSWORD` is set) and the default store settings when `SEED_ON_BOOT=true`. It does not overwrite an admin that already exists.

- http://localhost:5173/admin
- `admin@richfarmayurveda.com` / the `ADMIN_PASSWORD` value in `backend/.env` (`Admin@1234` in development)

## Storefront scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the storefront |
| `npm run build` | Build the storefront into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check the storefront |

## API scripts

Run these from `backend/`, or add `--prefix backend`.

| Command | What it does |
|---|---|
| `npm run dev` | Start the API with reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled API |
| `npm test` | Run pricing and API tests |
| `npm run seed` | Seed admins, settings, and the AYUR15 coupon |
| `npm run typecheck` | Type-check the API |

A Postman collection is in `backend/postman/rich-farm-ayurveda.postman_collection.json`.

## Production on a Hostinger VPS

The production setup is two containers: `api` (Node.js) and `web` (Caddy). Caddy serves the built storefront, forwards `/api` to the API, and gets and renews free Let's Encrypt HTTPS certificates on its own. `www.richfarmayurveda.com` redirects to `richfarmayurveda.com`.

### 1. Server

Buy a Hostinger VPS (KVM 1 is enough) with Ubuntu 24.04, or the "Ubuntu 24.04 with Docker" template. If Docker is not installed:

```bash
curl -fsSL https://get.docker.com | sh
```

Allow only ports 22, 80 and 443, in the Hostinger VPS firewall or with `ufw`:

```bash
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw enable
```

### 2. DNS

Where the domain's DNS is managed (Hostinger hPanel > Domains > DNS, or Cloudflare), create:

| Type | Name | Value |
|---|---|---|
| A | `@` | the VPS IP |
| A | `www` | the VPS IP |

Remove any other A or AAAA records for `@` and `www` (for example Hostinger's parking page). If the DNS is on Cloudflare, set both records to "DNS only" (grey cloud) so that Caddy can get its certificate. Wait until `ping richfarmayurveda.com` shows the VPS IP.

### 3. Services

- **Atlas:** add the VPS IP under Network Access.
- **Gmail:** turn on 2-Step Verification, then create an App Password at https://myaccount.google.com/apppasswords.
- **Cloudflare R2:** create a bucket, turn on public access (the r2.dev URL, or a custom domain such as `images.richfarmayurveda.com` if the domain's DNS is on Cloudflare), then create an R2 API token with Object Read & Write on that bucket.

### 4. Configure and start

```bash
git clone <this repository> richfarmayurveda && cd richfarmayurveda
cp .env.example .env                  # DOMAIN and ACME_EMAIL
cp backend/.env.example backend/.env  # follow the production note on each line
docker compose up -d --build
```

In `backend/.env`, production needs:

- `NODE_ENV=production`, `LOG_LEVEL=info`
- `MONGODB_URI` — the Atlas URL
- `CLIENT_ORIGIN=https://richfarmayurveda.com,https://www.richfarmayurveda.com`
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` — two different random strings of at least 32 characters
- `COOKIE_SECURE=true`
- `SEED_ON_BOOT=true` with a strong `ADMIN_PASSWORD` for the first start, then set it to `false` and run `docker compose up -d`
- Razorpay, Gmail, and R2 values

Generate secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
# or, without Node: openssl rand -hex 48
```

Check it:

```bash
docker compose ps
docker compose logs -f web    # certificate messages
curl https://richfarmayurveda.com/api/health
```

### Updating

```bash
git pull && docker compose up -d --build && docker image prune -f
```

Do not delete the `caddy_data` volume: it holds the certificates.

## Configuration that stays off the storefront

These belong only in `backend/.env`:

- `MONGODB_URI`
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`
- `RAZORPAY_KEY_SECRET`
- `SMTP_USER` and `SMTP_PASS` (the Gmail App Password)
- `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` (the R2 API token)

The Razorpay Key ID is returned by the API when checkout opens. It is safe for the browser. The key secret is not.

Signup sends a 6-digit code by email. Password reset sends a link to `/login` or `/admin`. Both need the SMTP settings. Product uploads need the R2 settings. Checkout needs both Razorpay keys.

There is no production Supabase export to migrate. The API seeds a fresh database.
