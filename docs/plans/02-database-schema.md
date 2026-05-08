# Plan 02 — Database Schema, RLS, Storage

**Sprint**: 1  •  **Priority**: P0  •  **Depends on**: `01-project-setup.md`
**Outputs**: 11 migrasi SQL idempoten, 8 tabel + RLS aktif, 1 bucket storage, trigger user, cron cleanup.

> Source of truth detail: `docs/LernMeister_DatabaseSchema_v1.0.docx`. Plan ini meng-encode-kan dokumen tersebut menjadi migrasi nyata.

---

## 1. Tujuan

Menerapkan **8 tabel inti**, semua RLS policies, indexes, trigger auto-create user, fungsi `update_streak`, bucket `temp-uploads`, dan cron job pembersihan. Dijalankan menggunakan Supabase CLI (`supabase migration`).

---

## 2. Acceptance Criteria

- [ ] `supabase db reset` di staging berhasil tanpa error.
- [ ] `select count(*) from pg_tables where schemaname='public'` ≥ 8 dan mencakup semua tabel di §2.x schema doc.
- [ ] `select * from pg_policies where schemaname='public'` menunjukkan policy untuk **setiap** tabel (RLS aktif).
- [ ] Test `pgTAP` (atau SQL assertion) membuktikan: user A **tidak bisa** SELECT folder milik user B.
- [ ] Bucket `temp-uploads` ada, private, dengan MIME allowlist.
- [ ] Trigger `on_auth_user_created` membuat row di `public.users` saat ada insert ke `auth.users`.
- [ ] `pg_cron` job aktif dan menghapus file > 15 menit di `temp-uploads`.

---

## 3. Daftar Migrasi (urut)

| File | Isi |
|---|---|
| `001_create_users.sql` | Table `users`, trigger `on_auth_user_created`, fn `handle_new_user()`, fn `update_streak(uuid)`, trigger `updated_at`. |
| `002_create_folders.sql` | Table `folders` + unique `(user_id, name)` + indexes + `updated_at` trigger + default `question_types` JSONB. |
| `003_create_knowledge_items.sql` | Table `knowledge_items` + indexes (folder_id, user_id, folder_id+item_type, GIN content). |
| `004_create_upload_jobs.sql` | Table `upload_jobs` + indexes (folder_id, status, user_id). |
| `005_create_review_sessions.sql` | Table `review_sessions` + indexes (user_id, user_id+started_at, status). |
| `006_create_session_questions.sql` | Table `session_questions` + indexes incl. partial index pada wrong answers. |
| `007_create_flashcards.sql` | Table `flashcards` + unique `(knowledge_item_id, user_id)` + index `(user_id, due_date)`. |
| `008_create_flashcard_reviews.sql` | Table `flashcard_reviews` (append-only) + indexes. |
| `009_enable_rls.sql` | `ALTER TABLE … ENABLE RLS` + create policies (semua `auth.uid() = user_id`, `users` pakai `id`). |
| `010_storage_bucket.sql` | Buat bucket `temp-uploads` (private), MIME allowlist, max 10MB, storage policies (user hanya akses prefix `{user_id}/`). |
| `011_cron_cleanup.sql` | Enable `pg_cron`; schedule fn `cleanup_stale_uploads()` setiap 5 menit. |

---

## 4. Detail Tiap Migrasi

### 4.1 `001_create_users.sql`

- Kolom persis dari schema doc §2.1 (id, email, display_name, avatar_url, native_language default `'id'`, session_duration_min default 30 CHECK 10–60, streak_current default 0, streak_last_date, created_at, updated_at).
- Constraint: `email UNIQUE`.
- Function `handle_new_user()` — copy snippet dari schema doc §6.1.
- Trigger `on_auth_user_created AFTER INSERT ON auth.users`.
- Function `update_streak(p_user_id uuid)` — copy snippet schema doc §6.1.
- Trigger generic `set_updated_at()` (akan dipakai juga di tabel lain).

### 4.2 `002_create_folders.sql`

- Schema doc §2.2 persis.
- Default `question_types`:
  ```json
  {"multiple_choice":true,"fill_in_blank":true,"translation_l1_to_tl":true,"translation_tl_to_l1":true,"sentence_construction":false}
  ```
- `difficulty` CHECK in `('relaxed','challenging')`.
- Unique `(user_id, name)`.

### 4.3 `003_create_knowledge_items.sql`

- Schema doc §2.3.
- `item_type` CHECK in `('vocabulary','grammar_pattern','exercise_type','topic_context')`.
- `target_language` CHECK regex `^[a-z]{2}$`.
- GIN index: `CREATE INDEX knowledge_items_content_gin ON knowledge_items USING gin (content);`.
- `times_seen`, `times_correct` default 0.

### 4.4 `004_create_upload_jobs.sql`

