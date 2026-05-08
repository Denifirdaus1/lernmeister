# Plan 07 — Review Session Engine

**Sprint**: 4  •  **Priority**: P0  •  **Depends on**: `06-knowledge-base-ui.md`
**Outputs**: question generation (5 tipe), 30-min countdown, scoring, feedback, no-repeat guarantee, session summary.

---

## 1. Tujuan

Memberikan pengalaman review interaktif: user start session di folder, sistem generate batch 20 soal via GPT-5 menggunakan `knowledge_items` folder, user menjawab dengan feedback langsung, sesi berakhir saat timer habis atau manual end. Hasil disimpan di `review_sessions` + `session_questions`.

---

## 2. Acceptance Criteria

- [ ] Klik **Start Review** dari folder/ dashboard → halaman `/session/[sessionId]` dengan timer mundur (default 30:00).
- [ ] Soal pertama tampil < 5 detik (UX); soal selanjutnya tidak boleh delay > 1 detik (pre-fetch batch).
- [ ] 5 tipe soal terpicu sesuai `folder.question_types` toggle.
- [ ] Setiap soal punya feedback (correct/incorrect) + 1 kalimat penjelasan AI.
- [ ] Scoring: +10 per benar; bonus +0..5 jika dijawab < 10 detik.
- [ ] **No-repeat dalam 1 session**: knowledge_item yang sudah dipakai tidak diuji ulang.
- [ ] Saat timer = 0 atau klik **End Session** → summary screen dengan accuracy, missed items, score.
- [ ] Bookmark icon menambah card ke flashcards (jika belum ada — plan #08).
- [ ] Kalau `< 5` knowledge_items tersisa di folder → session ended gracefully dengan notice.

---

## 3. Architecture

```
[Browser]
  │ POST /api/sessions {folderIds, durationMin}
  ▼
[Next.js API]
  │ - insert review_sessions(status='in_progress')
  │ - call GPT-5 to generate first batch (20 questions)
  │ - return sessionId + first batch
  ▼
[Browser holds question queue in Zustand store]
  │ user answers → POST /api/sessions/[id]/answer { questionId, answer, timeMs }
  ▼
[API]
  │ - validates, inserts session_questions, updates score
  │ - returns is_correct + ai_explanation
  ▼
[Browser]
  │ - if queue length <= 5 → POST /api/sessions/[id]/next-batch
  │ - excludes used knowledge_item_ids
  ▼
[End / timeout]
  │ POST /api/sessions/[id]/end
  ▼
[API]
  │ - status='completed'/'abandoned', ended_at, duration_seconds
  │ - call update_streak(user_id)
```

**State location**:
- Server: `review_sessions` + `session_questions` (source of truth).
- Client: Zustand store untuk queue, current question, timer (UX-only).

---

## 4. Implementation Steps

### 4.1 Question generation prompt

`src/lib/openai/generate-questions.ts`:

Input ke GPT-5:
- `folderContext`: ringkasan vocab + grammar + topic (top N items).
- `excludedItemIds`: list ID yang sudah dipakai.
- `nativeLanguage` user (untuk translation L1↔TL).
- `enabledTypes`: `folder.question_types`.
- `difficulty`: `folder.difficulty`.
- `count`: 20.

System prompt (intinya):
> You generate language-learning quiz questions in JSON format. Use ONLY the provided knowledge items as content. For each question, return: type, prompt, options (if MC/fill), correct_answer, knowledge_item_id, ai_explanation (1 sentence). Never repeat knowledge_item_ids. Respect enabled types.

Response schema (Zod):

```ts
const generatedQuestionSchema = z.object({
  type: z.enum(['multiple_choice','fill_in_blank','translation_l1_to_tl','translation_tl_to_l1','sentence_construction']),
  prompt: z.string(),
  options: z.array(z.string()).optional(),    // required for MC, fill, sentence_construction
  correct_answer: z.string(),
  knowledge_item_id: z.string().uuid(),
  ai_explanation: z.string(),
});
const batchSchema = z.object({ questions: z.array(generatedQuestionSchema).min(1).max(20) });
```

### 4.2 Routes API

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/sessions` | `{ folderIds, durationMin? }` | `{ sessionId, questions: [...20] }` |
| POST | `/api/sessions/[id]/answer` | `{ questionIdx, userAnswer, timeMs }` | `{ isCorrect, correctAnswer, aiExplanation, scoreDelta, totalScore }` |
| POST | `/api/sessions/[id]/next-batch` | `{ usedItemIds }` | `{ questions: [...20] }` |
| POST | `/api/sessions/[id]/bookmark` | `{ knowledgeItemId }` | `{ flashcardId }` |
| POST | `/api/sessions/[id]/end` | `{}` | `{ summary }` |
| GET  | `/api/sessions/[id]/summary` | — | `{ score, accuracy, missed: [...], duration }` |

### 4.3 Session UI

```
src/app/(app)/session/[sessionId]/
├── page.tsx                    # client wrapper
└── _components/
    ├── timer-pill.tsx          # countdown + pulse dot
    ├── progress-pill.tsx       # 7/20 questions
    ├── score-pill.tsx
    ├── question-card.tsx       # renders by type
    ├── feedback-card.tsx
    └── action-bar.tsx          # Bookmark / Next / End

src/app/(app)/session/[sessionId]/summary/page.tsx
```

`question-card.tsx` punya 5 mode renderer:
- **MC**: 4 options grid (sesuai prototype `.options-grid`).
- **Fill in blank**: prompt dengan `_______`, options (4) ATAU input text bebas (untuk MVP pakai options agar mudah scoring).
- **Translation L1→TL**: prompt `"to work"` → user pilih/ketik di TL.
- **Translation TL→L1**: kebalikan.
- **Sentence construction**: chips kata yang bisa di-drag/click untuk menyusun kalimat.

### 4.4 Timer

`useTimer.ts` Zustand slice:
- Init dari `durationMin * 60` saat session start.
- Tick setiap 1 detik di client.
- `onZero` → call `/api/sessions/[id]/end` (status='completed') → redirect ke summary.

### 4.5 Scoring

Server side di `/answer`:
```ts
const correct = userAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
let scoreDelta = 0;
if (correct) {
  scoreDelta = 10;
  if (timeMs <= 10_000) scoreDelta += Math.round(5 * (1 - timeMs/10_000));
}
// Update review_sessions.score, questions_total++, questions_correct += (correct?1:0)
// Update knowledge_items.times_seen++, times_correct += (correct?1:0)
```

### 4.6 No-repeat enforcement

- API `/sessions/[id]` menyimpan list `usedItemIds` di session-scoped cache (Redis tidak ada di MVP — pakai DB query: `select knowledge_item_id from session_questions where session_id=?`).
- Saat call `/next-batch`, kirim list ke prompt sebagai `excluded_item_ids`.
- Defensive: filter di server setelah response GPT-5; jika ada duplicate → buang.

### 4.7 Graceful end

- Sebelum generate batch baru: hitung `availableItems = folder_items - usedItemIds`.
- Jika `availableItems.length < 5` → return `{ done: true, reason: 'exhausted' }` → UI tampil summary lebih awal.

### 4.8 Bookmark to flashcards

Plan #08 akan mengimplementasi tabel `flashcards` lebih dalam. Endpoint `/bookmark` cukup:
```ts
INSERT INTO flashcards (user_id, knowledge_item_id, is_manually_added)
VALUES (auth.uid(), $1, true)
ON CONFLICT (knowledge_item_id, user_id) DO NOTHING;
```

### 4.9 End → update streak

```ts
await supabase.rpc('update_streak', { p_user_id: userId });
```

---

## 5. Files Created

```
src/app/(app)/session/[sessionId]/
├── page.tsx
├── summary/page.tsx
└── _components/...
src/app/api/sessions/route.ts
src/app/api/sessions/[id]/answer/route.ts
src/app/api/sessions/[id]/next-batch/route.ts
src/app/api/sessions/[id]/bookmark/route.ts
src/app/api/sessions/[id]/end/route.ts
src/app/api/sessions/[id]/summary/route.ts
src/stores/session-store.ts                  # Zustand: queue, current idx, score, timer
src/lib/openai/generate-questions.ts
```

---

## 6. Testing Checklist

- [ ] Unit: scoring formula (correct + bonus + 0 wrong).
- [ ] Unit: no-repeat filter (mock GPT-5 returning duplicate → server drops).
- [ ] Integration: POST `/api/sessions` → `review_sessions` row created with status='in_progress'.
- [ ] Integration: answer wrong → `is_correct=false`, score tidak naik, `times_correct` tidak naik.
- [ ] Playwright: full session 5 questions → end → summary halaman tampil.
- [ ] Playwright: timer = 0 → otomatis ke summary.
- [ ] Cross-user RLS: user B tidak bisa GET session user A.
- [ ] Edge case: folder kosong → `/api/sessions` return 422 with message.

---

## 7. Definition of Done

- Semua acceptance criteria ✅
- Streak ter-update setelah session selesai (verifikasi dashboard di plan #09).
- Most missed items query (dari schema doc §6.1) bisa membaca data nyata.
- README update: cara test session lokal dengan dummy folder seeded.
