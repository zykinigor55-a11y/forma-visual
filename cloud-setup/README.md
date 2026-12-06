# FORMA Cloud v1 — private R2 setup

This is an independent Worker, not the existing CoreInfra/Banana gateway. No existing render routes are modified.

1. In Cloudflare, activate R2 and create a **private** bucket `forma-private-projects`. Do not enable public access or r2.dev.
2. Create a separate Worker named `forma-private-cloud`, use `worker.mjs`, and bind the bucket as `FORMA_PROJECTS`. Alternatively use Wrangler with the included configuration: `npx wrangler r2 bucket create forma-private-projects`, `npx wrangler secret put CLOUD_TOKEN`, `npx wrangler deploy` from this directory. Create a strong random token (at least 32 characters); never commit it or send it in chat.
3. Add `CLOUD_TOKEN` as a Worker secret. Deploy, copy the HTTPS workers.dev origin to the FORMA Project → Моё облако dialog, and enter the token there. The token is not persisted by the browser.
4. Save a noncritical project first, then check download/restore in a separate browser. R2 contains one current package per project; the client asks before overwrite and uses ETag conditions. Local .forma backup is independent of R2.

Scope: project-specific browser settings, terrain, saved cameras, imported GLB/FBX model records. No rendered-image gallery sync, automated sync, remote browser or render execution, multi-user account management yet. Max package 96 MiB, individual imported models 35 MiB. Do not enable public access. Test browser uploads, quota and availability before relying on it. No paid render requests are involved.
