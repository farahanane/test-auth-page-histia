# Auth feature — implementation plan

Status: **v3 approved — steps 0 to 9 done**. Findings and notes in §7.

Sources read: `Cas pratique.pdf`, `README.md`, `claude.md`, `AGENTS.md`, `package.json`, `bun.lock`, every file under `src/`, `prisma/schema.prisma`, `prisma/seed.ts`, configs, Figma exports (10 screens + overview, incl. email template and company card component).
To read at step 0: `node_modules/next/dist/docs/` (required by AGENTS.md; deps not installed yet).

### How to read this plan

Every item is tagged with its origin, and the categories are never mixed:

| Tag | Meaning | Can I change it? |
|---|---|---|
| **REQ** | Explicitly stated by the assignment: `PDF §x`, `README`, provided code, or `Figma` | No |
| **CLAR** | Clarification / product decision **given by you** during plan review | No, unless you change it |
| **TECH** | **My own technical decision** — not required by anyone; trade-offs stated | Yes, open to challenge |
| **ASSUME** | Default I apply where nothing is specified and you have not confirmed | Yes, say so and I change it |

---

## 1. Explicit assignment requirements (REQ)

Only what the sources actually say. How I implement each one is in §4 (TECH).

### 1.1 Scope and stack

| ID | Requirement | Source |
|---|---|---|
| REQ-1 | Build the logic **and** display of a full auth flow: sign-in, sign-up, two-step verification (MFA), password reset. | PDF §2 |
| REQ-2 | Good UI/UX, **as faithful as possible to Figma**, built with Next.js. | PDF §2 |
| REQ-3 | App available in **French and English**. Intlayer is recommended. | PDF §2 |
| REQ-4 | With Intlayer, no language switcher is needed: language is changed through the URL (`/fr`, `/en`). | PDF §3 |
| REQ-5 | Stack: Prisma + PostgreSQL, Next.js 16, React Hook Form + Zod, TanStack Query, Better-Auth. | PDF §3 |
| REQ-6 | The auth server part (Better-Auth config, Prisma schema, test accounts) is provided and **does not need to be modified**. Use `authClient`. | PDF §3, README |
| REQ-7 | Page routes for sign-in, sign-up, verification and forgot password are **free to choose**. | PDF §3 |

### 1.2 Functional requirements

| ID | Requirement | Source |
|---|---|---|
| REQ-10 | Page reachable at `/login`, `/en/login`, `/fr/login` — pattern `/{fr,en}/*`. | PDF §4.1 |
| REQ-11 | One card for sign-in **and** sign-up; switching "Connexion" ↔ "Inscription" with **tabs, without page reload**. | PDF §4.1 |
| REQ-12 | Sign-up password: **8 characters minimum**. Sign-up signs the user in. | README |
| REQ-13 | After the password, if the account has 2FA, the **verification screen replaces the form**. | PDF §4.2 |
| REQ-14 | The verification screen **adapts to the account's methods returned by the server at sign-in** (`twoFactorMethods`: `"totp"` and/or `"otp"`): app only → app code entry; app + email → plus a link to receive a code by email; email only → **a code is sent automatically on arrival**. | PDF §3, §4.2, README |
| REQ-15 | Resending a code or a link is limited server-side to **once every 30 s**; the UI must reflect the delay, **including after a page reload**. | PDF §3 |
| REQ-16 | Email-code resend disabled **30 s after each send**, with a **visible countdown**, correct after reload. | PDF §4.3 |
| REQ-17 | Code entered in **six boxes**; a pasted code is spread correctly across the six boxes **whatever box was clicked**; focus moves automatically to the next box; **verification starts as soon as six digits are entered**. | PDF §4.4 |
| REQ-18 | From the verification screen, the user can use a **recovery code** instead, then **come back** to code entry. Each recovery code works once. | PDF §4.5, README |
| REQ-19 | Forgot password: user enters email, then sees the **confirmation screen**. The server gives the same answer whether the account exists or not. | PDF §4.6, README |
| REQ-20 | The reset link (shown on `/code`) opens the **new password page**. An **expired or already used** link shows a **clear error message**. | PDF §4.6 |
| REQ-21 | The reset **email** is viewable at **`/email`**. | PDF §4.7 |
| REQ-22 | After sign-in, the user lands on a page that **clearly shows they are signed in** (any content). It **must not be accessible without a session**. | PDF §3, §4.8 |
| REQ-23 | Server errors must be **shown clearly**: wrong credentials, invalid or expired code, expired link, too many attempts. | PDF §3 |
| REQ-24 | Error and loading states are **not designed** in Figma (they must still exist — see REQ-23). | PDF §3 |
| REQ-25 | Page and the "fleet overlay" responsive and optimized for **1920×1080** and **1400×900**. | PDF §4.9 |

### 1.3 Company cards (background)

| ID | Requirement | Source |
|---|---|---|
| REQ-30 | Provided: sectors (list, colours, icons, `SectorTag`) and `CompanyStatus`. The **rest of the card**, and the **translation of sector names and statuses**, are to be built. | PDF §3, README |
| REQ-31 | Card content (name, description, sectors, status) **returned by the server, not hardcoded in the frontend**; the endpoint and its data are to be created. | PDF §3 |
| REQ-32 | Badges: `CLOSED` and `INACTIVE` → "closed" badge, `ACQUIRED` → "sold" badge, `ACTIVE` → no badge. | `company-status.ts` |

### 1.4 Server contract to honour (README)

| Case | Status / `code` |
|---|---|
| Wrong email or password | 401 `INVALID_EMAIL_OR_PASSWORD` |
| Email already used at sign-up | 422 `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` |
| Wrong or expired code | 401 `INVALID_CODE` |
| Sign-in attempt expired (10 min) | 401 `INVALID_TWO_FACTOR_COOKIE` |
| Reset link invalid, expired or used | 400 `INVALID_TOKEN` |
| Too many requests | 429, `X-Retry-After` header = seconds to wait |

Other facts: email codes expire after 3 min, a new one cancels the previous one; a new reset link cancels the previous one; sign-in is limited to 3 attempts / 10 s; the reset link redirects to `redirectTo?token=…`.

