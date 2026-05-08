# Plan 08 — Flashcards & SM-2 Spaced Repetition

**Sprint**: 5  •  **Priority**: P1  •  **Depends on**: `07-review-session.md`
**Outputs**: auto-create flashcards dari vocab, halaman flashcards dengan flip card + 4 rating button, algoritma SM-2 lengkap, due-today logic.

---

## 1. Tujuan

Setiap vocab knowledge_item otomatis menghasilkan satu flashcard. User bisa juga manual bookmark dari session. UI flip card sesuai prototype, rating Again/Hard/Good/Easy memetakan ke quality 0/3/4/5 dan meng-update `ef`, `interval_days`, `repetitions`, `due_date`.

---

## 2. Acceptance Criteria

- [ ] Saat `knowledge_items` baru ber-`item_type='vocabulary'` di-insert → flashcard otomatis ada di tabel (via DB trigger atau service code).
- [ ] Halaman `/flashcards` menampilkan jumlah due today di sidebar badge.
- [ ] Halaman menampilkan card pertama yang due (front: term + article); klik → flip → back (translation + example).
- [ ] Rating buttons aktif setelah flip; klik → `ef`/`interval`/`due_date` ter-update sesuai SM-2; card berikutnya muncul.
- [ ] Setelah semua due card di-review → "All caught up!" screen.
- [ ] Per-folder filter via dropdown.
- [ ] `flashcard_reviews` ter-append setiap rating (audit trail).

---

## 3. SM-2 Implementation

### 3.1 Pure function

`src/lib/sm2.ts`:

```ts
export type Quality = 0 | 3 | 4 | 5;
export interface CardState { ef: number; interval: number; repetitions: number; }

export function applySm2(state: CardState, quality: Quality): CardState {
  let { ef, interval, repetitions } = state;

  if (quality < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * ef);
    repetitions += 1;
  }

  ef = ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ef < 1.3) ef = 1.3;

  return { ef: roundTo2(ef), interval, repetitions };
}
```

Edge cases:
- Quality `3` → pakai `interval * 1.2` per dokumen (override the formula above untuk Hard).
  - Implementasi tepat: gunakan mapping per dokumen, bukan formula generic. Sediakan unit test untuk semua 4 input.

### 3.2 Auto-create cards

Pilihan implementasi (pilih satu, dokumentasikan):
- **A. DB trigger** (`AFTER INSERT ON knowledge_items WHERE item_type='vocabulary'`) → insert ke `flashcards` dengan defaults. **Direkomendasikan** karena idempoten dan tidak butuh kode app.
- **B. Service code** di Edge Function `extract-page` setelah bulk insert.

Untuk MVP: **opsi A** dengan handler:
```sql
CREATE OR REPLACE FUNCTION public.create_flashcard_for_vocab()
RETURNS trigger AS $$
BEGIN
  IF NEW.item_type = 'vocabulary' THEN
    INSERT INTO public.flashcards (user_id, knowledge_item_id)
    VALUES (NEW.user_id, NEW.id)
    ON CONFLICT (knowledge_item_id, user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_vocab_inserted
AFTER INSERT ON public.knowledge_items
FOR EACH ROW EXECUTE FUNCTION public.create_flashcard_for_vocab();
```

Tambahkan migrasi baru `012_flashcard_autogen.sql` (atau gabung di `007`).

---

## 4. UI

### 4.1 Routes

```
src/app/(app)/flashcards/
├── page.tsx                # entry: pick folder or "All due"
├── [scope]/page.tsx        # scope = 'all' | folderId
└── _components/
    ├── flashcard-scene.tsx # 3D flip card (sesuai prototype)
    ├── rating-bar.tsx      # 4 buttons, disabled until flip
    ├── progress-dots.tsx
    └── empty-state.tsx     # "All caught up!"
```

### 4.2 Data flow

- Server component fetch due cards: `select * from flashcards where user_id=auth.uid() and due_date <= current_date [and knowledge_items.folder_id=?] order by due_date asc limit 50`.
- Pass ke client component (Zustand store untuk index lokal).
- Setelah rating: optimistic update di store, kirim `POST /api/flashcards/[id]/review`.

### 4.3 API

```
POST /api/flashcards/:id/review { rating: 0|3|4|5 }
  → load card
  → newState = applySm2({ef, interval, repetitions}, rating)
  → if rating === 0: due_date = today
  → else: due_date = today + newState.interval days
  → UPDATE flashcards SET ef, interval_days, repetitions, due_date, last_reviewed_at=now()
  → INSERT flashcard_reviews (...) -- audit trail with ef_before/after
  → return { newDueDate, newInterval }
```

### 4.4 Sidebar badge

Sidebar (`components/layout/sidebar.tsx`) — tambah query:
```ts
SELECT count(*) FROM flashcards WHERE user_id=auth.uid() AND due_date <= current_date
```
- Cache via React Query, refetch saat menu render & onFocus.

---

## 5. Files Created/Modified

```
src/app/(app)/flashcards/
├── page.tsx
├── [scope]/page.tsx
└── _components/...
src/app/api/flashcards/[id]/review/route.ts
src/lib/sm2.ts
src/stores/flashcard-store.ts
supabase/migrations/012_flashcard_autogen.sql
```

---

## 6. Testing Checklist

- [ ] Unit `applySm2`: matrix test untuk semua 4 rating × beberapa state awal.
- [ ] DB trigger: insert vocab → flashcard otomatis muncul (count check).
- [ ] DB trigger: insert duplicate → ON CONFLICT no-op (no duplicate).
- [ ] Integration: review 1 card "Good" → ef tetap, interval = 1 → 6 → 6×ef …
- [ ] Integration: review "Again" → repetitions=0, due_date=today.
- [ ] RLS: user B tidak bisa update flashcard user A.
- [ ] Audit: setiap review menambah row di `flashcard_reviews` dengan `ef_before/after` yang tepat.
- [ ] Playwright: flip card flow + rating + "All caught up!".

---

## 7. Definition of Done

- Trigger DB ter-deploy & terverifikasi.
- Semua 4 rating melakukan transition state SM-2 yang benar.
- Sidebar badge menunjukkan due-today count yang akurat real-time.
- Audit trail di `flashcard_reviews` lengkap.
