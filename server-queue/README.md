# FORMA R365 — Durable render queue without R2

Deployment is separate from the existing forma-visual-api Worker. Do not overwrite or delete the existing Worker. This gateway forwards the exact original render payload and uses the same FORMA access password, not the CoreInfra API key.

## Deploy (Cloudflare account owner)
Install Node.js and authenticate Wrangler:
```sh
npx wrangler login
cd server-queue
npx wrangler secret put FORMA_ACCESS_TOKEN
npx wrangler deploy
```
Enter the same FORMA access password used by the existing Worker at the secret prompt. Never paste secrets into GitHub. No R2 bucket or R2 subscription is required. The account must support SQLite-backed Durable Objects on Workers Free.

Check the deployment URL printed by Wrangler; the editor expects https://forma-visual-queue.zykinigor55.workers.dev . If the actual URL differs, update FORMA_DURABLE_QUEUE_URL in the editor.
Read-only check: GET /api/queue/status must return ready:true and revision:R365. It does not generate images. It only checks that bindings and the secret are present, not upstream authorization.

## Test
Open https://zykinigor55-a11y.github.io/forma-visual/editor/forma-landscape-3d.html?v=364&queue=1 .
First verify the title R364 and the queue status. Only then send one 1K paid image. Turn off the phone network after job submission and reconnect. In Render > History / restore render, recover the SAME job ID. Compare the image and CoreInfra billing. Use four seasons only after that passes.

Without queue=1 the editor keeps the direct R363 transport. Queue mode never silently falls back to the paid direct endpoint.

## Design & limitations
A browser-generated UUID is saved locally before submission. Duplicate POSTs with the same UUID return the same job. Each job uses one Durable Object, with at most one intentional paid upstream POST. The alarm runs independently of a browser connection; Private SQLite storage holds the result for seven days, with a 40 MiB safety limit per blob. The input is deleted on success. Tombstone state prevents redispatch of the UUID after expiry. Multiple different jobs can run concurrently; four seasons from a single browser run sequentially. This is a durable per-job scheduler, not a global concurrency-limited queue.

If the upstream Worker/CoreInfra returns HTTP 520 before delivering the result, or the runtime dies after dispatch, status is unknown. Do not automatically replay; check provider billing and result availability. The gateway cannot reverse provider charges or reconstruct a result it never received. Existing direct requests cannot be recovered retroactively. A provider-side asynchronous retrieval/idempotency API would be necessary to guarantee recovery of that class of failure.

No paid requests were used to develop this module. Run deployment and integration tests before enabling it by default. Workers Free quotas apply; do not upgrade to Paid or activate billing unless desired. Deployment and live rendering remain untested.