### 1.5 Figma (design REQ)

Screen content as designed (FR copy shown; EN to be translated):

| Screen | Content |
|---|---|
| Sign-in tab | "Ravi de vous revoir sur Stolos !" / "Connectez-vous à votre compte"; tabs; email; password (show/hide); "Mot de passe oublié ?"; primary button **"S'inscrire"**; footer "Conditions d'utilisation \| Politique de confidentialité" |
| Sign-up tab | "Bienvenue sur Stolos !" / "Créez votre compte"; email; password; **confirm password**; "Créer mon compte"; same footer. **No name field.** |
| 2FA — app only | "Confirmez votre identité"; 6 boxes; "Utiliser un code de récupération"; "Saisissez le code à six chiffres affiché dans votre application d'authentification." |
| 2FA — app + email | same + "Envoyer un code par courriel"; text "…envoyé à l'adresse courriel de votre compte, ou le code affiché dans votre application d'authentification." (single input) |
| 2FA — email only | same + "Renvoyer un code (30s)"; text "…S'il expire, demandez un nouveau code." |
| Recovery code | "Saisissez un code de récupération"; input; "Valider et se connecter"; "Utiliser un code de vérification"; "Chaque code est à usage unique." |
| Forgot password | "Mot de passe oublié ?"; text; email; "Envoyer le lien"; "Retour à la connexion" |
| Check inbox | "Vérifiez votre boîte courriel"; neutral text; "Renvoyer le lien"; "Retour à la connexion" |
| New password | "Créez un nouveau mot de passe"; subtitle; new + confirm password; "Enregistrer le mot de passe"; "Retour à la connexion" |
| Email | Logo + "Stolos"; "Réinitialisez votre mot de passe"; button "Choisir un nouveau mot de passe"; "…Ce lien expire dans une heure."; ignore notice; raw link; footer "Ceci est un message automatique de Histia. Merci de ne pas y répondre." |
| Background | Company cards left and right, cropped by viewport edges: logo circle with letter, name, description, monochrome sectors, status badge ("Fermée" / "Vendue"), large faint letter watermark |

Visual measurements (my reading of the exports, to be checked during the fidelity pass): 594 px glass card centred, 3D logo top centre, title ~28 px, 48 px fields with floating label like the provided `PasswordInput`, tabs with primary underline, full-width primary button ~50 px, code boxes ~52×80 px with 12 px gap, violet glows top and bottom.

### 1.6 Engineering rules (claude.md)

Strict TS (no `any`, no needless assertions), minimal client state, focused components, safe error handling, no secrets/token storage in JS, no leaked server messages, no unnecessary deps, **strict TDD**, full final gate (tests, `tsc`, ESLint, build, responsive, security review, honest report), **no commit/push without authorization**.

### 1.7 Protected — never modified (REQ-6, claude.md, and your instruction)

| File / area | How new code uses it |
|---|---|
| `src/lib/auth.ts` | imported read-only (`auth.api.getSession`) |
| `src/lib/auth-client.ts` | imported as is |
| `src/app/api/auth/[...all]/route.ts` | called through `authClient` only |
| `prisma/schema.prisma`, `prisma/migrations/**`, `prisma.config.ts` | unchanged — no new model, no migration |
| `prisma/seed.ts`, `src/lib/test-accounts.ts`, `src/lib/prisma.ts` | unchanged |
| `src/app/code/page.tsx` | unchanged |

Prisma is only **read** by new code. If a requirement ever seems to need a change here, I stop and explain before touching anything.

---

## 2. Your clarifications (CLAR)

| ID | Decision | Answers |
|---|---|---|
| CLAR-1 | Figma screens provided (§1.5). | missing Figma access |
| CLAR-2 | No separate fleet feature: the "fleet overlay" = the **background company cards**; in scope and responsive. | PDF title "Flottes" / §4.9 |
| CLAR-3 | Add `zod`, `@hookform/resolvers`, `intlayer`, `next-intlayer`; dev: Vitest, Testing Library, jsdom, Playwright. | deps missing from `package.json` |
| CLAR-4 | Companies from a **server-only data module** via the API, **no Prisma change**. Server returns the **description in the requested locale**; sectors and status are **stable identifiers**, labels translated in the frontend. **Names and logos not translated.** | data source & translation scope |
| CLAR-5 | Sign-up `name` (required by the API, absent in Figma) is **derived from the email** local part. | REQ-12 vs Figma |
| CLAR-6 | App + email: **single input**. Before an email code is requested → `verifyTotp`; after → `verifyOtp`, then `verifyTotp` on `INVALID_CODE`. Accepted trade-off: a wrong code costs two attempts. | Figma single input |
| CLAR-7 | Sign-in tab button keeps Figma label **"S'inscrire"** (en: "Sign up"). | Figma inconsistency |
| CLAR-8 | Company logos = **letter monograms** (letter + colour from the API). | logo assets |
| CLAR-9 | Never modify the provided auth server configuration or Prisma schema (§1.7). | — |

---

## 3. Architecture (TECH)

### Route map — REQ-7 leaves routes free; these choices are mine

| URL | Purpose | Satisfies |
|---|---|---|
| `/{locale}/login` | tabs; 2FA + recovery replace the form | REQ-10, 11, 13, 18 |
| `/{locale}/forgot-password` | email form → check-inbox screen | REQ-19 |
| `/{locale}/reset-password?token=…` / `?error=…` | new password or invalid-link state | REQ-20 |
| `/{locale}/account` | signed-in page, protected | REQ-22 |
| `/{locale}` | redirect by session | — |
| `/email` | rendered reset email | REQ-21 |
| `/api/companies?locale=` | company cards data | REQ-31 |
| `/code`, `/api/auth/*` | provided, untouched | REQ-6 |

### Folder structure

