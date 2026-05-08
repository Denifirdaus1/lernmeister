# Plan 12 — Testing Strategy (Cross-cutting)

**Sprint**: paralel sejak Sprint 1  •  **Priority**: P0  •  **Depends on**: jalan bersama plan #02 dan setelahnya.

---

## 1. Tujuan

Mendefinisikan jenis test, ekspektasi coverage, dan checklist E2E yang dipakai di seluruh siklus. Plan-plan fitur (01–11) merujuk ke plan ini untuk detail implementasi test.

---

## 2. Layer Test

| Layer | Tools | Lokasi | Tujuan |
|---|---|---|---|
| Unit | Vitest | `src/**/*.test.ts` | Pure functions: SM-2, scoring, Zod schemas, prompt builders. |
| Integration (API) | Vitest + Supabase test client | `tests/integration/**` | API routes + DB interactions, validasi RLS dasar. |
| RLS / SQL | pgTAP atau Vitest with `pg` | `tests/sql/**` | Cross-user isolation, trigger correctness, cron functions. |
| E2E | Playwright | `tests/e2e/**` | Flow user lengkap di browser. |
| Visual | Playwright screenshots (opsional) | `tests/visual/**` | Regress halaman utama. |

---

## 3. Coverage Target

- Pure utility code (`src/lib/sm2.ts`, schema, scoring): **100% lines**.
- API routes: minimal happy + 1 error path.
- E2E: 5 critical flows (lihat §6).
- Tidak ada minimum coverage % global yang dipaksakan; fokus pada kualitas flow.

---

## 4. Setup

### 4.1 Vitest

`vitest.config.ts`:
```ts
export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
    coverage: { provider: 'v8', reporter: ['text','html'] },
  },
});
```

Untuk komponen React: pakai `@testing-library/react` + jsdom env (file terpisah `vitest.client.config.ts`).

### 4.2 Playwright

```bash
npm i -D @playwright/test
npx playwright install
```

`playwright.config.ts`:
- baseURL: `process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'`.
- projects: `chromium` (default), `webkit`, `firefox`.
- Auth state via `storageState` — global setup login Google test account (atau magic link bypass).

### 4.3 Test Database

Untuk integration & RLS test:
- Pakai branch Supabase project `lernmeister-test` ATAU `supabase start` lokal (Docker).
- Reset DB sebelum tiap test suite: `supabase db reset`.
- Helper `createTestUser()` di `tests/helpers/auth.ts`.

---

## 5. RLS Isolation Test (CRITICAL)

`tests/sql/rls.spec.ts` (Vitest dengan `pg`):

```ts
describe('RLS Isolation', () => {
  let userA: TestUser, userB: TestUser;

  beforeAll(async () => {
    userA = await createTestUser('a@test.com');
    userB = await createTestUser('b@test.com');
  });

  it('user B cannot SELECT user A folders', async () => {
    const folderA = await asUser(userA).from('folders').insert({ name: 'A' }).select().single();
    const result = await asUser(userB).from('folders').select().eq('id', folderA.id);
    expect(result.data).toEqual([]);
  });

  // Repeat for: knowledge_items, upload_jobs, review_sessions, session_questions, flashcards, flashcard_reviews
  // Test storage: user B cannot upload to userA/path
  // Test storage: user B cannot list userA/path
});
```

**Wajib**: test ini lulus sebelum **setiap** deploy production.

---

## 6. E2E Critical Flows (Playwright)

| # | Flow | Asserts |
|---|---|---|
| E1 | Sign up + onboarding | Setelah Google OAuth (mocked), modal pilih L1, lalu landing dashboard. |
| E2 | Upload + extraction | Upload dummy image → polling → folder count bertambah; file hilang dari bucket. |
| E3 | Full review session | Start session → 3 questions answered → end → summary screen with score. |
| E4 | Flashcard SM-2 | Open flashcards → flip → rate Good → next card → due date next time = today + interval. |
| E5 | Settings persist | Toggle question type → reload → state tetap. |

Semua flow pakai `storageState` user A. Test data di-seed lewat `beforeEach` via SQL helper.

---

## 7. Unit Test Penting

| Module | Test Cases |
|---|---|
| `src/lib/sm2.ts` | Quality 0/3/4/5 dari berbagai initial states; EF floor 1.30; interval matrix. |
| `src/lib/openai/schema.ts` | Valid + invalid extraction JSON. |
| `src/lib/openai/generate-questions.ts` | Prompt builder includes `excluded_item_ids`, respects toggles. |
| `src/lib/scoring.ts` | +10 base, +0..5 bonus, 0 wrong. |
| `src/lib/zod.ts` | UUID, ISO 639-1 validators. |

---

## 8. CI Pipeline

`.github/workflows/ci.yml`:

```yaml
jobs:
  lint-typecheck:
    runs-on: ubuntu-latest
    steps: [checkout, setup-node@20, npm ci, npm run lint, npm run typecheck]

  unit:
    runs-on: ubuntu-latest
    steps: [..., npm run test -- --coverage]

  integration:
    runs-on: ubuntu-latest
    services:
      supabase:
        image: supabase/postgres:15
        # or use supabase/cli action to spin up local stack
    steps: [..., npm run test:integration]

  e2e:
    runs-on: ubuntu-latest
    needs: [unit, integration]
    steps: [..., npx playwright install --with-deps, npm run dev & wait-on http://localhost:3000, npx playwright test]
```

Block PR merge jika ada job yang gagal.

---

## 9. Manual QA Checklist (pre-release)

- [ ] OAuth login di Chrome, Safari, Firefox.
- [ ] Upload pada Mac/Windows; drag & drop bekerja.
- [ ] Bahasa target ≠ German (mis. Italian) → ekstraksi tetap jalan, `target_language='it'`.
- [ ] Bandwidth lambat: tidak crash; loading skeleton tampil.
- [ ] Refresh halaman saat session aktif → bisa resume (atau tampil "abandoned" lalu mulai baru).
- [ ] Sign out membersihkan semua data lokal.

---

## 10. Definition of Done

- Semua test layer punya minimal 1 example yang ditulis & lulus.
- RLS isolation test full coverage untuk **semua** tabel + storage.
- E2E 5 flow lulus di CI.
- Lighthouse + manual QA selesai.
- Test runs masuk pipeline CI dengan waktu total < 15 menit.
