# Plan 09 — Dashboard & Progress

**Sprint**: 6  •  **Priority**: P1  •  **Depends on**: `07-review-session.md`, `08-flashcards-sm2.md`
**Outputs**: halaman `/dashboard` lengkap dengan greeting, streak weekly, 4 stat cards, recent folders, most-missed words, due-today.

---

## 1. Tujuan

Dashboard adalah landing setelah login. Memberikan **at-a-glance overview** belajar user. Semua data dari tabel yang sudah ada — tidak butuh tabel baru.

---

## 2. Acceptance Criteria

- [ ] Greeting menyebut display_name + emoji.
- [ ] Subtitle: jumlah due flashcards + folder yang due.
- [ ] Streak bar 7 hari (Mo-So) dengan dot done/today/empty (sesuai locale German untuk MVP, switchable di v2).
- [ ] Streak count (🔥 N) dari `users.streak_current`.
- [ ] 4 stat cards: Total Vocab, Accuracy Rate (last 7 sessions), Cards Due Today, Sessions Done.
- [ ] Recent folders (3 terakhir berdasarkan last review).
- [ ] Most missed words (top 10) dari query schema doc §6.1.
- [ ] Klik "Start Review" → folder picker (jika multi-folder) atau auto pilih folder due.

---

## 3. Implementation Steps

### 3.1 Page

`src/app/(app)/dashboard/page.tsx` — server component.

Parallel queries via `Promise.all`:
1. `users` row (untuk streak_current, display_name, native_language).
2. Total vocab count: `select count(*) from knowledge_items where user_id=auth.uid() and item_type='vocabulary'`.
3. Accuracy last 7 sessions: 
   ```sql
   select sum(questions_correct)::float / nullif(sum(questions_total),0) as acc
   from review_sessions
   where user_id=auth.uid() and status='completed'
   order by started_at desc limit 7;
   ```
4. Due today flashcards count.
5. Sessions done total.
6. Recent folders (last 3 with last_reviewed): JOIN `review_sessions`.
7. Most missed words: query dari schema doc §6.1.
8. Streak weekly: derive dari `review_sessions` 7 hari terakhir → array `[{ day: 'Mo', done: bool, today: bool }]`.

### 3.2 Components

```
src/app/(app)/dashboard/_components/
├── greeting.tsx
├── streak-bar.tsx
├── stat-cards.tsx
├── recent-folders.tsx
└── most-missed.tsx
```

Style mengacu prototype HTML:
- `.streak-bar`, `.stats-grid` → padankan ke Tailwind utility + tokens dari `tailwind.config.ts`.

### 3.3 Empty states

- 0 folder → CTA "Create your first folder" (link ke `/upload`).
- 0 sessions → stat accuracy show "—", "Run your first session →".
- 0 missed → "Nothing missed yet 🎉".

### 3.4 Performance

- Cache di React Query `staleTime: 30s` agar tidak query ulang setiap navigasi.
- Untuk SSR: gunakan `revalidate: 60` di `page.tsx` (Next.js ISR) atau fetch on every request — pilih yang konsisten dengan produk.

---

## 4. Files Created

```
src/app/(app)/dashboard/page.tsx
src/app/(app)/dashboard/_components/...
src/lib/db/dashboard.ts            # encapsulates dashboard queries
```

---

## 5. Testing Checklist

- [ ] Setelah session baru → accuracy + sessions done ter-update.
- [ ] Streak bar menunjukkan hari-hari benar (mock: insert 3 sessions di 3 hari berbeda).
- [ ] Most missed query hanya menampilkan vocab miss user yang login (RLS).
- [ ] Empty state untuk user tanpa data.
- [ ] Mobile responsive: 4 stat cards stacked di < 640px.

---

## 6. Definition of Done

- Halaman dashboard 1:1 dengan prototype (visual match).
- Semua angka diuji konsistensinya dengan SQL query manual.
- Mobile responsive sampai 360px width.
