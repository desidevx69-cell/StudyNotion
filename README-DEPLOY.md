# StudyNotion Deployment Guide (free tier, no Razorpay for now)

Payments are **disabled** in this first deploy. Everything else works: signup with OTP,
login, courses, instructor dashboard, uploads, ratings, cart. Clicking "Buy" shows
"Payments coming soon" instead of breaking. Razorpay can be added later just by setting
two env vars (see last section) — no code change needed.

## Important: how login works here

You log in to every service **yourself**, using "Continue with GitHub" (or your email).
Nobody needs your password or OTP — never share passwords, OTPs, or secret keys in chat
with anyone, including Muse. You only paste secret values into the dashboards of
Render/Vercel yourself, in the env-var fields named below.

Accounts you need (all free): **GitHub** (already have), **MongoDB Atlas**,
**Render**, **Vercel**, **Cloudinary**. No Razorpay account needed now.

## Step 0: Put this fixed code on your GitHub

The zip `StudyNotion-Deploy-Ready.zip` contains the fixed code. Easiest: unzip it,
copy the files into your local clone of `Study-Notion-Project`, commit, and push.
Render and Vercel both deploy from your GitHub repo, so this push is required.
(Do not commit any `.env` file — `.gitignore` already blocks it.)

## Step 1: MongoDB Atlas (database)

1. Go to mongodb.com/atlas, sign up (GitHub/Google login is fine).
2. Create a **free M0 cluster** (any region near India, e.g. Mumbai/Singapore).
3. **Database Access** → Add new database user: username + password (save the password).
4. **Network Access** → Add IP address → **Allow access from anywhere** (`0.0.0.0/0`).
   Render's free tier has no fixed IP, so this is needed.
5. **Database → Connect → Drivers** → copy the connection string. It looks like:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority`
   Replace `<password>` with your database user's password and add `/studynotion`
   before the `?` so it reads `...mongodb.net/studynotion?retryWrites=...`.
   This full string is your `MONGODB_URL`. Keep it private.

## Step 2: Cloudinary (images/videos)

1. Go to cloudinary.com, sign up free.
2. On the Dashboard, note **Cloud Name**, **API Key**, **API Secret**.
   These become `CLOUD_NAME`, `API_KEY`, `API_SECRET`. Keep the secret private.

## Step 3: Gmail App Password (OTP + reset emails)

The app sends OTP and password-reset mail through Gmail SMTP.

1. Your Google account must have **2-Step Verification ON**
   (myaccount.google.com → Security).
2. Go to myaccount.google.com/apppasswords, create an app password named
   "StudyNotion". Google shows a 16-character password once — copy it.
3. That is `MAIL_PASS`. `MAIL_USER` is your Gmail address, `MAIL_HOST` is
   `smtp.gmail.com`. (Your normal Gmail password will NOT work here.)

## Step 4: Render (backend)

1. Go to render.com, sign up with **GitHub**, allow access to your repo.
2. **New → Blueprint** and pick your `Study-Notion-Project` repo — the included
   `render.yaml` sets everything up (root folder `server`, start `npm start`).
   (Or **New → Web Service** manually: Root Directory `server`,
   Build Command `npm install`, Start Command `npm start`, plan Free.)
3. In the service's **Environment** tab, add these env vars (values from steps 1–3):
   - `MONGODB_URL` — Atlas connection string
   - `JWT_SECRET` — any long random string you invent
   - `CLIENT_URL` — leave blank for now, fill after Step 5 with your Vercel URL
   - `CLOUD_NAME`, `API_KEY`, `API_SECRET` — from Cloudinary
   - `FOLDER_NAME` — `StudyNotion`
   - `MAIL_HOST` — `smtp.gmail.com`
   - `MAIL_USER` — your Gmail
   - `MAIL_PASS` — Gmail app password
   - Do **not** add Razorpay vars now.
4. Deploy. When live, open `https://<your-service>.onrender.com/` — you should see
   `{"success":true,"message":"Your server is up and running...."}`.
   Note: free Render services sleep after inactivity; first request can take ~1 minute.

## Step 5: Vercel (frontend)

1. Go to vercel.com, sign up with **GitHub**, **Add New → Project**, import
   `Study-Notion-Project`.
2. Framework preset: **Create React App** (auto-detected). Root directory: `./`
   (repo root, not `server`). Build command and output are auto-filled
   (`npm run build`, `build`).
3. Before deploying, add Environment Variable:
   - `REACT_APP_BASE_URL` = `https://<your-service>.onrender.com/api/v1`
     (your Render URL from Step 4 + `/api/v1`, no trailing slash)
   - Do **not** add any Razorpay var now.
4. Deploy. You get a URL like `https://study-notion-xxxx.vercel.app`.

## Step 6: Connect the two (CORS + reset links)

1. Go back to Render → your service → Environment → set
   `CLIENT_URL` = your Vercel URL (e.g. `https://study-notion-xxxx.vercel.app`,
   no trailing slash). Save — Render redeploys automatically.
2. Test the live site: sign up (OTP mail should arrive), log in, create a course
   as instructor, upload a thumbnail/video, add a course to cart. "Buy" will say
   payments are coming soon — that is expected for now.
3. Put the Vercel URL in your resume and GitHub README.

## Later: enabling Razorpay (optional, when you want)

1. Create a Razorpay account, stay in **Test Mode**, copy Key Id + Key Secret
   (Settings → API Keys).
2. Render env: add `RAZORPAY_KEY` (Key Id) and `RAZORPAY_SECRET` (Key Secret).
3. Vercel env: add `REACT_APP_RAZORPAY_KEY` (Key Id), then redeploy the frontend.
4. Payments turn on automatically. Test with Razorpay's test card/UPI first.

## Note on images/video assets

The 22 binary assets (images in `src/assets/Images`, logos in
`src/assets/Logo`, and `banner.mp4`) are NOT committed in this repository.
They are served via the jsDelivr CDN from the original public repository and
referenced through `src/assets/remoteAssets.js`. This keeps the Vercel build
working. TODO: move these assets to Cloudinary (or commit the binaries
directly to this repo) and update the URLs in `remoteAssets.js`.
