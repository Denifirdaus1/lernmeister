# Plan 05 — Upload & AI Extraction Pipeline

**Sprint**: 2  •  **Priority**: P0  •  **Depends on**: `04-folders-crud.md`
**Outputs**: upload UI, signed upload, Edge Function `extract-page`, GPT-5 prompt, idempotent retry, file auto-delete, status polling.

> Ini adalah **fitur inti** — semua kapabilitas review bergantung pada `knowledge_items` yang dihasilkan di sini.

---

## 1. Tujuan

User memilih folder → upload 1+ file (JPEG/PNG/WEBP/PDF) → file masuk bucket private → Edge Function men-trigger GPT-5 multimodal → output JSON tervalidasi → di-insert ke `knowledge_items` → file di-delete. UI poll status setiap 3 detik dan menampilkan progress per-file.

---

## 2. Acceptance Criteria

- [ ] User upload 4 file → UI menampilkan list dengan status `Queued → Processing → Done` dan progress fill.
- [ ] Setelah semua done: banner "+N items added" tampil, file fisik **sudah hilang** dari bucket (verifikasi via Supabase dashboard).
- [ ] PDF multi-page diproses **per page** (1 row `upload_jobs` per page).
- [ ] Job gagal di-retry 1x; jika gagal lagi → `status='failed'`, file dihapus, user notif.
- [ ] Cron `cleanup_stale_uploads` benar-benar menghapus file > 15 menit (test manual: upload tanpa proses → tunggu → file hilang).
- [ ] `knowledge_items` ter-insert dengan `target_language` ter-deteksi otomatis dari konten.
- [ ] Error handling: file > 10MB / MIME tidak valid → ditolak di client + server.

---

## 3. Architecture Diagram

```
[Browser]
   │ 1. POST /api/upload/init  { folderId, files: [{name,size,mime}] }
   ▼
[Next.js API Route]
   │ - validates user + folder ownership
   │ - creates upload_jobs rows (status='pending')
   │ - returns signed upload URLs (Supabase Storage)
   ▼
[Browser uploads to Supabase Storage] ── path: {user_id}/{job_id}/{filename}
   │ 2. POST /api/upload/start  { jobIds: [...] }
   ▼
[Next.js API Route]
   │ - For each jobId: invoke Edge Function 'extract-page' (fire-and-forget)
   ▼
[Edge Function: extract-page]
   │ - Sets status='processing'
   │ - Downloads file from Storage (service role)
   │ - If PDF: split pages → call self per page (or loop)
   │ - Calls OpenAI GPT-5 (multimodal) with structured prompt
   │ - Validates JSON via Zod
   │ - INSERTs knowledge_items (service role, but enforces user_id check)
   │ - Updates upload_jobs.status='done', items_extracted=N
   │ - DELETE file from Storage
   ▼
[Browser polls /api/upload/status?folderId=…] every 3s
   │ - Updates UI per-file
```

---

## 4. Implementation Steps

### 4.1 Upload UI

`src/app/(app)/upload/page.tsx` (atau modal dari folder detail):
- Folder selector (pre-fill dari `?folderId=…`).
- Privacy banner (sesuai prototype `.privacy-banner`).
- Drop zone (drag-and-drop + click, pakai `react-dropzone`).
- File list dengan progress per file.
- Validasi client: `file.size <= 10*1024*1024`, MIME ∈ allowlist.

### 4.2 API Routes

`src/app/api/upload/init/route.ts`:
```ts
POST { folderId: uuid, files: [{ name, size, mime }] }
→ Validate folder ownership.
→ For each file: insert into upload_jobs(status='pending', file_name, file_size_bytes, storage_path={user_id}/{job_id}/{name}, folder_id, user_id).
→ Generate signed upload URL via supabase.storage.createSignedUploadUrl(path).
→ Return [{ jobId, signedUrl, path }].
```