- Schema doc §2.4.
- `status` CHECK in `('pending','processing','done','failed')`.
- Function `cleanup_stale_uploads()` (dipakai migrasi 011):
  - Hapus row `upload_jobs` dengan `status IN ('pending','processing')` AND `created_at < now() - interval '15 min'`.
  - Hapus storage objects di bucket `temp-uploads` yang `created_at < now() - interval '15 min'`.

### 4.5 `005_create_review_sessions.sql`

- Schema doc §2.5.
- `status` CHECK in `('in_progress','completed','abandoned')`.
- `folder_ids uuid[] NOT NULL CHECK (cardinality(folder_ids) >= 1)`.

### 4.6 `006_create_session_questions.sql`

- Schema doc §2.6.
- `question_type` CHECK in 5 nilai.
- Partial index: `CREATE INDEX session_questions_wrong_idx ON session_questions(user_id) WHERE is_correct = false;`.

### 4.7 `007_create_flashcards.sql`

- Schema doc §2.7.
- `ef numeric(4,2) NOT NULL DEFAULT 2.50 CHECK (ef >= 1.30)`.
- `interval_days INTEGER NOT NULL DEFAULT 1`.
- `repetitions INTEGER NOT NULL DEFAULT 0`.
- `due_date DATE NOT NULL DEFAULT CURRENT_DATE`.
- Unique `(knowledge_item_id, user_id)`.

### 4.8 `008_create_flashcard_reviews.sql`

- Schema doc §2.8 — append-only, no UPDATE allowed via policy.
- `rating CHECK (rating IN (0,3,4,5))`.

### 4.9 `009_enable_rls.sql`

Untuk **setiap** tabel `t IN (users, folders, knowledge_items, upload_jobs, review_sessions, session_questions, flashcards, flashcard_reviews)`:
```sql
ALTER TABLE t ENABLE ROW LEVEL SECURITY;
```
Lalu policies (sesuai schema doc §4):
- `users`: SELECT/UPDATE WHERE `auth.uid() = id`.
- Selainnya: ALL WHERE `auth.uid() = user_id`.

### 4.10 `010_storage_bucket.sql`

```sql
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('temp-uploads','temp-uploads', false, 10485760,
        ARRAY['image/jpeg','image/png','image/webp','application/pdf']);
```

Storage policies:
- INSERT/SELECT/DELETE: hanya jika `(storage.foldername(name))[1] = auth.uid()::text`.
- Tidak ada UPDATE.

### 4.11 `011_cron_cleanup.sql`

```sql
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('cleanup-stale-uploads', '*/5 * * * *', $$SELECT public.cleanup_stale_uploads()$$);
```

---

## 5. Generated TypeScript Types

Setelah migrasi sukses:
```bash
npx supabase gen types typescript --linked > src/lib/supabase/types.ts
```
Tambahkan ke `package.json` script `db:types`. Re-generate setiap kali ada migrasi baru.

---

## 6. Testing

### 6.1 Migration smoke test
- `supabase db reset` di staging → no error.
- Snapshot schema dengan `supabase db dump --schema public` → commit ke `supabase/snapshot.sql` untuk review.

### 6.2 RLS isolation test (kritis)

Buat `tests/sql/rls.test.sql` (pgTAP) atau Vitest integration:

1. Buat 2 user fake via Supabase admin API (`u1`, `u2`).
2. Set `auth.uid()` = u1, insert folder `f1`.
3. Set `auth.uid()` = u2, `select * from folders where id = f1.id` → harus **0 baris**.
4. Test sama untuk `knowledge_items`, `flashcards`, `session_questions`, `review_sessions`.
5. Test storage: u2 tidak bisa upload ke prefix `u1/...`.

### 6.3 Trigger test
- Insert ke `auth.users` (via Supabase admin) → `public.users` harus terisi otomatis.

### 6.4 Cron test
- Manual call `select cleanup_stale_uploads()` → row > 15 min hilang.

---

## 7. Files Created

```
supabase/migrations/
├── 001_create_users.sql
├── 002_create_folders.sql
├── 003_create_knowledge_items.sql
├── 004_create_upload_jobs.sql
├── 005_create_review_sessions.sql
├── 006_create_session_questions.sql
├── 007_create_flashcards.sql
├── 008_create_flashcard_reviews.sql
├── 009_enable_rls.sql
├── 010_storage_bucket.sql
└── 011_cron_cleanup.sql
src/lib/supabase/types.ts          # generated
tests/sql/rls.test.sql              # pgTAP isolation tests
```

---

## 8. Definition of Done

- Semua migrasi lulus `supabase db reset` clean.
- Generated types ter-commit.
- Test RLS isolasi cross-user **lulus** (lihat plan #12).
- Schema snapshot di-review minimal 1 reviewer.
- Dokumentasi env Supabase ditambah ke README.
