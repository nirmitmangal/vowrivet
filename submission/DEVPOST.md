# Project name

[Public workspace](https://vowrivet.vercel.app/) · [Production scripted checks](https://github.com/nirmitmangal/vowrivet/actions/runs/51615060188) · [Source on GitHub](https://github.com/nirmitmangal/vowrivet)

VowRivet

## Short tagline

Your terms. Set in stone.

## Inspiration

Imagine approving a print order for your astronomy club. The printer changes the quote while your agent is finishing checkout. Your original “yes” is still there. Which price did it cover?

## What it does

VowRivet binds one approval to the exact terms you reviewed. In our browser demonstration, PrintDesk raises the bill for 48 exhibition posters from ₹864 to ₹1,104. The comparison highlights a ₹240 increase and a ₹104 budget violation. The local order count stays at zero. Even the cheaper ₹912 replacement needs fresh consent.

The supplier is synthetic. The authorization check and local database write are real. A second example loses the response to a badge order and looks up the original order instead of placing another.

## How we built it

A planner proposes a structured request. The user reviews a quote, then a local TypeScript library creates a single-use, 90-second approval. It hashes the approved terms and keeps trusted state outside model output. The supplier adapter checks the current terms and records the order in one IndexedDB transaction.

The free path uses a deterministic planner. The project includes an Otari proposal adapter and network sources for VowRivet and PrintDesk. Both networks passed local scripted checks. Both public networks passed scripted conformance. Live P2 verification remains pending.

## Challenges we ran into

A supplier can change a quote between a successful check and a write. We moved the final check inside the transaction. A lost response creates a different problem. We preserve uncertainty until an explicit lookup resolves it.

## Accomplishments

On 48 synthetic cases, VowRivet made 48 correct decisions. Our confirmation-only comparator committed 28 of 36 prohibited orders. VowRivet committed zero. Both completed all eight valid orders and reconciled four uncertain outcomes. The comparison measures our own local implementations.

## What we learned

A budget limit misses changes that keep the price low. A reservation can cost exactly the same and still occupy a telescope for an extra hour.

## What's next

Verify the official browser runtime and peer network, test live proposals with permission, and add recovery across browser reloads. Real suppliers would need to enforce the same conditions at their own write boundary.

## Built with

TypeScript, React, Vite, Zod, Web Crypto, IndexedDB, Vitest and Playwright.

## Community contribution

The Apache-2.0 core, synthetic failure cases and standalone telescope booking example give developers a starting point for their own adapters. We welcome new cases where a valid request changes after approval.

## Testing instructions

1. In the prepared local checkout with dependencies installed, run `npm run dev` and open `http://localhost:8080`. Keep MOCK selected. No account is required.
2. Click **Find a quote**, **Review approval**, then **Approve ₹864**. Confirm the changed terms and zero orders.
3. Click **Find another quote**, **Review approval**, **Approve ₹912**, then **View receipt**. Confirm one order.
4. Open **Workspace**. Press Ctrl+K or Cmd+K and select **Load badge example**. Request and review the quote. Approve ₹336. Keep the tab open, then click **Check order status** to find the existing order.
5. Open **Evaluation**, review **View assumptions**, close it and click **Run evaluation** to compare fresh browser results with the saved report.