`src/app/api/upload/start/route.ts`:
```ts
POST { jobIds: uuid[] }
→ For each jobId: validate ownership, then invoke Edge Function (background).
→ Returns 202 Accepted.
```

`src/app/api/upload/status/route.ts`:
```ts
GET ?folderId=uuid
→ SELECT * FROM upload_jobs WHERE folder_id=? AND created_at > now() - interval '1 hour' ORDER BY created_at DESC.
→ Return { jobs: [...] }.
```

### 4.3 Edge Function `extract-page`

Lokasi: `supabase/functions/extract-page/index.ts`.

**Input**: `{ jobId: string }` (lewat HTTP invoke).

**Steps**:
1. `supabase.from('upload_jobs').update({ status:'processing', started_at: now() }).eq('id', jobId)`.
2. Fetch job; download file dari `temp-uploads/{path}`.
3. Jika PDF: pakai `pdf-lib` Deno port atau split pakai `pdfjs-dist`. Untuk setiap page → render ke PNG → step 4.
4. Build prompt (lihat §4.4); panggil OpenAI:
   ```ts
   const resp = await openai.responses.create({
     model: env.OPENAI_MODEL,
     input: [
       { role: 'system', content: SYSTEM_PROMPT },
       { role: 'user', content: [
           { type: 'input_text', text: USER_PROMPT },
           { type: 'input_image', image_url: dataUrl }
       ]}
     ],
     response_format: { type: 'json_schema', json_schema: KNOWLEDGE_SCHEMA }
   });
   ```
5. Parse JSON; validate via Zod (`extractionResultSchema`).
6. Bulk-insert `knowledge_items` dengan `folder_id`, `user_id`, `target_language` dari output.
7. `upload_jobs.update({ status:'done', completed_at: now(), items_extracted: N, storage_path: null })`.
8. Delete file: `supabase.storage.from('temp-uploads').remove([path])`.
9. **On error**: jika belum retry, increment counter dan re-throw → Edge platform akan retry (atau enqueue ulang). Setelah 2 attempt: set `status='failed'`, `error_message`, **tetap delete** file.

### 4.4 GPT-5 Extraction Prompt

`supabase/functions/extract-page/prompt.ts`:

```
SYSTEM:
You are a structured-data extractor for language-learning materials. You will be given an image of a page from a textbook or worksheet (any language). Identify and classify EVERY learnable element on the page into one of:
- vocabulary
- grammar_pattern
- exercise_type
- topic_context

Return a single JSON object matching the provided schema. Detect the target language and return its ISO 639-1 code. Never invent content not visible. If unsure, omit the item.

USER:
Extract learnable items from this page. Use field semantics:
- vocabulary.term: as written on the page (with article if present).
- vocabulary.translation: empty string if not on page (will be filled by user).
- grammar_pattern.examples: copy real example sentences if available.
- exercise_type.format: choose one of [fill_in_blank, matching, dialogue, multiple_choice, ordering].
- topic_context: at most ONE per page (the dominant topic).
```

JSON schema (response_format) **identik dengan** `extractionResultSchema` di TypeScript Zod:

```ts
const extractionResultSchema = z.object({
  target_language: z.string().regex(/^[a-z]{2}$/),
  topic_context: z.object({ topic: z.string(), subtopics: z.array(z.string()).optional(), level_hint: z.string().nullable() }).optional(),
  vocabulary: z.array(z.object({
    term: z.string(),
    article: z.string().nullable().optional(),
    plural: z.string().nullable().optional(),
    translation: z.string().default(''),
    context: z.string().optional(),
    example_sentence: z.string().optional(),
    example_translation: z.string().optional(),
  })).default([]),
  grammar_patterns: z.array(z.object({
    pattern_name: z.string(),
    rule: z.string(),
    examples: z.array(z.object({ sentence: z.string(), translation: z.string().optional() })).default([]),
    related_patterns: z.array(z.string()).optional(),
  })).default([]),
  exercise_types: z.array(z.object({
    format: z.enum(['fill_in_blank','matching','dialogue','multiple_choice','ordering']),
    description: z.string(),
    page_hint: z.string().nullable().optional(),
  })).default([]),
});
```

