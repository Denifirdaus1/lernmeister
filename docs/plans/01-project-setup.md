# Plan 01 — Project Setup & Tooling

**Sprint**: 1  •  **Priority**: P0  •  **Depends on**: —
**Outputs**: repo siap dipakai, Supabase project terhubung, lint/format/CI hijau di branch `main`.

---

## 1. Tujuan

Menyiapkan fondasi engineering: Next.js 14 App Router + TypeScript strict, Tailwind, shadcn/ui, Supabase project (dev & staging), env management, lint/format, dan CI dasar. Setelah plan ini selesai, developer berikutnya bisa langsung mengerjakan plan #02 tanpa setup tambahan.

---

## 2. Acceptance Criteria

- [ ] `npm run dev` menampilkan halaman placeholder di `http://localhost:3000` tanpa error.
- [ ] `npm run lint`, `npm run typecheck`, `npm run format:check` lulus.
- [ ] Supabase CLI terhubung ke project staging (`supabase status` OK).
- [ ] `.env.local.example` berisi **seluruh** env yang dipakai aplikasi (tanpa value).
- [ ] CI (GitHub Actions) menjalankan lint + typecheck + unit test pada PR ke `main`.
- [ ] shadcn/ui terinstall dan komponen contoh (`Button`, `Input`, `Card`, `Dialog`, `Toast`) bisa di-import.

---

## 3. Implementation Steps

### 3.1 Bootstrap repo

1. Init Next.js: `npx create-next-app@latest lernmeister --ts --app --tailwind --eslint --src-dir --import-alias "@/*"`.
2. Pindahkan kode ke root repo (atau biarkan struktur default).
3. Aktifkan TypeScript strict di `tsconfig.json`:
   ```json
   { "compilerOptions": { "strict": true, "noUncheckedIndexedAccess": true } }
   ```

### 3.2 Tooling: lint, format, hooks

1. Install Prettier + plugin Tailwind: `npm i -D prettier prettier-plugin-tailwindcss`.
2. Install Husky + lint-staged untuk pre-commit format & lint.
3. Tambah scripts:
   ```json
   {
     "lint": "next lint",
     "typecheck": "tsc --noEmit",
     "format": "prettier --write .",
     "format:check": "prettier --check .",
     "test": "vitest run",
     "test:e2e": "playwright test"
   }
   ```

### 3.3 UI library

1. Init shadcn/ui: `npx shadcn@latest init` (style: default, base color: slate).
2. Tambah komponen yang dipakai prototype:
   - `button`, `input`, `select`, `card`, `dialog`, `dropdown-menu`, `toast`, `tabs`, `progress`, `badge`, `tooltip`, `switch`, `skeleton`.
3. Buat `src/lib/utils.ts` dengan `cn()` helper (otomatis dari shadcn).
4. Setup font (`next/font`) — Syne untuk heading, DM Sans untuk body, sesuai prototype.
5. Pindahkan token warna prototype (`--bg`, `--surface`, `--blue` dst.) ke `tailwind.config.ts` extend `colors` agar bisa dipakai utility.

### 3.4 State & Data

1. Install: `npm i zustand @tanstack/react-query @tanstack/react-query-devtools`.
2. Buat `src/providers/query-provider.tsx` (client component) dan wrap di `app/layout.tsx`.
3. Buat skeleton store: `src/stores/session-store.ts` (kosong, akan diisi di plan #07).

### 3.5 Validation & Forms

1. Install: `npm i react-hook-form zod @hookform/resolvers`.
2. Buat `src/lib/zod.ts` untuk schema umum (mis. `uuidSchema`, `iso639Schema`).

### 3.6 Supabase

1. Install Supabase: `npm i @supabase/supabase-js @supabase/ssr`.
2. Install CLI dev dep: `npm i -D supabase`.
3. `npx supabase init` → menghasilkan `supabase/` folder.
4. Buat 2 project di dashboard Supabase: `lernmeister-staging` dan `lernmeister-prod`.
5. Link CLI ke staging: `npx supabase link --project-ref <staging-ref>`.
6. Buat clients:
   - `src/lib/supabase/server.ts` — server client (`createServerClient` dari `@supabase/ssr`, baca cookies).
   - `src/lib/supabase/browser.ts` — browser client (`createBrowserClient`).
   - `src/lib/supabase/service.ts` — service-role client untuk Edge Functions / API routes (dipakai di plan #05).

### 3.7 Environment Variables

Buat `.env.local.example`:

```
# Public (browser)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Server-only
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5

# OAuth (configured in Supabase, listed for reference)
# GOOGLE_CLIENT_ID=
# GOOGLE_CLIENT_SECRET=
```

Tambahkan validasi env di `src/lib/env.ts` menggunakan Zod (fail-fast pada start).

### 3.8 CI (GitHub Actions)

Buat `.github/workflows/ci.yml`:
- Trigger: `push`/`pull_request` ke `main`.
- Steps: checkout → setup-node 20 → cache npm → `npm ci` → `npm run lint` → `npm run typecheck` → `npm run test`.

### 3.9 Struktur Folder Awal

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                 # marketing/landing placeholder
│   └── (app)/                   # authenticated app group (diisi plan berikutnya)
├── components/
│   └── ui/                      # shadcn components
├── lib/
│   ├── supabase/
│   ├── env.ts
│   ├── utils.ts
│   └── zod.ts
├── providers/
├── stores/
└── styles/
supabase/
├── migrations/                  # diisi plan #02
└── functions/                   # diisi plan #05
```

### 3.10 README

Update `README.md`:
- How to clone & run.
- Env setup (rujuk `.env.local.example`).
- Daftar script.
- Link ke `docs/plans/00-overview.md`.

---

## 4. Files Created/Modified

- `package.json`, `tsconfig.json`, `next.config.js`, `tailwind.config.ts`, `postcss.config.js`
- `.eslintrc.json`, `.prettierrc`, `.prettierignore`, `.husky/`
- `src/lib/supabase/{server,browser,service}.ts`
- `src/lib/env.ts`
- `src/providers/query-provider.tsx`
- `src/app/layout.tsx`, `src/app/page.tsx`
- `supabase/config.toml`
- `.github/workflows/ci.yml`
- `.env.local.example`
- `README.md`

---

## 5. Testing Checklist

- [ ] `npm ci && npm run lint && npm run typecheck` lulus dari fresh clone.
- [ ] `npm run dev` mendengarkan di port 3000 dan render landing.
- [ ] Salah set env (mis. hapus `NEXT_PUBLIC_SUPABASE_URL`) → app gagal start dengan error message yang jelas (validasi Zod).
- [ ] CI workflow hijau di PR pertama.

---

## 6. Definition of Done

- Semua acceptance criteria ✅
- README terupdate dengan instruksi setup
- Branch `main` dilindungi (require status checks)
- Semua dev sudah punya akses ke Supabase staging project
