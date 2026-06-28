# Meetwoyou — Static PWA

A fast, advanced, install-ready social web app built with plain **HTML / CSS / JavaScript**. No build tools required — drop these files into any static host (GitHub Pages, Netlify, Cloudflare Pages, etc.).

## Files

- `index.html` — Login & Sign up (with country/city/gender/age, Terms agreement)
- `dashboard.html` — Main app: Feed, Reels, Messages, Notifications, Profile, Analytics
- `admin.html` — Admin dashboard (users, posts, verify/delete)
- `privacy.html` — Privacy Policy
- `terms.html` — Terms of Service
- `app.js` — Shared client logic & local data store
- `styles.css` — Shared design system
- `sw.js` — Service worker (offline + push)
- `manifest.json` — PWA manifest
- Logo / icons: `favicon.svg`, `apple-touch-icon.png`, `web-app-manifest-192x192.png`, `web-app-manifest-512x512.png`

## What's new vs your previous version

- **Performance**: deferred Font Awesome (no render-block), preloaded LCP icon, single shared CSS file, service worker uses network-first for HTML and cache-first for assets, lazy-loaded images.
- **Messaging**: full one-to-one chat with auto-reply demo and unread badges.
- **Notifications**: in-app notifications center + browser push permission with offline storage.
- **Reels**: vertical, snap-scroll reels with auto-play, like, share, mute toggle.
- **Full profile setup**: avatar, bio, gender, age, country, city — editable from Settings.
- **Analytics on user profile**: total post views, gender %, age buckets, top countries & cities, per-post reach.
- **Privacy + Terms**: complete pages, linked from sign-up consent and Settings.
- **Admin**: user verification, deletion, stats.
- **Stays HTML/CSS/JS** — works on GitHub Pages with no build step.

## Demo accounts

- `aria@demo.com` / `demo`
- `rakib@demo.com` / `demo`
- `maya@demo.com` / `demo`

Or sign up your own account.

## Deploy to GitHub Pages

1. Upload all files to your repo (root).
2. Settings → Pages → Branch: `main`, folder: `/ (root)`.
3. Open `https://<user>.github.io/<repo>/`.

Push notifications require HTTPS — GitHub Pages provides this automatically.

## Notes

All data is stored in the browser (`localStorage`). For a full multi-device backend later, point `Store` in `app.js` at your API.