```
src/
  proxy.ts                               # Intlayer locale proxy (Next 16)
  app/
    layout.tsx
    [locale]/
      layout.tsx                         # <html lang>, IntlayerProvider, QueryProvider
      page.tsx
      (auth)/
        layout.tsx                       # glows + logo + company background + card slot
        login/page.tsx  forgot-password/page.tsx  reset-password/page.tsx
      account/page.tsx
    email/page.tsx
    api/companies/route.ts
  features/
    auth/
      components/  auth-card, auth-tabs, sign-in-form, sign-up-form, legal-links, form-alert, text-field,
                   two-factor/{two-factor-step, code-input, resend-button, recovery-code-form},
                   forgot-password-form, reset-email-sent, reset-password-form
      hooks/       use-sign-in, use-sign-up, use-verify-code, use-verify-recovery-code,
                   use-send-email-code, use-request-reset, use-reset-password, use-cooldown
      lib/         schemas, auth-error, two-factor-methods, code-distribution, cooldown-store, name-from-email
      auth.content.ts
    companies/
      components/  company-card, company-background, status-badge, company-logo
      server/      companies.data.ts, get-companies.ts      # "server-only"
      lib/         company-schema.ts
      hooks/       use-companies.ts
      companies.content.ts
    email/
      components/  reset-password-email.tsx
      email.content.ts
  lib/ query-client.ts
public/brand/                            # Stolos logo exports (see ASSUME-9)
```

Files modified outside new ones: `package.json` (CLAR-3), `next.config.ts` (`withIntlayer`), `eslint.config.mjs` (ignore generated folders), `.gitignore`; **deleted** `src/app/layout.tsx` and `src/app/page.tsx` (multiple root layouts — see §7 F5; README invites replacing the start page). None is protected.

---

## 4. My technical decisions (TECH) — with trade-offs

| ID | Decision | Why / trade-off | Serves |
|---|---|---|---|
| TECH-1 | **i18n with Intlayer**: `[locale]` segment, `withIntlayer`, `intlayerProxy`, one `*.content.ts` per feature. | Recommended by PDF; removes the need for a switcher (REQ-4). | REQ-3, 4, 10 |
| TECH-2 | **2FA step stored in the URL** (`/login?step=verify&methods=totp,otp`, via `router.replace`, no reload). Sub-mode code/recovery in component state. | Survives reload (needed for REQ-15/16 on the email-only screen). `methods` isn't sensitive (proof = httpOnly 2FA cookie). Parsed with Zod; invalid → sign-in form. Alternative (pure state) loses the screen on reload. | REQ-13–16 |
| TECH-3 | **Auth calls = `authClient` wrapped in TanStack `useMutation`**; each hook converts Better-Auth's `{ data, error }` into a typed thrown `AuthError`; `X-Retry-After` read via `fetchOptions.onError`. | Uses the mandated stack; one place for loading/error state. | REQ-5, 23 |
| TECH-4 | **One pure error normalizer** → closed union (`invalidCredentials`, `emailTaken`, `invalidCode`, `twoFactorExpired`, `invalidToken`, `rateLimited(seconds)`, `unknown`), mapped to translated text. Raw server messages never shown. | Testable, no leaks (claude.md). | REQ-23 |
| TECH-5 | **Error placement**: credentials → alert above the button; email taken → under email field; invalid code → under boxes, boxes cleared + refocus; 429 → "retry in N s" with submit disabled; unknown → generic message. | Errors are not designed (REQ-24): my UX choice. | REQ-23, 24 |
| TECH-6 | **Cooldown mirrored client-side**: after a send, `availableAt = now + 30 s` in `localStorage` per action (`mfa-email-code`, `password-reset`); on 429, `availableAt = now + X-Retry-After`. `useCooldown` = `useSyncExternalStore` + 1 s tick. | Server stays the source of truth. Keyed per action (not per email) because Better-Auth rate-limits by IP + path. If storage is wiped, the next click gets a 429 and re-syncs. | REQ-15, 16 |
| TECH-7 | **Email-only auto-send** only if no cooldown is active; ref-guarded against Strict Mode double effects; a 429 there just sets the countdown. | Avoids a guaranteed 429 on reload; previous code stays valid 3 min. | REQ-14, 15 |
| TECH-8 | **Code input logic in a pure module** (`code-distribution.ts`); `inputMode="numeric"`, `autoComplete="one-time-code"`; paste strips non-digits; `onComplete` fires once; disabled while verifying. | Unit-testable, keeps the component thin. | REQ-17 |
| TECH-9 | **Zod schemas emit message keys** translated at render; RHF via `@hookform/resolvers/zod`. Confirm-password must match (Figma has the field; matching rule is mine). | Locale-agnostic schemas; server stays the authority. | REQ-5, 12 |
| TECH-10 | **Protected page guard on the server**: `auth.api.getSession({ headers })` in the server component → `redirect()`; behind `Suspense`/`connection()` because `cacheComponents` is on. `/login` redirects signed-in users to `/account`. | Cookie presence alone is not authorization. | REQ-22 |
| TECH-11 | **Check-inbox "Renvoyer le lien" after reload**: email kept in `sessionStorage`, not in the URL. If missing, resend goes back to the forgot-password form. | Keeps personal data out of history/logs. | REQ-15, 19 |
| TECH-12 | **Reset**: `redirectTo` includes the current locale; `?error=INVALID_TOKEN` handled on landing and `INVALID_TOKEN` on submit, both with a "request a new link" action; on success → sign-in with a success message. | Covers both failure points of REQ-20. | REQ-20 |
| TECH-13 | **Companies API**: `companies.data.ts` (server-only) `{ id, name, logo: { letter, color }, description: { fr, en }, sectors, status }`; route validates `locale` with Zod and returns the localized DTO; client `useQuery` (`staleTime: Infinity`) + Zod parse. Layer `aria-hidden`, `pointer-events-none`; on failure, no cards — auth never blocked. | Implements CLAR-4/8. | REQ-30–32 |
| TECH-14 | **Responsive background**: cards absolutely positioned in two side columns with `vw`/`vh` + `clamp()`, cropped at edges like Figma; auth card always on top, centre column never overlapped. | Verified by screenshots at both resolutions. | REQ-25 |
| TECH-15 | **`/email`**: server component rendering the designed template with the **latest real reset link** from `DevMail` (read-only); optional `?to=` and `?locale=`; empty state if none. | The PDF only says "visible at `/email`"; using the real link makes it usable end to end. Like `/code`, it's a dev helper exposing a live link. | REQ-21 |
| TECH-16 | **`TextField`** built on the provided `Input`, same visual contract as `PasswordInput`; provided components not modified. | Figma uses the same floating label for email / recovery fields. | REQ-2 |
| TECH-17 | **Name from email** as a pure, tested helper (`jane.doe@x.com` → `jane.doe`). | Implements CLAR-5. | REQ-12 |

