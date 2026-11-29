# MrAirboy

A Next.js site for MrAirboy, built by LOOP. It is a single editorial page in English, Hindi and Telugu: an introduction, a ten-stage aviation roadmap, the published figures, an illustrative alliance board, and an enquiry form.

The reference site at [mrairboy.in](https://mrairboy.in/) is the source for the copy, contact details, roadmap and alliance rows. The visual design is new.

## Requirements

- Node.js 22 or newer
- npm

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Enquiry form

The existing site posts enquiries to `https://api.web3forms.com/submit`. This project uses that same endpoint only when `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` is set. The key used on the public site is already in `.env.local` for local development. Web3Forms access keys are public by design; they are kept in the environment so the destination can be changed without editing the form.

If the key is missing, the request fails, or Web3Forms does not confirm `success`, the form does not show a success message. It tells the visitor the enquiry was not sent and offers a WhatsApp message to +91 93913 23360 with the details they entered.

Field names sent to Web3Forms match the existing form: `Name`, `email`, `Contact`, `Preferred language`, `Enquiry`. Preferred language values stay `Telugu`, `Hindi` and `English`.

## Scripts

```bash
npm run dev    # local development
npm run lint   # ESLint
npx tsc --noEmit
npm run build  # production build
npm start      # serve the production build
```

## Deployment

The app is a standard Next.js App Router project.

1. Set `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` in the host's environment. Without it, enquiries fall back to WhatsApp.
2. Run `npm run build`.
3. Start with `npm start`, or deploy the project on a host that supports Next.js (for example Vercel).

No database and no custom server are required.

## Languages

The switcher stores the choice in `localStorage` under `mrairboy_lang` (`en`, `hi`, `te`) and sets `document.documentElement.lang`.

## Images

Photographs, the MrAirboy logo, the Open Graph image and the flag SVGs are the brand files already used on mrairboy.in. They live in `public/media`, `public/brand` and `public/flags`. No additional stock library was added.

## Published figures

Aspirants guided, preparation resources and “would recommend” are shown as 0, which is what the reference site publishes. They are not animated and they are not estimates.

## Alliance board

Country names, flight codes, gates and statuses are the illustrative rows from the existing site. Local times use real time zones. The on-page note states that codes, gates and statuses are not schedules or partnerships.
