# AVENZA — travel platform prototype

A premium navy, white and gold React + Vite front-end prototype for the AVENZA travel platform.

## Run locally
1. Install Node.js 20+.
2. Extract this folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and add your Supabase project URL and anon key when ready.
5. Run `npm run dev`.

## Included screens
- Traveller dashboard
- Destination discovery
- Scam Shield review interface
- AI assistant interface
- Trip planner
- Local guide discovery
- Guide messaging
- Currency converter preview
- Travel wallet
- Emergency centre
- Subscription plans
- Settings and admin overview

## Important implementation status
This is a front-end prototype with sample content. It is not yet a production travel service:
- Guide profiles are illustrative, not real or verified people.
- Messaging is local demo state, not delivered between accounts.
- Currency values are illustrative, not live exchange rates.
- AI responses are placeholders; no AI API is connected.
- Scam review is educational UI, not automated fraud detection.
- Authentication, booking, payment, subscriptions, verification, alerts and admin permissions need secure backend implementation.

## Suggested backend modules
Supabase Auth, Postgres, Storage and Realtime can support accounts, profiles, guide applications, listings, bookings, conversations, messages, reviews, reports, trip records and user documents. Use server-side functions for AI calls, payment operations, verification decisions and privileged admin actions. Never expose service-role or provider secret keys in frontend code.