---

## 5. Assumptions not yet confirmed (ASSUME)

| ID | Default I'll apply | Why it's needed |
|---|---|---|
| ASSUME-1 | Bare `/login` → `/fr/login` unless cookie / `Accept-Language` says `en`. | PDF requires `/login` but not its language. |
| ASSUME-2 | Every page under `/{locale}/…` except `/code`, `/email`, `/api`. | PDF gives the pattern for login only. |
| ASSUME-3 | `/email` defaults to French. | Email language not specified. |
| ASSUME-4 | Paste of fewer than 6 digits fills from the focused box; 6 digits always fill from box 1. | PDF only describes full-code paste. |
| ASSUME-5 | No "trust this device" option. | Not in Figma. |
| ASSUME-6 | `INVALID_TWO_FACTOR_COOKIE` → back to sign-in form, email prefilled, explanatory message. | Behaviour not specified. |
| ASSUME-7 | Signed-in page = `/{locale}/account` in the same shell: "Vous êtes connecté·e" + name/email + sign out. | PDF: "any page". |
| ~~ASSUME-8~~ | Resolved by step 0 finding F1/F2: every unlisted code now has a specific message. | — |
| ~~ASSUME-9~~ | Resolved 2026-11-30: the real logo exported from Figma is in `public/brand/stolos-logo.svg`, used on every auth screen and in the email. | — |
| ASSUME-10 | "Conditions d'utilisation" / "Politique de confidentialité" link to `#`. | No target pages; building them would be an unrelated feature. |
| ASSUME-11 | ~8 companies with varied names, sectors and statuses. | Figma repeats Doctolib as a placeholder. |
| ASSUME-12 | `auth_PLAN.md` and `claude.md` stay uncommitted until you say otherwise. | Commit policy. |

---

## 6. Testing strategy (claude.md: strict TDD)

Red → green → refactor; each step lands with its tests. The **REQ** column ties tests back to explicit requirements so coverage is auditable.

| Layer | Tooling | What | REQ |
|---|---|---|---|
| Unit | Vitest | `code-distribution` (type, backspace, arrows, paste 6 / <6 / with spaces & dashes, any focus) | 17 |
| Unit | Vitest | `auth-error` (every README code, 429 + header, unknown) | 23 |
| Unit | Vitest | `two-factor-methods` (parse, view model per combination) | 14 |
| Unit | Vitest | `cooldown-store` (fake clock, 429 override, corrupted storage) | 15, 16 |
| Unit | Vitest | schemas (email, password ≥ 8, confirm), `name-from-email`, company DTO + locale | 12, 31 |
| Component | Testing Library + user-event (jsdom); `authClient` mocked **in tests only** | tabs switch without navigation; sign-in errors; 2FA view per methods; email-only auto-send once, not during cooldown; countdown with fake timers and after remount; recovery toggle and back; forgot → confirmation → resend cooldown; reset `?error` and submit `INVALID_TOKEN`; card badge per status | 11, 13–20, 23, 32 |
| Route | Vitest | `/api/companies` per locale; invalid locale → 400 | 31 |
| E2E | Playwright, real seeded DB (`bun run db:seed`), codes read via Prisma helper | 4 test accounts; sign-up; forgot → `/code` → reset → sign in; reused link → error; `/account` unauthenticated → redirect; `/fr` vs `/en`; `/email`; screenshots 1920×1080 & 1400×900 | 10–25 |

Final gate: `vitest run`, `tsc --noEmit`, `bun run lint`, `bun run build`, Playwright, manual pass at both resolutions, each REQ checked off in the final report.

---

## 7. Step 0 findings (done — affects TECH items above)

Facts verified in the installed sources; they refine decisions without changing any REQ or CLAR.

