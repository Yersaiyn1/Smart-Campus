# Smart Campus Room Availability Checker

Smart Campus checks the availability of a demo room against a simulated clock and fictional bookings. Checking a slot displays the outcome and leaves the sample schedule intact.

## Run locally

Install Node.js and npm, then run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No environment variables are required.

## Verify a change

```sh
npm test
npm run typecheck
npm run build
```

To see the over-limit feedback in the browser, leave the simulated clock at 13:30 and check Harper 101 from 14:00 to 16:15. The time selector uses 15-minute steps. The test suite exercises the exact 121-minute boundary directly through the checker.
