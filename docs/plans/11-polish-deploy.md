# Plan 11 — Polish, Hardening & Deployment

**Sprint**: 7  •  **Priority**: P0  •  **Depends on**: semua plan sebelumnya
**Outputs**: error states konsisten, loading skeletons, mobile responsive, performance ok, monitoring, deploy ke Vercel + Supabase prod.

---

## 1. Tujuan

Membawa MVP dari "berfungsi" ke "siap rilis": error UX, loading states, responsiveness, performance, observability, deploy.

---

## 2. Acceptance Criteria

- [ ] Semua route punya `loading.tsx` (skeleton) dan `error.tsx` (boundary).
- [ ] Toast error terpusat untuk action failures (jaringan, validasi, server).
- [ ] Lighthouse score ≥ 90 (Performance, Accessibility, Best Practices) di halaman utama.
- [ ] Aplikasi usable di viewport 360×640 (Galaxy S5) — sidebar collapsible.
- [ ] Sentry (atau alternatif) menangkap unhandled errors di prod.
- [ ] `vercel deploy --prod` sukses; smoke test post-deploy lulus.
- [ ] Supabase prod migrasi selaras dengan staging (`supabase db diff`).
- [ ] Backup strategy: Supabase auto-backup aktif (sudah default Pro tier).
- [ ] Privacy/Terms page ada (placeholder text minimal).

---

## 3. Implementation Steps

### 3.1 Loading & Error Boundaries

Untuk setiap segment di `app/(app)`:
- `loading.tsx` — skeleton mengikuti layout halaman (pakai `Skeleton` shadcn).
- `error.tsx` — fallback UI dengan tombol "Try again" + Sentry capture.
- `not-found.tsx` — halaman 404 friendly.

### 3.2 Global error handler

`src/components/providers/toast-provider.tsx` — wrap `<Toaster>` dari shadcn/sonner.

`src/lib/api-client.ts` — central fetch wrapper:
- Throw typed errors (`HttpError`).
- Server actions wrapper di `src/lib/actions.ts` sudah ada — extend untuk return discriminated union `{ ok: true, data } | { ok: false, error }`.

### 3.3 Mobile responsive

- Sidebar: di < 768px, jadi top bar dengan hamburger; pakai `Sheet` shadcn untuk drawer.
- Dashboard stat cards: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`.
- Folder grid: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
- Session question: full-width pada mobile, max-w-2xl pada desktop.
- Flashcard scene: tinggi auto-adjust, font-size lebih kecil di mobile.

### 3.4 Performance

- Pakai `next/image` untuk avatar Google.
- Tag query React Query `staleTime` yang sesuai (>= 30s untuk data dashboard).
- Bundle analyzer: `next-bundle-analyzer` → review chunk besar; pisahkan `pdfjs-dist` (di Edge function, bukan client).
- Lazy-load komponen besar: `dynamic(() => import('./flashcard-scene'), { ssr: false })`.

### 3.5 Observability

- Sentry SDK: `@sentry/nextjs` init di `instrumentation.ts`.
- Log structured di Edge functions pakai `console.log` JSON; Supabase logs aggregator.
- Optional: PostHog atau Plausible untuk product analytics.

### 3.6 Security review

- [ ] CSP headers (Next.js `headers()` config).
- [ ] CORS — Supabase default sudah baik.
- [ ] RLS test (plan #12) lulus.
- [ ] Rate limit `/api/upload/init` & `/api/sessions` per user.
- [ ] Service role key **tidak pernah** ter-bundle ke client (ESLint rule custom atau audit manual).

### 3.7 Deployment Steps

#### Supabase Production

1. Buat project `lernmeister-prod`.
2. Apply migrasi: `supabase db push --project-ref <prod-ref>`.
3. Deploy edge functions: `supabase functions deploy extract-page --project-ref <prod-ref>`.
4. Set secrets: `supabase secrets set OPENAI_API_KEY=... --project-ref <prod-ref>`.
5. Aktifkan pg_cron job (otomatis dari migrasi 011).
6. Set Auth redirect URLs ke domain prod.

#### Vercel

1. Connect repo.
2. Set env vars production (mirror dari `.env.local.example`).
3. Set root domain (custom domain DNS).
4. Aktifkan Preview deployments untuk PR.
5. Set build command default (`next build`).
6. Aktifkan Vercel Analytics.

#### Smoke test post-deploy

1. Login Google.
2. Create folder.
3. Upload 1 image → verifikasi extraction.
4. Run review session 3 questions → end → summary.
5. Review 1 flashcard → check due_date update.
6. Logout → login lagi → state preserved.

### 3.8 Documentation

- README final dengan badges (CI status, license).
- `docs/RUNBOOK.md` — incident response (DB down, OpenAI rate limit, file cleanup macet).
- `docs/CONTRIBUTING.md` — code style & PR checklist.

---

## 4. Files Created/Modified

```
src/instrumentation.ts                    # Sentry init
src/app/error.tsx, loading.tsx, not-found.tsx
src/app/(app)/**/error.tsx, loading.tsx
src/components/layout/mobile-sidebar.tsx
src/lib/api-client.ts
docs/RUNBOOK.md
docs/CONTRIBUTING.md
.github/workflows/deploy.yml              # optional: auto deploy on tag
```

---

## 5. Testing Checklist

- [ ] Lighthouse run di `/dashboard` ≥ 90 semua kategori.
- [ ] Network throttle "Slow 4G": dashboard loadable < 3s perceived.
- [ ] Tablet viewport (768): sidebar tampil, grid 2-col.
- [ ] Mobile (360): sidebar drawer, grid 1-col.
- [ ] Force error di server action → toast tampil dengan pesan ramah.
- [ ] Sentry test: throw error di dev → muncul di Sentry dashboard.
- [ ] Smoke test post-deploy lulus.

---

## 6. Definition of Done

- Production URL hidup dan stabil.
- Smoke test lulus.
- Monitoring aktif (Sentry + Vercel Analytics + Supabase logs).
- Runbook tersedia.
- Tag `v1.0.0` di Git + GitHub Release notes.
