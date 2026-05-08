# Plan 06 — Knowledge Base UI (Folder Detail)

**Sprint**: 3  •  **Priority**: P0  •  **Depends on**: `04-folders-crud.md`, `05-upload-extraction.md`
**Outputs**: tabs Vocabulary/Grammar/Exercises di `/folders/[id]`, edit/delete item, search, polling realtime untuk job in-progress.

---

## 1. Tujuan

User bisa melihat hasil ekstraksi AI di tabel/list yang rapi, **mengedit translation** atau menghapus item yang salah klasifikasi. Saat upload masih berjalan, banner status muncul dengan progress per file.

---

## 2. Acceptance Criteria

- [ ] Tab Vocabulary menampilkan grid 3-kolom (German | Indonesian | Context) — sesuai prototype.
- [ ] Tab Grammar menampilkan list pattern dengan rule + examples.
- [ ] Tab Exercises menampilkan kartu format (fill_in_blank, matching, dll).
- [ ] Search box filter di-tab Vocab pakai `ilike` di `content->>'term'` atau `content->>'translation'`.
- [ ] Klik item → inline edit translation/term/example. Tombol Save (server action) update `content` JSONB.
- [ ] Tombol delete (icon) → konfirmasi → hapus row.
- [ ] Saat ada `upload_jobs.status IN ('pending','processing')` untuk folder ini → banner di atas tabs dengan polling.
- [ ] Setelah job done → tabs ter-refresh otomatis (invalidate query).

---

## 3. Implementation Steps

### 3.1 Routes & Layout

```
src/app/(app)/folders/[folderId]/
├── layout.tsx           # breadcrumb + folder header (sudah dari plan #04)
├── page.tsx             # default redirect ke ?tab=vocab
├── _components/
│   ├── tabs.tsx
│   ├── vocab-list.tsx
│   ├── grammar-list.tsx
│   ├── exercises-list.tsx
│   ├── upload-status-banner.tsx
│   └── edit-item-dialog.tsx
└── actions.ts           # +updateItem, deleteItem
```

`page.tsx` — Server component:
- Ambil folder + counts per type (`SELECT item_type, count(*) FROM knowledge_items WHERE folder_id=? GROUP BY item_type`).
- Render `<Tabs defaultValue=...>` dengan label dinamis (`Vocabulary (45)`).
- Stream tab content via `<Suspense>` (gunakan async server components per tab).

### 3.2 Vocab list

`vocab-list.tsx`:
- Query: `select id, content from knowledge_items where folder_id=? and item_type='vocabulary' order by content->>'term'`.
- Render baris pakai `<VocabRow>` (klikable → buka dialog edit).
- Search: query param `?q=…`. Server side: `or(content->>term.ilike.%q%, content->>translation.ilike.%q%)`.

### 3.3 Edit dialog

`edit-item-dialog.tsx` (client):
- Form fields sesuai item_type:
  - Vocab: term, article, plural, translation, context, example_sentence, example_translation.
  - Grammar: pattern_name, rule, examples (list), related_patterns.
  - Exercise: format, description, page_hint.
- Submit → server action `updateItem({ id, content })`.
- Validasi: pakai schema mirip `extractionResultSchema` per item_type.

### 3.4 Server actions

`actions.ts`:
```ts
export const updateItem = action(z.object({ id: z.string().uuid(), content: z.unknown() }), async ({ id, content }) => {
  // Type-specific zod refinement
  // Update via supabase, RLS will block other users' rows.
});
export const deleteItem = action(z.object({ id: z.string().uuid() }), …);
```

### 3.5 Upload status banner

`upload-status-banner.tsx` (client):
- Pakai `useUploadStatus(folderId)` (dari plan #05).
- Tampilkan jumlah pending/processing/done.
- Saat semua done → trigger `queryClient.invalidateQueries({ queryKey:['knowledge-items', folderId] })`.

### 3.6 Realtime (opsional, post-MVP nice-to-have)

Bisa pakai Supabase Realtime channel `knowledge_items:folder_id=eq.<id>` untuk auto-refresh tanpa polling. Untuk MVP, polling 3s sudah cukup.

---

## 4. Files Created/Modified

```
src/app/(app)/folders/[folderId]/
├── page.tsx
├── _components/
│   ├── tabs.tsx
│   ├── vocab-list.tsx
│   ├── grammar-list.tsx
│   ├── exercises-list.tsx
│   ├── upload-status-banner.tsx
│   └── edit-item-dialog.tsx
└── actions.ts
src/lib/db/knowledge-items.ts
```

---

## 5. Testing Checklist

- [ ] Counts di tab labels sama dengan jumlah row di tab.
- [ ] Edit translation → reload → perubahan tetap.
- [ ] Delete item → hilang dari list dan dari hasil session generation berikutnya.
- [ ] Banner tampil/hilang saat upload jalan/selesai.
- [ ] RLS: user lain tidak bisa update/delete item milik user A (test cross-user).
- [ ] Search returns 0 hasil → empty state ramah ("No items match 'xyz'").

---

## 6. Definition of Done

- Semua tab ter-render dengan data nyata dari ekstraksi.
- Edit & delete bekerja end-to-end.
- Polling banner realtime saat upload.
- Cascading: hapus folder → semua item terhapus (sudah dari plan #02 cascade).
