## Smart Life AI — Full Theming, i18n & UI Rebuild

This is a large, cross-cutting rework touching theme, language, navigation, and ~15 pages/components. I'll plan it in phases so we can verify each milestone.

### Phase 1 — Foundation (theme + i18n + tokens)
1. **Theme system**: Add a `ThemeProvider` (light/dark, persisted in localStorage, toggles `class="dark"` on `<html>`). Add toggle button in `Navbar` + `DashboardLayout` header.
2. **Design tokens**: Rewrite `src/index.css` and `tailwind.config.ts` with the exact HSL tokens from the spec (bg, card, text, primary blue #2563EB, purple #6366F1, neon #38BDF8, success/warning/danger). Add brand gradient utility, `--text-base` CSS variable for text-size setting. Load **Inter** from Google Fonts.
3. **Button variants**: Update `src/components/ui/button.tsx` so `primary`, `secondary`, `danger`, `emergency` all guarantee readable text in both modes (white on gradient, dark-blue on light secondary, light-purple on dark secondary).
4. **i18n expansion**: Add the new translation keys (`findHospital`, `emergencySOS`, `callNow`, `directions`, `nearby`, `seeAll`, `open`, `closed`, `analyzeSymptoms`, `analyze`, `launchDashboard`, `submitReport`, `mostPopular`, plus nav labels) to all 4 locale files (en/bn/hi/ur). Wire `useT()` into all visible strings on Navbar, Sidebar, headers, and CTAs.

### Phase 2 — Navigation & shared shell
5. **Top header** (`DashboardLayout`): full dark-mode support, no title truncation (`whitespace-nowrap`, no `truncate`), theme-correct notification panel.
6. **Sidebar**: dark hover/active colors per spec, theme-aware borders.
7. **Bottom nav** (mobile, on Landing/Index): floating 5-tab bar (Home, Hospitals, Emergency-center, AI Chat, Profile) with raised red Emergency button.
8. **NotificationsPanel**: rewrite to switch backgrounds/text/borders with theme.

### Phase 3 — Landing page
9. Hero gradient backgrounds (light/dark), white-text "Launch Dashboard" CTA.
10. **3D city**: remove `CityScene3D` and the night-mode toggle from `GameCity3D`; keep ONE `<GameCity3D />` that follows the global theme (light = pastel sky/blue-purple buildings, dark = navy with neon glow). Drop duplicate.
11. **Secure Architecture**: re-style 99.9% / 200ms / AES-256 / GDPR cards to match "The Solution" metric style.
12. **Footer**: dark cards in dark mode (no light backgrounds), always-dark bottom strip.

### Phase 4 — Dashboard & feature pages
13. Dashboard: theme-correct System Online bar, white-text "Launch Smart Planning" + "Pause Slider" buttons.
14. Health: white-text "Analyze Symptoms" in both modes.
15. Environment: white-text "Analyze" in both modes.
16. Smart Planning / Subscriptions: dark backgrounds for all cards in dark mode, Pro card deep-indigo, white "MOST POPULAR" badge.
17. Emergency: all 5 cards (Ambulance 999, Police 999, Fire 199, Intl 112, Pet SOS) with correct gradients & contrast; "Show on map" gets dark text on its light bg in dark mode.
18. Hospitals: filter pills with proper contrast, add **Vet/Pet** filter + 2 vet cards (Dhaka Pet & Animal Hospital, City Vet Clinic).
19. AI Chat: theme-correct bubbles, white user-message text.
20. Reports: white-text Submit + Priority buttons, readable status badges, theme-aware AI Analysis panel.

### Phase 5 — Settings rebuild
21. Remove the Appearance/theme toggle from Settings (theme lives in header only).
22. Keep Language (2x2 with flags), Timezone (with live current time), Text Size (writes `--text-base`), add Notifications toggles, Haptics with test, Privacy (Clear Chat / Delete Reports with confirm dialogs).

### Phase 6 — QA
23. Manually walk every page at 375px width in both themes, verify: no truncated titles, no low-contrast text, no horizontal scroll, language switch propagates, text-size variable applies, only one 3D city, no duplicate theme toggle.

### Technical notes
- Single source of truth: `ThemeProvider` adds `dark` class on `<html>`; Tailwind `darkMode: 'class'`.
- Existing `useSettings` hook already manages theme — we'll consolidate so the header toggle and `useSettings` write to the same store, and remove the Settings-page UI for it.
- Buttons: rely on `Button` variants instead of ad-hoc colors so contrast is centrally guaranteed.
- Accept the spec's color values verbatim; convert hex → HSL where Tailwind tokens require it.

### Scope & timing
This touches ~25 files. I'll work in the phase order above, batching parallel reads/edits per phase, and ping you at the end of Phase 3 (visible Landing changes) so you can sanity-check direction before I push through the rest.

Reply **approve** to start, or tell me which phase to skip / reorder.