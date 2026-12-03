# MM 2D/3D — Myanmar Lottery Results Viewer

A clean, ultra-fast, mobile-first React + Tailwind CSS web app for viewing Myanmar 2D & 3D lottery live results, past history, statistical helpers, and a dream dictionary. Burmese (မြန်မာဘာသာ) is the default language across the entire UI.

## Features

- **ပင်မ (Live)**: today's date/time in Burmese, live status badge, prominent 2D result with SET & Value, morning (12:01 PM) and evening (4:30 PM) summaries, latest 3D result, and a share button (native share with clipboard fallback and Burmese confirmation).
- **မှတ်တမ်း (History)**: 2D/3D toggle, results grouped by date/month with 30+ sample records.
- **တွက်ချက်မှု (Tools)**: number pair helper (အပူး / ပါဝါ / နက္ခတ် / ညီအစ်ကို / ဘရိတ်), hot & cold numbers, and a personal note checker persisted in localStorage.
- **အိပ်မက် (Dream)**: 25 Burmese dream dictionary entries with 2D/3D numbers, searchable in Burmese and English.

Strictly an informational and statistical viewer app — no betting, wallet, or payment features.

## Tech

- Vite + React 18 + TypeScript
- Tailwind CSS with a custom dark/gold theme
- Noto Sans Myanmar for proper Burmese rendering

## Development

```
npm install
npm run dev
```

## Build

```
npm run build
```
