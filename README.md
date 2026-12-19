# Rich Farm Ayurveda

Storefront and admin panel for Rich Farm Ayurveda. The browser app is React, TypeScript, Vite, and Tailwind. The API is a separate Node.js, Express, TypeScript, and MongoDB service.

The storefront covers the catalog, cart, Razorpay checkout, customer accounts, order confirmation, and order tracking. The admin panel at `/admin` covers the dashboard, products, orders, customers, coupons, and settings.

## What you need

- Node.js 20 or newer
- MongoDB as a replica set. MongoDB Atlas already is one. Payment confirmation and stock updates run in one transaction, which MongoDB only allows on a replica set. For a local replica set, use `docker-compose.mongo.yml`.
- Razorpay test or live keys
- SMTP credentials for signup codes and password reset
- An S3-compatible bucket for product photos. The bucket, or the CDN in front of it, must allow public reads.

## Run it locally

Install the storefront and the API:

```bash
npm install
npm install --prefix backend
cp backend/.env.example backend/.env
```

Put your MongoDB URL, JWT secrets, Razorpay keys, SMTP settings, and S3 settings in `backend/.env`. Do not commit that file.

If you are not using Atlas, start a local replica set first:

```bash
docker-compose -f docker-compose.mongo.yml up -d
```

Then start the API and the storefront:

```bash
npm run dev --prefix backend
npm run dev
```

The storefront is at http://localhost:5173. Vite forwards `/api` to http://127.0.0.1:4001, so `VITE_API_URL` can stay empty locally. Port 4000 on this machine is already used by another app. Docker Compose still runs the API on port 4000 inside its own network.

The first API start seeds two admin accounts and the default store settings when `SEED_ON_BOOT=true`. It does not overwrite an admin that already exists.

- http://localhost:5173/admin
- `admin@richfarmauyurveda.com` / `Admin@1234`
- `admin2@richfarmauyurveda.com` / the `ADMIN2_PASSWORD` value in `backend/.env`

Change both passwords before real customers use the site.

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

## Production on EC2 with Docker

Install Docker and the Compose plugin on the instance. Open port 80 in the security group. Allow the EC2 public IP in the MongoDB Atlas network access list.

On the server, copy `backend/.env.example` to `backend/.env` and fill in production values. Do not commit that file.

- `NODE_ENV=production`
- `PORT=4000`
- `MONGODB_URI` — the Atlas URL
- `CLIENT_ORIGIN` — the public site origin, for example `http://YOUR_EC2_PUBLIC_IP` or `https://your-domain.com`
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` — two different random strings of at least 32 characters. Values containing `change-me` are rejected.
- `COOKIE_SECURE=false` and `COOKIE_SAMESITE=lax` while the site is served over HTTP. After HTTPS is in place, set `COOKIE_SECURE=true`.
- `SEED_ON_BOOT=true` for the first start, then set it to `false`
- Razorpay, SMTP, and S3 values

Generate secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Build and start the storefront and API:

```bash
docker-compose up -d --build
```

If the Compose plugin is installed as `docker compose`, that form works too. Nginx listens on port 80, serves the built storefront, and proxies `/api` to the API. Leave `VITE_API_URL` empty so the browser calls the same origin. The health check is `GET /api/health`.

Atlas must stay a replica set. The production Compose file does not start a second MongoDB container.

## Configuration that stays off the storefront

These belong only in `backend/.env`:

- `MONGODB_URI`
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`
- `RAZORPAY_KEY_SECRET`
- `SMTP_USER` and `SMTP_PASS`
- `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`

The Razorpay Key ID is returned by the API when checkout opens. It is safe for the browser. The key secret is not.

Signup sends a 6-digit code by email. Password reset sends a link to `/login` or `/admin`. Both need the SMTP settings. Product uploads need the S3 settings. Checkout needs both Razorpay keys.

There is no production Supabase export to migrate. The API seeds a fresh database.