### 4.5 Mapping ke `knowledge_items`

Setiap field array → satu row `knowledge_items`:
- `vocabulary[i]` → `{ item_type:'vocabulary', content: { ...vocab[i] } }`.
- `grammar_patterns[i]` → `{ item_type:'grammar_pattern', content: {...} }`.
- `exercise_types[i]` → `{ item_type:'exercise_type', content: {...} }`.
- `topic_context` → maksimal 1 row `{ item_type:'topic_context', content: {...} }`.
- Semua share `target_language` dari output.

Jika folder belum punya `detected_language`/`detected_topic`, **update folder** dengan nilai dari ekstraksi pertama.

### 4.6 Status Polling Hook

`src/hooks/use-upload-status.ts`:
```ts
export function useUploadStatus(folderId: string) {
  return useQuery({
    queryKey: ['upload-status', folderId],
    queryFn: () => fetch(`/api/upload/status?folderId=${folderId}`).then(r => r.json()),
    refetchInterval: (q) => q.state.data?.jobs?.some(j => j.status==='processing'||j.status==='pending') ? 3000 : false,
  });
}
```

### 4.7 Rate Limiting (defensive)

Per-user limit: max 20 active jobs (status pending/processing) — di-check di `/api/upload/init`. Return 429 jika lewat.

---

## 5. Files Created

```
src/app/(app)/upload/page.tsx
src/app/api/upload/init/route.ts
src/app/api/upload/start/route.ts
src/app/api/upload/status/route.ts
src/components/upload/
├── drop-zone.tsx
├── file-row.tsx
└── privacy-banner.tsx
src/hooks/use-upload-status.ts
src/lib/openai/extract-prompt.ts        # SYSTEM + USER strings
src/lib/openai/schema.ts                # extractionResultSchema
supabase/functions/extract-page/
├── index.ts
├── prompt.ts
└── deno.json
```

---

## 6. Environment Vars Tambahan

- `OPENAI_API_KEY` (Edge secret: `supabase secrets set OPENAI_API_KEY=...`).
- `OPENAI_MODEL=gpt-5`.
- `SUPABASE_SERVICE_ROLE_KEY` (Edge secret).

---

## 7. Testing Checklist

- [ ] Unit: `extractionResultSchema` parse contoh JSON valid & invalid.
- [ ] Unit: `mapExtractionToItems()` menghasilkan jumlah row yang tepat.
- [ ] Integration (lokal): jalankan Edge function dengan image dummy → `knowledge_items` ter-insert.
- [ ] Manual: upload 1 image → file hilang dari bucket setelah job done.
- [ ] Manual: simulasi error (invalid image) → status='failed', file ter-delete.
- [ ] Manual: upload PDF 3 halaman → 3 jobs created (atau 1 job dengan 3 sub-extractions, sesuai keputusan implementasi).
- [ ] Cron: tunda extraction → file > 15 min → otomatis hilang.
- [ ] Privacy banner tampil di upload page.

---

## 8. Risk-specific Mitigations

- **Token cost**: log `prompt_tokens`+`completion_tokens` dari OpenAI response ke `upload_jobs.error_message`-style sibling column? Untuk MVP cukup log ke server logs (Supabase Edge logs).
- **Hallucination**: tampilkan items hasil ekstraksi di plan #06 dengan opsi edit/delete.
- **Privacy compliance**: pastikan endpoint `init` **tidak** menyimpan file di Vercel — semua upload langsung browser → Supabase Storage via signed URL.

---

## 9. Definition of Done

- E2E happy path bekerja di staging.
- Failure path bersih (file selalu terhapus).
- Cron cleanup terverifikasi.
- Logs Edge function bisa dibaca via `supabase functions logs extract-page`.
- README update: cara `supabase functions deploy extract-page` & set secrets.
