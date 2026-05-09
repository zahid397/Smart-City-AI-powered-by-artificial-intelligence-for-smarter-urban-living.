# Smart Life AI — Comprehensive Fix Plan

## 1. Content Changes

**Landing hero heading** (`src/pages/Landing.tsx`)
- Replace "AI-Powered Healthcare for Better Decisions" → "AI Smart City to Improve Quality of Life". Keep existing classes.

**Remove Urdu** 
- `src/i18n/LanguageProvider.tsx`: drop `ur` from `Language` type, dictionaries, detection, RTL logic.
- Delete `src/i18n/ur.json`.
- `src/pages/Settings.tsx`: remove Urdu option, render English/Bangla/Hindi in a 3-col grid.

**International Emergency 112 card** (`src/pages/Emergency.tsx` and/or `src/data/mockData.ts`)
- Insert between Fire Service (199) and Pet Emergency.
- Gradient bg `linear-gradient(135deg,#7C3AED,#6D28D9)`, 48px white bold number, label "INTL. EMERGENCY", desc "Works in most countries worldwide", white button with `#7C3AED` text "Call 112". Wired through `t()` keys: `intlEmergency`, `intlEmergencyDesc`, `call112`.

**Veterinarian filter on Hospitals**
- Add "🐾 Veterinarian" pill after Children in the hospitals list page (currently `src/components/HospitalsMap.tsx` / Emergency hospitals section — confirm during implementation).
- When active, render the 4 vet hospital cards listed in the request, using same hospital card layout, amber `🐾 Veterinarian` type badge, Call + Directions buttons.

## 2. Light Mode Fixes

- **Landing "Launch Dashboard" hero button**: white text `#FFFFFF`, `font-weight:600`, keep gradient.
- **Hero illustration light variant**: in `HeroScene3D.tsx` / `AmbientBackground.tsx`, ensure light theme uses pale lavender + soft blue with no dark fills (already mostly indigo on transparent — verify and tweak orb opacities; remove any dark backgrounds).
- **3D city**: in `Landing.tsx` keep only one `GameCity3D` instance, remove the night-mode toggle and the duplicate `CityScene3D` render. Ensure colorful buildings on light sky.
- **Secure Architecture metrics** (`ArchitectureDiagram.tsx`): metric value 24px bold `#2563EB`, label 11px uppercase `#94A3B8`, white card, light border, subtle shadow.
- **Bottom "Launch SmartLife AI" CTA**: rename to "Launch Dashboard", white text.
- **Notification panel light mode** (`NotificationsPanel.tsx`): white bg, `#0F172A` text, `#E2E8F0` border, `#F8FAFF` hover.
- **Dashboard buttons** (`Dashboard.tsx`): "Launch Smart Planning" + "Pause Slider" → white text, weight 600.
- **Health "Analyze Symptoms"**: gradient `#2563EB→#6366F1`, white text.
- **Environment "Analyze"**: same gradient + white text.
- **Smart Planning "Most Popular" badge** (`SubscriptionPlans.tsx`): white text, weight 700.

## 3. Dark Mode Fixes

- **Landing footer cards**: `rgba(15,23,42,0.85)` bg, `rgba(99,102,241,0.2)` border, `#94A3B8` text under `.dark`.
- **Sidebar hover/active in dark** (`Sidebar.tsx`): hover `rgba(99,102,241,0.12)` + `#A5B4FC`; active `rgba(99,102,241,0.15)` + `#818CF8`. Add `dark:` variants — never light hover in dark.
- **System Online bar** (Dashboard): dark `#0F172A` bg, glowing green dot, `#F8FAFC` text.
- **Health & Environment Analyze buttons (dark)**: gradient `#3B82F6→#8B5CF6`, white text.
- **Subscription cards (dark)**: bg `rgba(15,23,42,0.9)`, border `rgba(99,102,241,0.3)`, light text. Pro card: bg `linear-gradient(135deg,#1E1B4B,#312E81)`, `2px solid #6366F1`, white text.
- **Emergency "Show on Map" (dark)**: keep light button bg, set text `#1D4ED8`.

## 4. Translation Completeness (en, bn, hi)

- Add all the new keys listed in the request (vetPet, veterinarian, intlEmergency, intlEmergencyDesc, call112, commandCenter, signOut, new, liveAiEngine, welcomeBack, goodDayCitizen, dashboardSubtitle, launchSmartPlanning, reportIssue, describeSymptoms, symptomPlaceholder, fever, cough, headache, chestPain, fatigue, dizziness, disclaimer, disclaimerText, dailyHealthTips, stayHydrated, handHygiene, ambulanceDesc, showOnMap, allSystemsOnline, kmAway, issueTitle, low, medium, high, attachPhoto, aiAnalysis, markAllRead, clearAll, mostPopular, subscribeToPro, useGps, detectByIp, howThisWorks, selectArea, reviewFactors, getRecommendation, notifications, unread, launchDashboard, plus Hindi equivalents).
- Replace hardcoded English strings with `t('key')` in: `Sidebar.tsx`, bottom nav (`DashboardLayout.tsx`), `Dashboard.tsx`, `Health.tsx`, `Emergency.tsx`, hospitals component, `Environment.tsx`, `Reports.tsx`, `HospitalPlacementPage.tsx`, `SubscriptionPlans.tsx`, `NotificationsPanel.tsx`.

## 5. Verification Pass

- Manual sweep of each page in light + dark + Bangla.
- Confirm: hero text, Urdu absent, intl 112 card present, 4 vet cards under filter, white button text on all gradients, notification panel light, sidebar dark hover correct, system online bar themed, Most Popular white text, both Analyze buttons gradient+white, subscription cards dark, Show on Map dark blue text, no untranslated English under bn/hi.

## Technical Notes

- `Language` type narrows to `"en" | "bn" | "hi"` — TS will surface every site needing update; fix each.
- Vet data can live inline in the hospitals page or extend `mockData.ts` with a `type: "vet"` field.
- Footer/sidebar dark fixes done via `dark:` Tailwind utilities on existing tokens; raw HSL/RGBA only where spec requires.
- No backend, routing, or auth changes.
