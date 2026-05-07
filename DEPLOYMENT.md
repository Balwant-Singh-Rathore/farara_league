# FCL – Vercel Deployment Guide

Complete step-by-step guide to deploy the Farara Cricket League portal to Vercel.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | ≥ 18 | [nodejs.org](https://nodejs.org) |
| Git | any | [git-scm.com](https://git-scm.com) |
| Vercel account | — | [vercel.com/signup](https://vercel.com/signup) |
| Supabase project | — | already configured |

---

## Step 1 — Verify the build passes locally

Before pushing anything, confirm the project builds cleanly:

```bash
npm run type-check   # TypeScript — must have 0 errors
npm run build        # Next.js production build
```

Fix any TypeScript or build errors before continuing.

---

## Step 2 — Push your code to GitHub

Vercel deploys from a Git repository.

```bash
# Inside the FCL directory
git init                          # skip if already a repo
git add .
git commit -m "production ready"
```

Create a new **private** repository on GitHub (github.com → New repository), then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/fcl.git
git branch -M main
git push -u origin main
```

> **Important:** confirm `.env`, `.env.local` are NOT in the commit.
> Run `git status` and check that no `.env.*` files appear except `.env.local.example`.

---

## Step 3 — Import project on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"**
3. Select your `fcl` repository
4. Vercel auto-detects **Next.js** — no framework changes needed
5. **Do not deploy yet** — set environment variables first (Step 4)

---

## Step 4 — Add environment variables in Vercel

In the import screen (or later via **Settings → Environment Variables**), add these three variables. Set them for **Production**, **Preview**, and **Development** environments.

| Variable | Where to find it | Expose to browser? |
|----------|-----------------|-------------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL | Yes (`NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon public key | Yes (`NEXT_PUBLIC_`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role secret | **No** — server only |

### How to find them in Supabase

1. Open [app.supabase.com](https://app.supabase.com)
2. Select your project (`bwzbwslndcsovmtmtlbp`)
3. Go to **Settings → API**
4. Copy each value

> **Never** paste `SUPABASE_SERVICE_ROLE_KEY` into any `NEXT_PUBLIC_` variable.
> It bypasses row-level security and must stay server-side only.

---

## Step 5 — Configure Supabase for your Vercel domain

After Vercel assigns your URL (e.g. `fcl.vercel.app`), you must whitelist it in Supabase.

1. Supabase → **Authentication → URL Configuration**
2. **Site URL** → set to your production URL, e.g. `https://fcl.vercel.app`
3. **Redirect URLs** → add `https://fcl.vercel.app/**`
4. Save

If you use a custom domain, add that domain here too.

---

## Step 6 — Deploy

Click **"Deploy"** in Vercel. The build takes ~2 minutes.

You can monitor logs in **Deployments → [latest] → Build Logs**.

If the build succeeds, your site is live at `https://YOUR_PROJECT.vercel.app`.

---

## Step 7 (optional) — Add a custom domain

1. Vercel → your project → **Settings → Domains**
2. Add your domain (e.g. `fcl.yourdomain.com`)
3. Copy the DNS records Vercel shows you
4. Add them in your domain registrar (Cloudflare, GoDaddy, etc.)
5. Wait for propagation (usually 5–30 minutes)

Vercel automatically provisions a free SSL certificate via Let's Encrypt.

---

## Redeployment (ongoing)

Every `git push` to the `main` branch automatically triggers a new production deployment.

```bash
git add .
git commit -m "your change"
git push
```

Vercel also creates **preview deployments** for every pull request — useful for testing before merging.

---

## Environment variable changes

If you ever rotate Supabase keys:

1. Vercel → **Settings → Environment Variables** → edit the variable
2. Vercel → **Deployments** → **Redeploy** the latest deployment (variables are baked at build time for `NEXT_PUBLIC_` vars)

---

## Troubleshooting

### Build fails: "Cannot find module"
Run `npm install` locally, commit the updated `package-lock.json`, and push.

### "Invalid API key" errors at runtime
- Double-check that `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set in Vercel environment variables.
- Redeploy after adding variables.

### Supabase auth redirect loop
- Make sure the deployed URL is added to Supabase → Authentication → Redirect URLs.
- Check that `Site URL` in Supabase matches your production URL exactly (no trailing slash).

### Admin page shows blank / 500
- Verify `SUPABASE_SERVICE_ROLE_KEY` is set (server-side variable, no `NEXT_PUBLIC_` prefix).
- Check the **Function Logs** tab in Vercel for the actual error.

### Images not loading from Supabase storage
- Confirm your Supabase project URL in `next.config.ts` matches your actual project URL.
- Check that Supabase Storage bucket policies allow public read access for the relevant bucket.

---

## Security checklist before going live

- [ ] `.env.local` is NOT committed to Git (check with `git ls-files | grep env`)
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is set as a server-only variable (no `NEXT_PUBLIC_` prefix)
- [ ] Supabase Row Level Security (RLS) is enabled on all tables
- [ ] Supabase Auth redirect URLs are locked to your real domain
- [ ] Admin route (`/admin`) requires login (enforced in `src/lib/supabase/middleware.ts`)
- [ ] `npm run type-check` passes with 0 errors

---

## Project architecture reminder

```
src/
  app/
    (public)/      → public-facing pages (no auth required)
    admin/         → admin dashboard (requires Supabase auth)
    auth/          → login page
  components/
  services/        → Supabase query functions
  lib/supabase/    → client / server / middleware helpers
  middleware.ts    → auth guard for /admin routes
```

The admin area is protected by `src/middleware.ts` which redirects unauthenticated users to `/auth/login`. This is enforced at the edge by Vercel's middleware runtime.