| # | Finding | Source | Impact |
|---|---|---|---|
| F1 | Better-Auth returns **error codes not listed in the README**: `INVALID_BACKUP_CODE` (401, wrong recovery code), `OTP_HAS_EXPIRED` (400, no pending/expired email code), `TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE` (400), `ACCOUNT_TEMPORARILY_LOCKED` (429, after 10 consecutive failures, 15 min, from the lockout — **no `X-Retry-After`**). | `better-auth/dist/plugins/two-factor/*` | TECH-4 union extended: `invalidRecoveryCode`, `emailCodeExpired`, `tooManyCodeAttempts`, `accountLocked`. Resolves ASSUME-8. |
| F2 | Attempt limits: **5 wrong codes per email code** (then request a new code; sign-in still valid); **5 wrong app/recovery codes per sign-in attempt**, after which the 2FA cookie is deleted → user must **sign in again**. | `otp/index.mjs`, `totp/index.mjs`, `verify-two-factor.mjs` | `TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE` handled per factor: email → "request a new code"; app/recovery → back to sign-in form (like `INVALID_TWO_FACTOR_COOKIE`). |
| F3 | CLAR-6 fallback detail: `verifyOtp` returns `OTP_HAS_EXPIRED` (not `INVALID_CODE`) when the email code expired. A wrong code in the fallback counts as **one OTP failure + one app failure + two account failures** (lockout at 10). | same | Fallback to `verifyTotp` on `INVALID_CODE` **and** `OTP_HAS_EXPIRED`. The trade-off you accepted is now quantified: ~5 wrong codes in "app + email" mode trigger the 15-min account lock. |
| F4 | Invalid/expired reset link → redirect to `callbackURL?error=INVALID_TOKEN`; links last **3600 s** (matches the email's "expire dans une heure"). | `api/routes/password.mjs` | Confirms TECH-12. |
| F5 | Next 16: `/code` and `/email` must stay outside `/{locale}`, but a root layout must render `<html>`/`<body>`. Next supports **multiple root layouts when `app/layout.tsx` is omitted**. | `docs/.../layout.md` | §3 change: **delete `src/app/layout.tsx` and `src/app/page.tsx`**; root layouts become `app/[locale]/layout.tsx` (with `lang`), **new** `app/code/layout.tsx` (so `code/page.tsx` stays untouched) and `app/email/layout.tsx`, sharing one `<html>` shell component. Bare `/` is redirected by the proxy. |
| F6 | With `cacheComponents`, reading the session (`headers()`/`cookies()`) **must sit inside `<Suspense>`** (build error otherwise); routes navigated away from stay mounted (hidden) via React `<Activity>`, so effects re-run when shown again. | `docs/.../authentication-with-cache-components.md`, `cacheComponents.md` | TECH-10 confirmed; auto-send (TECH-7) and countdown effects must be safe to re-run — the cooldown check already makes them idempotent. |
| F7 | Intlayer 9: `IntlayerProvider` from `next-intlayer/server` in the locale layout, `useIntlayer(key)` in server and client components, `getIntlayer(key, locale)` outside components, `intlayerProxy` from `next-intlayer/proxy`, `routing.mode: "prefix-all"`. | `next-intlayer/dist/types` | TECH-1 confirmed, `intlayer.config.ts` uses `prefix-all`, default `fr` (ASSUME-1). |
| F8 | `glassmorphism`'s `var(--blur-md)` resolves: Tailwind emits `--blur-md: 12px`. | built CSS | No change to `globals.css`. |
| F9 | Bun blocked install scripts for `prisma`, `@prisma/engines`, `esbuild`, `@parcel/watcher`; everything works without them (prebuilt binaries). | `bun pm untrusted` | Not trusted — nothing to do. |

Step 0 tooling: `intlayer.config.ts`, `next.config.ts` (`withIntlayer`), `vitest.config.mts` + `vitest.setup.ts`, `playwright.config.ts` (single 1920×1080 project, serial, because flows share server rate limits; responsive spec sets both viewports itself), scripts `typecheck` / `test` / `test:watch` / `test:e2e`, `.gitignore` + ESLint ignores for `.intlayer/`, Playwright output. `@testing-library/dom` added (required peer of `@testing-library/react`).

### Step 1 notes (done)

Pure modules in `src/features/auth/lib/` (each with its test file): `auth-error`, `two-factor-methods`, `code-distribution`, `cooldown-store`, `schemas`, `name-from-email`. Decisions taken while implementing (all **TECH**):

- **Fallback also on `tooManyCodeAttempts`** (CLAR-6 implementation detail): after 5 wrong tries the email code is dead, but the user may be typing app codes; stopping there would block a valid app code. Verifier order stays `otp → totp`.
- **Recovery code** accepted with or without the dash, trimmed; the dash is re-inserted before sending (server compares `xxxxx-xxxxx` exactly, case-sensitive).
- **Password rules** 8–128 = Better-Auth defaults (README states the minimum). Sign-in only checks "not empty".
- **Cooldown duration is not duplicated** on the client: `start(action, seconds)` takes it as an argument; the value will come from `RESEND_COOLDOWN_SECONDS` (server, read-only import) through a server component, or from `X-Retry-After`. Stored deadlines are capped at 1 h and fall back to memory if storage is blocked.
- Mutation check: deliberately breaking the paste logic made 5 tests fail; a `when` option I had added to the Zod refine turned out to change nothing (Zod 4 already skips the match check after a "required" failure) — removed as unnecessary complexity, behaviour pinned by tests.

### Step 2 notes (done)

`src/features/auth/components/`: `TextField`, `CodeInput`, `ResendButton`; `hooks/use-cooldown.ts`; `lib/browser-cooldown-store.ts` (one store per page). All texts come in as props (translated by callers), like the provided `PasswordInput`. Decisions (**TECH**):

- **`TextField`** repeats `PasswordInput`'s classes instead of sharing them: `PasswordInput` is provided code I don't modify.
- **`CodeInput`** keeps its digits internally; the parent clears it by remounting with a new `key` (e.g. after `INVALID_CODE`). `onComplete` fires from the event handler (not an effect) each time the boxes hold a *new* complete code, so correcting one digit re-submits. Content is selected on focus so typing replaces the digit. `autoComplete="one-time-code"` on the first box for OS autofill.
- **`useCooldown`** = `useSyncExternalStore` + 1 s tick; server snapshot is `0`, the real value appears after hydration. Re-renders only when the number of seconds changes.
- **`ResendButton`** only displays and disables; the caller starts the cooldown from the server's answer (success → 30 s, 429 → `X-Retry-After`).
- Test tooling: Vitest 5 fakes `setTimeout` by default, which hangs Testing Library's async wrapper; countdown tests fake only `Date`, `setInterval`, `clearInterval`.

### Step 3 notes (done)

Routing and layout: `src/proxy.ts` (Intlayer), root layouts `app/[locale]/layout.tsx` and `app/code/layout.tsx` sharing `components/layout/app-document.tsx`; **deleted** `app/layout.tsx` and `app/page.tsx` (F5); `app/[locale]/page.tsx` → login; `app/[locale]/(auth)/layout.tsx` with `AuthShell` (glows, logo, centred slot) and `AuthCard` (glass card, region named by its title); translated 404; `QueryProvider`. Decisions (**TECH**):

- **Locale in server components = `next/root-params`** via `getAppLocale()` + `getIntlayer(key, locale)`. `useIntlayer` without a locale read the request headers (pages don't share the layout's server context in Next 16) and broke prerendering; with root params `/fr/login` and `/en/login` are **static**.
- **404**: catch-all `app/[locale]/[...rest]` → `notFound()` + `app/[locale]/not-found.tsx` (translated, real 404 status), instead of the experimental `global-not-found`. Unknown locales (`/de/login`) are redirected by the proxy under a valid locale and end there too.
- **Proxy matcher** excludes exactly `/api`, `/code`, `/email` (with or without sub-path), `_next`, files.
- **Default locale** (ASSUME-1) confirmed end to end: cookie → `Accept-Language` → `fr`. An English browser gets `/en/login`, any other `/fr/login`.
- **Logo** = vector placeholder (`components/brand/stolos-logo.tsx`, ASSUME-9) until the export arrives.
- `tsconfig.json` includes `.intlayer/**/*.ts` (generated locale types); TanStack mutations never retry (a retry would burn a code attempt or hit the rate limit).
- Tests: 116 unit (incl. locale helper in a Node environment, shell/card a11y), 10 Playwright (routing, 404, `/code` and `/api` untouched). A "regression" on `/code` was only the stopped Postgres container (`ECONNREFUSED`) — `bun run db:up` is needed after a reboot.

### Step 4 notes (done)

`LoginCard` (tabs, WAI-ARIA keyboard pattern) with `SignInForm` / `SignUpForm`, `/{locale}/account` (in the same shell, ASSUME-7) with `SignOutButton`; `/login` sends signed-in visitors to `/account`. Decisions (**TECH**):

- **`authClient` results are typed `any`** (checked with a type probe), so `callAuth` treats them as untrusted: Zod-parses `{ data, error }` and the payload, reads `X-Retry-After` through `fetchOptions.onError`, and turns network failures and unexpected shapes into `unknown`. Request functions live in `lib/auth-requests.ts`; hooks are thin `useMutation` wrappers.
- **Texts as props**: pages read `getIntlayer(key, locale)` on the server and pass plain strings (`LoginText`, `AccountText`); `{seconds}` / `{name}` placeholders filled by `formatMessage`. Keeps `/fr/login` prerendered and components testable (Intlayer cannot load under jsdom).
- **Session guard** (TECH-10): `server/current-user.ts` (`server-only`) calls `auth.api.getSession` with the request headers and returns only `{ name, email }`; anything unexpected counts as signed out. Read at request time inside `Suspense` — **not** `use cache: private`, whose 5-min client cache could show the account after sign-out. `/fr/login` and `/fr/account` are partial prerenders: static shell + streamed session check.
- **Sign-out** = full page load to `/login` (`lib/browser-navigation.ts`), so no signed-in screen survives in the router cache or kept-alive routes. Sign-in success resets the form before navigating for the same reason.
- **Errors**: wrong credentials and unknown → alert above the button; email taken / password refused → under the field; 429 → alert with a live countdown and the submit disabled (cooldown actions `sign-in`, `sign-up`, kept across reload). Raw server or Zod messages are never displayed (`getFieldErrorMessage` falls back to the generic text).
- **2FA hand-off** (TECH-2): sign-in with `twoFactorRedirect` → `router.replace("?step=verify&methods=…")`. The verify screen itself is step 5; until then the form stays visible.
- Field labels "Adresse courriel" / "Mot de passe" / "Confirmer le mot de passe" are my reading of Figma — to check in step 8.
- Vitest aliases `server-only` to Next's own empty server stub (no new dependency).
- **E2E isolation**: Better-Auth rate-limits sign-in per IP taken from `X-Forwarded-For`; each test sends its own address. Observation for the report: the provided server trusts that header, so a client can pick its rate-limit bucket (server config is protected — not changed).
- To fix in step 8: sign-up with three field errors is taller than 900 px (page scrolls).
- Tests: 176 unit/component, 18 Playwright (sign-in, sign-out, guard, wrong credentials, 429 countdown, 2FA hand-off, tabs without reload, sign-up, email taken). Mutation check: removing the 429 disable, the email-taken field error or arrow-key navigation each fails its test.

### Step 5 notes (done)

`LoginFlow` (reads the URL) → `LoginCard` or `TwoFactorCard` (`TwoFactorCodeStep` / `RecoveryCodeForm`); `useEmailCodeSender`; `lib/two-factor-step.ts` (URL contract). Decisions (**TECH**):

- **URL contract** (TECH-2): `?step=verify&methods=totp,otp`, plus `&emailCode=sent` once an app + email account requested a code, so CLAR-6's verifier order survives a reload. Invalid values → sign-in form.
- **No flash on reload**: `LoginFlow` uses `useSearchParams` inside `Suspense`; because the page also reads the session, Next renders it on the server with the real search params (Next 16 `useSearchParams` docs). The static shell only holds a loading card.
- **Navigation lives in `LoginFlow`**; `LoginCard` now reports `onSignedIn` / `onTwoFactorRequired`.
- **Errors**: wrong / expired code → under the boxes, boxes cleared and refocused (remount). `INVALID_TWO_FACTOR_COOKIE` → back to sign-in with a notice (ASSUME-6, **without** prefilling the email: it is not kept anywhere). Too many attempts: email code → "request a new code"; app or recovery code → back to sign-in (F2: Better-Auth deletes the attempt). Refused recovery code → under the field.
- **Email code**: confirmation message after each send (not in Figma); 429 only sets the countdown from `X-Retry-After` (the previous code is still valid). Auto-send (email only) lives in `TwoFactorCard`, so switching to the recovery code and back does not send again; guarded against Strict Mode and skipped during a cooldown (TECH-7).
- Text: Figma's "Renvoyer un code (30s)" = label + `({seconds}s)`; the start of the email-only instruction ("Saisissez le code à six chiffres envoyé…") is my completion of the Figma text I had — to check in step 8.
- Tests: 220 unit/component, 25 Playwright (real codes read from `/code`: app code, wrong code, paste from box 4, email-only auto-send + countdown after reload without a new code, app + email by email, recovery code once + back, stale step).
- **Mutation check found two weak tests**, now fixed: (1) Strict Mode nested inside the test wrapper does not double-run effects, so the "sent once" test proved nothing — `renderWithQuery({ strict })` now uses Testing Library's root-level `reactStrictMode`; (2) the "no resend during cooldown" test asserted before the async send could happen — it now flushes first. Both mutations are caught now, as are the verifier order and the box reset.

### Step 6 notes (done)

`/{locale}/forgot-password` (`ForgotPasswordFlow` → `ForgotPasswordForm` / `ResetLinkSent`), `/{locale}/reset-password` (`ResetPasswordCard`), `/email` (own root layout, `ResetPasswordEmail`, `server/latest-reset-link.ts`). Decisions (**TECH**):

- **Check-inbox screen in the URL** (`?sent=1`), read by the page on the server (`searchParams`), so a reload shows it directly with its countdown (cooldown action `password-reset`). The address stays in **sessionStorage** (TECH-11, validated on read); if it is gone, "Renvoyer le lien" returns to the form. Same neutral text whether the account exists or not (REQ-19).
- **Reset page**: the token is shape-checked on the server (`resetTokenSchema`); `?error=INVALID_TOKEN`, no token or a malformed one → "link no longer works" with "Demander un nouveau lien"; `INVALID_TOKEN` on submit → same screen. Success → `/login?reset=done`, shown as a polite **success** status (notices now have a tone: error = alert, success = status). `referrer: no-referrer` and `noindex` on the page, since the URL carries the token.
- **`/email`** (TECH-15): latest `PASSWORD_RESET` row of `DevMail`, read only, optional `?to=` (validated; an invalid address shows the empty state instead of someone else's email). The email's language comes from the link's `callbackURL` (`/en/…` → English, otherwise French, ASSUME-3), set with `lang` on the email itself; only http(s) links are rendered. Like `/code`, it exposes live links: a development stand-in for a mailbox.
- Copy written by me (no Figma text available in my notes): forgot subtitle, check-inbox text, new-password subtitle, invalid-link texts, email body — to check in step 8 with the Figma screens.
- Tests: 254 unit/component, 31 Playwright (full forgot → `/email` → new password → sign in with it, reused link refused, unknown address same answer, dead link on submit / without token, `/email` empty state, English page). E2E creates a fresh account per run so seeded passwords never change. Mutation check: refused-link screen, missing-address fallback, `javascript:` guard and stored-address validation each fail their test when removed.
- A dev-overlay "1 Issue" seen while taking screenshots was Playwright's own caret-hiding style hitting a page not yet hydrated; the same flow without screenshots logs no errors.

### Step 7 notes (done)

`GET /api/companies?locale=fr|en` (`app/api/companies/route.ts`) → `features/companies/server/get-companies.ts` over the server-only `companies.data.ts`; `CompanyBackground` (client, `useCompanies` = `useQuery` + Zod) passed as `background` by the `(auth)` layout with server-read labels (`companies.content.ts`). Decisions (**TECH**, implementing TECH-13/14, CLAR-4/8):

- **Payload**: `{ companies: [{ id, name, logo: { letter, color }, description, sectors, status }] }`; description already in the requested language, sectors and status as identifiers. Missing or unsupported `locale` → 400 `{ error: "INVALID_LOCALE" }`. The client validates the whole answer (unknown sector/status, non-hex colour, logo of more than one letter → rejected), since colour and letter end up in styles and text.
- **Translations**: 32 sectors and the two badges (`Fermée`/`Closed`, `Vendue`/`Sold`) in fr/en. Exhaustiveness is checked by TypeScript twice: `satisfies Record<Sector, …>` in the content file and `CompanyText` at the layout. Badge rule in one pure function (`companyBadge`, REQ-32).
- **Layout**: 8 places measured on the Figma 1920×1080 frames (4 per side, cropped by the viewport edges) expressed in percentages, cards 550 px wide, so the centre column stays free at 1920×1080 and 1400×900 (checked by e2e bounding boxes). Layer at 50 % opacity, `aria-hidden` (inherited from the shell), hidden below 1024 px where cards would sit under the form. Loading or failure → no cards; signing in is never blocked.
- **Data** (ASSUME-11): 8 fictional companies (no real company is shown as closed or sold), statuses covering both badges; the first and fourth (left column) carry "Fermée" and "Vendue" like Figma.
- Figma frames recovered from the earlier conversation (the 10 screens + card component) were used for positions and card anatomy; fine-tuning (colours, exact text greys) stays for step 8.
- Tests: 283 unit/component (+29: badge rule, payload schema, localized data, route 200/400, card, background incl. failure states), 37 Playwright (+6: API per locale, fr/en labels and badges, cards hidden from assistive tech, no overlap with the logo and form at both resolutions). Mutation check: badge rule, locale validation, localized descriptions, payload validation, sector translation and the empty loading state each fail their tests when broken. One vacuous test (asserting "no card" before the answer arrived) was found by that check and fixed by waiting for the failed query state.
- Windows note: a file lock once stopped Intlayer from refreshing `.intlayer/types/intlayer.d.ts` in dev (EPERM); `bunx intlayer build` regenerates it.

### Step 8 notes (done)

Method: the Figma frames sent earlier (recovered from the conversation) were compared with screenshots of every screen at 1920×1080, colours **sampled pixel by pixel** (page, glows, card, fields, text), then re-checked at 1400×900.

- **Bug found (F10)**: `cn()` (provided `src/lib/utils.ts`, tailwind-merge) does not know the project's custom font sizes (`text-s`, `text-sx`, `text-l`…) and drops them as colours when a `text-<colour>` follows. The code boxes were 16 px instead of 32, the tabs and the form alerts also lost their size. Fixed in my components with `text-[length:var(--text-…)]`, the convention the provided Button already uses; `utils.ts` left untouched (provided file). A safer global fix is `extendTailwindMerge` with the project's sizes — **to do only with your authorization**. Guarded by an e2e test reading computed sizes (mutation-checked).
- **Surface**: page `#1d1836`, glows re-measured (reach and brightness within a few shades of Figma), card = provided `glassmorphism` with a light veil (`--glass-background`) instead of the dark default, as in Figma; company cards dimmed to Figma's level.
- **Layout per Figma**: compact centred tabs (active in lavender, full-width divider), "Mot de passe oublié ?" on the left, fields 16 px apart, 32 px before the button, white 14 px footer; 2FA links stacked (email action first), light body text; recovery view titled "Saisissez un code de récupération" with the explanation under the link; resend label dimmed while the countdown stays readable.
- **Copy from Figma** replaced mine: forgot subtitle, check-inbox text, new-password subtitle, recovery explanation, "Confirmez le mot de passe", email paragraphs. English versions are my translations.
- **Email** (`/email`) rebuilt to the Figma design: violet frame, centred logo, dark card, button first, faint logo watermark, footer under the card.
- **Second pass after your review ("doesn't look like Figma")**, comparing Figma and the app side by side at the same scale:
  - **Fields**: with your authorization (2026-11-30), the provided `password-input.tsx` was restyled to Figma — light fill, 14 px white label, 20 px inner padding, eye always shown (crossed out while hidden), tighter error spacing. Behaviour and API unchanged. `TextField` mirrors it.
  - **Logo**: redrawn from the Figma frames (three silver arcs ending in spheres, with depth and shading). Still a vector approximation until the real asset is exported.
  - Button and tab text at medium weight; sign-in card 58 px side padding; cards raised to Figma's vertical position.
  - **Company cards were invisible on your screen**: they were hidden below 1024 px of window width, and a laptop with Windows display scaling is often narrower than that. Now hidden only below 768 px (they slide under the blurred card); an e2e test checks 1280×720.
  - **Dev-only issue found**: edits made with `sed` while the dev server ran were not picked up by Tailwind's scan (stale CSS, even after a restart, until `.next` was cleared). Production builds were not affected (the e2e suite builds from scratch).
- **Fit to the browser window (third pass, after "too big, crowded and scrollable at 100 %")**: the Figma sizes were applied 1:1, and I had tested with a viewport equal to the screen (1920×1080, 1400×900). A real window is ~130 px shorter (toolbars, taskbar), and laptops at 125 % show ~1536×730, so the layout overflowed. Now every auth size is in rem (Figma px / 16) and the locale layout sets the root size from the window height: `clamp(11px, 100vh / 60, 16px)` (enlarged slightly at your request, from `12px … 100vh / 64`, then floor lowered so no window down to ~650 px scrolls) — full Figma size from ~960 px of height, proportional below; under the floor only the decorative space (logo, gaps) keeps shrinking. Result: no scrolling at 1920×950 and 1400×770 (e2e). Sizes outside the PDF (laptops at 125 %, small windows) were only measured, not tested, at your request to stay within the specification.
- **Not matched**: "Histia" in the email footer is not underlined (no link target given); Figma's curly apostrophes (’) are kept straight; text looks slightly heavier on Windows than in Figma (font rendering; same font, sizes and widths).
- **Responsive**: 1920×1080 and 1400×900 checked on every screen; sign-up with three errors at 900 px slightly exceeds the viewport and scrolls (e2e checks the button and links stay reachable).
- **A11y**: email-code confirmation kept for screen readers only (not in Figma, the countdown shows it visually); keyboard focus visible on every control (tabs, links, button; fields via the provided border change).
- Tests: 283 unit/component, 41 Playwright (+4: design font sizes, sign-up errors at 1400×900, no scrolling in 1920×950 / 1400×770 windows; recovery test locator made exact since the card heading now contains "code de récupération").

### Step 9 notes (done) — final quality gate

- **Logo**: the Figma export you added (`public/brand/stolos-logo.svg`, a 169×167 SVG wrapping the 3D PNG) replaces my redrawing everywhere; sized to Figma (≈167 px tall at 1080) without bringing back any scrolling.
- **Repeated e2e runs**: each run of the recovery-code test uses one of `app@example.com`'s recovery codes; after many runs they run out and that test fails with an empty code. `bun run db:seed` restores the accounts — run it before the suite if it has been run many times.
- **Gate, from a clean `.next`**: `bun run test` 283/283 · `bun run typecheck` clean · `bun run lint` clean · `bun run build` succeeds, no warnings · `bun run test:e2e` 41/41 on the production build.
- **Fixes found by the gate**: `typecheck` failed on a clean checkout (Next's route types `PageProps`/`LayoutProps` are generated) → script is now `next typegen && tsc --noEmit`. The dev-only "Could not validate `instant`" error on `/[locale]` (a page that only redirects) → `export const instant = false`, as documented by Next. One needless `eslint-disable` removed (`code-input.tsx`), one unused export removed (`AuthErrorType`).
- **Security review**: no `dangerouslySetInnerHTML`/`eval`, no `console` logging, no secrets in client code, no tokens in JS storage (session = Better-Auth httpOnly cookies; `localStorage` holds cooldown end times only, `sessionStorage` the address for "Renvoyer le lien"); every server answer validated with Zod; raw server messages never shown; `/account` guarded on the server; reset token kept out of referrers; `/api/companies` validates its input. Findings to report, not changed: (1) `bun audit`: `effect` ≤ 3.22.0 ReDoS (high), transitive via `@hookform/resolvers` and Prisma's config, the affected `Schema.TemplateLiteral` is not used by the app; (2) the provided server trusts `X-Forwarded-For` for rate limiting (protected config); (3) `/email` and `/code` expose live links by design (dev helpers); (4) the GitHub repository is public and contains `Cas pratique.pdf` (Figma password, contact address), committed on 2026-11-19 before this work.
---

## 8. Implementation order (after approval)

0. Install CLAR-3 deps; read Next 16 docs; Intlayer, Vitest, Playwright setup; smoke test; check `--blur-md` used by `glassmorphism` actually resolves (report only, `globals.css` not edited without asking).
1. Pure libs (TDD): error normalizer, schemas, methods parser, code distribution, cooldown store, name-from-email.
2. `CodeInput`, `TextField`, `ResendButton` + `useCooldown`.
3. `[locale]` layout, proxy, providers, auth shell.
4. Sign-in / sign-up → account page + guard + sign-out.
5. 2FA step (3 cases, resend, recovery).
6. Forgot / reset password + `/email`.
7. Companies endpoint + background cards + translations.
8. Figma fidelity, responsive, a11y.
9. E2E, final quality gate, final report.

