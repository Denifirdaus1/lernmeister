# LernMeister — Master Implementation Plan

> **Source of truth**: `docs/LernMeister_PRD_v1.0.docx`, `docs/LernMeister_DatabaseSchema_v1.0.docx`, `docs/lernmeister-prototype.html`.
> Setiap fitur memiliki file plan tersendiri di folder `docs/plans/`. Eksekusi **berurutan** sesuai nomor file.

---

## 1. Tujuan Dokumen

Dokumen ini adalah **peta eksekusi end-to-end** dari setup proyek sampai testing & deploy. Setiap node di sini memetakan ke satu file plan teknis yang berisi tugas konkret, kontrak API, kriteria penerimaan, dan checklist test.

---

## 2. Tech Stack (locked)

| Layer | Pilihan |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript (strict) |
| Styling | Tailwind CSS + shadcn/ui |
| State | Zustand (client) + TanStack Query (server) |
| Auth | Google OAuth via Supabase Auth |
| Database | Supabase Postgres 15 (RLS on all tables) |
| Storage | Supabase Storage — bucket `temp-uploads`, TTL 15 min |
| Background | Supabase Edge Functions (Deno) |
| AI | OpenAI GPT-5 (multimodal) — single model utk extraction & generation |
| Forms/Validation | React Hook Form + Zod |
| Testing | Vitest (unit) + Playwright (e2e) + pgTAP/SQL tests (RLS) |
| Deploy | Vercel (Next.js) + Supabase (DB/Edge) |

---

## 3. Peta Fitur → File Plan

| # | Plan File | Sprint | Fitur | Priority |
|---|---|---|---|---|
| 01 | `01-project-setup.md` | 1 | Bootstrap Next.js, Supabase project, ENV, lint/format, CI | P0 |
| 02 | `02-database-schema.md` | 1 | 11 migrasi SQL + RLS + trigger + storage bucket | P0 |
| 03 | `03-auth-google-oauth.md` | 1 | Google OAuth, session middleware, onboarding, user trigger | P0 |
| 04 | `04-folders-crud.md` | 1 | CRUD folder + UI list/detail header + topbar | P0 |
| 05 | `05-upload-extraction.md` | 2 | Upload → temp bucket → Edge Function → GPT-5 → knowledge_items → delete | P0 |
| 06 | `06-knowledge-base-ui.md` | 3 | Folder detail tabs (Vocab/Grammar/Exercises), edit/delete item, polling | P0 |
| 07 | `07-review-session.md` | 4 | Generation 5 tipe soal, timer 30m, scoring, feedback, no-repeat | P0 |
| 08 | `08-flashcards-sm2.md` | 5 | Auto-card dari vocab, SM-2, flip UI, rating, due-today | P1 |
| 09 | `09-dashboard-progress.md` | 6 | Streak, stats, recent folders, most-missed, charts | P1 |
| 10 | `10-settings.md` | 6 | Global prefs + per-folder question_types & difficulty | P1 |
| 11 | `11-polish-deploy.md` | 7 | Mobile responsive, error states, perf, deploy Vercel | P0 |
| 12 | `12-testing-strategy.md` | semua | Unit, integration, RLS isolation, e2e Playwright | P0 |

---

## 4. Dependency Graph (Wajib Dibaca Sebelum Mulai)

```
[01 Setup] ──► [02 Schema] ──► [03 Auth] ──► [04 Folders]
                                                  │
                                                  ▼
                                         [05 Upload+Extraction]
                                                  │
                                                  ▼
                                         [06 Knowledge Base UI]
                                                  │
                                                  ▼
                                          [07 Review Session]
                                            │            │
                                            ▼            ▼
                                  [08 Flashcards SM-2]  [09 Dashboard]
                                            │            │
                                            └─────┬──────┘
                                                  ▼
                                            [10 Settings]
                                                  │
                                                  ▼
                                          [11 Polish & Deploy]
                                                  │
                                                  ▼
                                       [12 Testing] (paralel sejak 02)
```

**Aturan:**
- Plan #N **boleh dimulai** hanya kalau semua dependency sebelumnya **status DONE** (lihat Definition of Done di tiap plan).
- Plan #12 (Testing) berjalan **paralel sejak #02**: setiap plan menambah test sesuai checklistnya.

---

## 5. Definition of Done (DoD) Global

Sebuah plan baru dianggap **DONE** jika **semua** poin berikut terpenuhi:

- [ ] Semua task di section "Implementation Steps" plan tersebut selesai.
- [ ] Semua acceptance criteria plan tersebut terpenuhi (verifikasi manual + test).
- [ ] Unit/integration test untuk modul tersebut **lulus** di CI.
- [ ] Untuk setiap tabel/policy baru: minimal 1 test isolasi cross-user RLS lulus.
- [ ] Tidak ada `TODO`/`FIXME` tertinggal di kode produksi.
- [ ] Dokumentasi singkat di `README.md` ter-update (env vars baru, command baru).
- [ ] Code review (atau self-review checklist) lulus.

---

## 6. Environment Matrix

| Env | Hosting | Database | OpenAI Key | Domain |
|---|---|---|---|---|
| `local` | `next dev` | Supabase local CLI atau project staging | dev key (low quota) | `localhost:3000` |
| `preview` | Vercel preview | Supabase project `lernmeister-staging` | staging key | `*.vercel.app` |
| `production` | Vercel prod | Supabase project `lernmeister-prod` | prod key | TBD |

ENV vars dipusatkan di plan `01-project-setup.md` section "Environment Variables".

---

## 7. Konvensi Branch & Commit

- Branch per plan: `feat/<nomor>-<slug>` (mis. `feat/05-upload-extraction`).
- Commit: Conventional Commits (`feat:`, `fix:`, `chore:`, `test:`, `docs:`).
- 1 PR per plan; PR description **wajib link ke file plan** dan checklist DoD.

---

## 8. Risk Register (ringkas dari PRD §10)

| Risk | Mitigasi (lihat plan) |
|---|---|
| AI misclassification | Manual edit di folder UI — `06-knowledge-base-ui.md` |
| Biaya GPT-5 membengkak | `usage_events` table di post-MVP; rate-limit per-user di `05` |
| File cleanup gagal | Dual-deletion (immediate + cron) — `05-upload-extraction.md` |
| RLS misconfig | Test isolasi wajib — `12-testing-strategy.md` |
| LLM hasilkan soal duplikat | Track used IDs per session — `07-review-session.md` |

---

## 9. Out of MVP Scope (jangan dikerjakan)

- Stripe / billing
- Native mobile app (web harus responsive)
- Social features
- Audio question
- Anki export
- Admin dashboard
- Offline / PWA

Architecture **boleh** mempertimbangkan ekstensi ini (mis. `usage_events` post-MVP) tapi **tidak boleh memblok** delivery MVP.

---

## 10. Cara Menggunakan Plan Ini

1. Mulai dari `01-project-setup.md`.
2. Selesaikan **semua DoD** plan tersebut sebelum lanjut.
3. Update todo list di IDE per plan.
4. Setiap kali masuk plan baru, baca **Dependencies** di bagian atas plan.
5. Saat semua plan #01–#11 done dan `12-testing-strategy.md` checklist hijau → **siap rilis MVP**.
