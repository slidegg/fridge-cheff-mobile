# Fridge Cheff — Mobile

> Copyright (c) 2026 RAise & Perform L.P. All rights reserved. Proprietary and confidential.

Expo + React Native + TypeScript iOS app for Fridge Cheff.

---

## Contents

- [Stack](#stack)
- [Screens](#screens)
- [Getting started](#getting-started)
- [Environment setup](#environment-setup)
- [API client](#api-client)
- [Design system](#design-system)
- [Project structure](#project-structure)

---

## Stack

| | |
|---|---|
| Framework | Expo SDK 54 + React Native 0.81 |
| Language | TypeScript 5.7 (strict) — pinned to 5.x for `openapi-typescript` peer compatibility |
| Routing | Expo Router 6 (file-based stack) |
| Server state | TanStack Query v5 |
| Client state | Zustand v5 |
| Forms | React Hook Form + Zod |
| API client | `openapi-fetch` — type-safe calls against backend OpenAPI spec |
| API types | Generated from `/openapi/v1.json` via `openapi-typescript` |
| Camera | `expo-image-picker` |
| Device storage | `expo-secure-store` (deviceId) |
| Animations | `react-native-reanimated` |
| Gestures | `react-native-gesture-handler` |
| Blur effects | `expo-blur` (iOS native BlurView) |
| Gradients | `expo-linear-gradient` |
| Haptics | `expo-haptics` |

---

## Screens

| Route | File | Description |
|---|---|---|
| `/` | `app/index.tsx` | Home — branding, daily usage, scan CTAs |
| `/scan` | `app/scan.tsx` | Add 1–4 photos, upload to backend |
| `/confirm` | `app/confirm.tsx` | Edit AI-detected ingredient list |
| `/goal` | `app/goal.tsx` | Preferences — meal type, diet, calorie cap, focus ingredient |
| `/recipes` | `app/recipes.tsx` | Recipe suggestion cards |
| `/recipe/[id]` | `app/recipe/[id].tsx` | Full detail — macros, steps, missing ingredients |

Navigation is a linear stack. iOS swipe-back works on every screen automatically.

---

## Getting started

> **Run from Windows** (not WSL). Metro bundler needs to bind to your real LAN IP so your iPhone can connect over Wi-Fi.

**Prerequisites:**
- Node.js LTS (install from [nodejs.org](https://nodejs.org) or `winget install OpenJS.NodeJS.LTS`)
- Expo Go on your iPhone (App Store)
- Backend running (see `apps/backend/README.md`)

**Steps:**

```powershell
# 1 — Install dependencies (already done if node_modules exists)
cd apps\mobile
npm install

# 2 — Copy env file and set your LAN IP
copy .env.example .env
# Edit .env and set EXPO_PUBLIC_API_BASE_URL=http://192.168.x.x:5000
# Set it to your dev machine's LAN IP, port 5000 — not localhost, since your iPhone needs to reach it over Wi-Fi.
(Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi").IPAddress

# 3 — Start the dev server
npm run dev
```

Expo will print a QR code. Open **Expo Go** on your iPhone and scan it.
Your iPhone and dev machine must be on the same Wi-Fi network.

---

## Environment setup

Create `apps/mobile/.env` from `.env.example`:

```
EXPO_PUBLIC_API_BASE_URL=http://YOUR_LAN_IP:5000
```

**Find your LAN IP:**

```powershell
# Windows PowerShell
(Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi").IPAddress
```

```bash
# WSL
hostname -I | awk '{print $1}'
```

Do **not** use `localhost` — your iPhone cannot resolve it over Wi-Fi.

---

## API client

The API client is in `src/api/client.ts` and uses `openapi-fetch` with TypeScript types generated from the backend OpenAPI spec.

### Type-safe usage

```typescript
import { api } from '@/api/client';

// Fully typed — request body and response are inferred from schema
const { data, error } = await api.POST('/api/recipes/suggest', {
  body: { deviceId, ingredients, mealType: 'dinner', diet: 'high_protein', maxCalories: 600 },
});
```

### Regenerate types

When the backend API changes, regenerate the TypeScript schema:

```powershell
# Backend must be running at localhost:5000
npm run generate:api
```

This runs:
```
openapi-typescript http://localhost:5000/openapi/v1.json -o src/api/schema.d.ts
```

The hand-written `src/api/schema.d.ts` is a working fallback that matches the current backend. Regenerating will replace it with the exact auto-generated version.

### File upload (fridge scan)

The `/api/fridge-scans` endpoint uses `multipart/form-data`. Since `openapi-fetch` doesn't handle React Native file blobs, `scan.tsx` uses native `fetch` with `FormData` directly for this one endpoint.

---

## Design system

**Theme:** `src/theme/colors.ts` (palettes), `src/theme/index.ts` (spacing/radius/fontSize)

Warm, food-app palette — coral/tomato accent, fresh green, golden yellow — with full light and dark mode support, glass-like cards inspired by Windows 11 Fluent/acrylic transparency.

| Token | Dark | Light | Usage |
|---|---|---|---|
| `colors.bg` | `#15100C` | `#FFF8F2` | Screen background |
| `colors.bgSurface` | `#1D1611` | `#FFEFE2` | Elevated surfaces |
| `colors.accent` | `#FF6B4A` | `#F0502B` | Coral/tomato — primary accent |
| `colors.glass` | `rgba(255,255,255,0.045)` | `rgba(34,20,12,0.045)` | Card fill |
| `colors.glassBorder` | `rgba(255,255,255,0.09)` | `rgba(34,20,12,0.09)` | Card border |

### Theme architecture

Colors are **not** static imports — they live in the Zustand store (`src/store/index.ts`) as `colorScheme` and `colors`, so every component re-renders when the theme changes.

```typescript
const colors = useAppStore((s) => s.colors);
const styles = useMemo(() => createStyles(colors), [colors]);
```

Every component/screen follows this pattern: `StyleSheet.create` calls are wrapped in a `createStyles(colors: ThemeColors)` factory function and memoized per-render, instead of being computed once at module load.

**Toggle:** `useAppStore((s) => s.toggleColorScheme)` — wired to the sun/moon icon button on the Home screen. Preference persists across app restarts via `expo-secure-store` (`useThemeInit` hook loads it on launch).

**GlassCard** (`src/components/GlassCard.tsx`) uses `expo-blur` `BlurView` on iOS with `tint` matching the active scheme, and falls back to a solid surface fill on Android.

**Haptic feedback** is on every interactive element via `expo-haptics`.

---

## Project structure

```
apps/mobile/
├── app/                      Expo Router screens (file = route)
│   ├── _layout.tsx           Root stack — providers, splash, device init
│   ├── index.tsx             Home screen
│   ├── scan.tsx              Photo picker + upload
│   ├── confirm.tsx           Ingredient confirmation
│   ├── goal.tsx              Search preferences (meal type, diet, calories, focus)
│   ├── recipes.tsx           Recipe list
│   └── recipe/[id].tsx       Recipe detail
├── src/
│   ├── api/
│   │   ├── client.ts         openapi-fetch client instance
│   │   └── schema.d.ts       TypeScript types (hand-written, regeneratable)
│   ├── components/
│   │   ├── GlassCard.tsx     Blur/glass container
│   │   ├── PrimaryButton.tsx Gradient + secondary + ghost variants
│   │   ├── ScreenHeader.tsx  Back button + title
│   │   ├── IngredientChip.tsx Removable ingredient pill
│   │   ├── RecipeCard.tsx    Recipe summary card with hero image
│   │   ├── MacroCard.tsx     Single macro value card
│   │   └── EmptyState.tsx    Empty/error message with suggestions
│   ├── hooks/
│   │   └── useDeviceId.ts    Init + persist deviceId via SecureStore
│   ├── store/
│   │   └── index.ts          Zustand store — deviceId + scan flow state
│   └── theme/
│       └── index.ts          Colors, spacing, radius, font sizes
├── assets/                   App icon, splash (add before publishing)
├── .env.example
├── app.json
├── babel.config.js
├── metro.config.js
├── package.json
└── tsconfig.json
```

---

## Assets

`assets/icon.png` is currently a **solid-color placeholder** (violet, matches the accent color) — just enough for local dev and Expo Go to work. Replace it with real brand artwork before publishing.

| File | Size | Status |
|---|---|---|
| `icon.png` | 1024×1024 | Placeholder — replace before publishing |
| `splash.png` | 1284×2778 | Not set — `app.json` currently uses a solid background color only |
| `adaptive-icon.png` | 1024×1024 | Not set — Android currently uses a solid background color only |

Background color for splash and adaptive icon is `#08080f` (already set in `app.json`).
