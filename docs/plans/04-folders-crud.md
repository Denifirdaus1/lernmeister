# Plan 04 — Folders CRUD & Listing UI

**Sprint**: 1  •  **Priority**: P0  •  **Depends on**: `03-auth-google-oauth.md`
**Outputs**: halaman `My Folders`, create/rename/delete folder, summary card, kosong-state.

---

## 1. Tujuan

User bisa membuat, melihat, mengganti nama, dan menghapus folder. UI mengikuti prototype (`#page-folders` dan `#page-folder-detail` header). Folder detail body (tabs vocab/grammar/exercises) dikerjakan di plan #06.

---

## 2. Acceptance Criteria

- [ ] `/folders` menampilkan grid folder milik user (kosong state jika belum ada).
- [ ] Klik **+ New Folder** membuka dialog → input name → submit → folder muncul di grid.
- [ ] Klik folder card → navigasi ke `/folders/[id]` (detail).
- [ ] Header detail menampilkan name, detected_language, detected_topic, count vocab/grammar/exercises (count = 0 jika belum upload).
- [ ] Tombol Rename, Delete (dengan confirm), Add Pages (link ke `/upload?folderId=...`).
- [ ] Search bar di list memfilter berdasarkan substring nama (case-insensitive).
- [ ] RLS: user lain tidak bisa mengakses folder bukan miliknya (test di plan #12).

---

## 3. Implementation Steps

### 3.1 Data layer

`src/lib/db/folders.ts`:

```ts
export async function listFolders() {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from('folders')
    .select(`
      id, name, detected_language, detected_topic, difficulty, created_at,
      vocab_count:knowledge_items!inner(count).filter(item_type.eq.vocabulary),
      ...
    `);
  // Real implementation: 1 query folder + 1 aggregated query knowledge_items grouped by folder_id+item_type.
}
```

Catatan: lebih praktis pakai 2 query lalu join di JS, atau buat **view** di DB (`folder_summary`) — tambahkan migrasi opsional `012_folder_summary_view.sql` jika diperlukan untuk performa.

### 3.2 Routes

```
src/app/(app)/folders/
├── page.tsx                    # list
├── new/dialog.tsx              # create dialog (client component)
└── [folderId]/
    ├── layout.tsx              # breadcrumb + header
    ├── page.tsx                # default → vocab tab (plan #06)
    └── actions.ts              # rename/delete server actions
```

### 3.3 Server actions

`actions.ts`:

```ts
'use server';
export const createFolder = action(z.object({ name: z.string().min(1).max(80) }), async ({ name }) => {
  const supabase = await createServerClient();
  const { data: user } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('folders')
    .insert({ user_id: user.user!.id, name })
    .select('id').single();
  if (error?.code === '23505') throw new ActionError('duplicate-name');
  if (error) throw error;
  revalidatePath('/folders');
  return { id: data.id };
});

export const renameFolder = action(z.object({ id: z.string().uuid(), name: z.string().min(1).max(80) }), …);
export const deleteFolder = action(z.object({ id: z.string().uuid() }), …);
```

> Helper `action()` adalah wrapper kecil di `src/lib/actions.ts` yang melakukan validasi Zod + auth check (DRY pattern).

### 3.4 UI components

- `components/folders/folder-grid.tsx` — grid responsif (3 kolom desktop, 1 kolom mobile).
- `components/folders/folder-card.tsx` — sesuai prototype (border-top color, name, lang, stats, progress bar, badge, Review button).
- `components/folders/new-folder-dialog.tsx` — `<Dialog>` dari shadcn.
- `components/folders/folder-header.tsx` — di detail page; tampilkan tombol Start Review (link ke session — plan #07), Add Pages, badge accuracy (akan diisi setelah plan #07).
- `components/folders/folder-empty-state.tsx` — saat 0 folder, ajak ke `/upload`.

### 3.5 Color palette per folder

Warna folder di prototype hardcoded (blue/purple/green/amber). Untuk MVP:
- Generate warna dari hash `folder.id` → pilih dari 6 preset di `tailwind.config`.
- Simpan di komputasi UI saja, **tidak** disimpan di DB.

### 3.6 Search & filter

- Server-side: query param `?q=…`. Pakai `ilike '%q%'` (RLS sudah handle scope).
- Client UI: `<Input>` dengan debounce 200ms, push ke URL.

---

## 4. API Contract Summary

| Action | Input | Output | Errors |
|---|---|---|---|
| `createFolder` | `{ name }` | `{ id }` | `duplicate-name`, `invalid-input` |
| `renameFolder` | `{ id, name }` | `{ ok: true }` | `not-found`, `duplicate-name` |
| `deleteFolder` | `{ id }` | `{ ok: true }` | `not-found` |

Semua di-routing via Next.js Server Actions (bukan REST), kecuali yang dipakai Edge Functions.

---

## 5. Files Created

```
src/app/(app)/folders/
├── page.tsx
├── new/dialog.tsx
├── [folderId]/
│   ├── layout.tsx
│   ├── page.tsx                   # placeholder tabs (plan #06)
│   └── actions.ts
src/components/folders/
├── folder-grid.tsx
├── folder-card.tsx
├── folder-header.tsx
├── new-folder-dialog.tsx
└── folder-empty-state.tsx
src/lib/db/folders.ts
src/lib/actions.ts                  # generic action() wrapper
```

---

## 6. Testing Checklist

- [ ] Unit: validasi Zod untuk `createFolder` (`""` dan >80 chars ditolak).
- [ ] Integration: insert duplicate → throw `duplicate-name`.
- [ ] Playwright: create → rename → delete flow.
- [ ] RLS: login user A, create folder; login user B, GET `/folders/<A's id>` → 404.
- [ ] Empty state ditampilkan saat 0 folder.

---

## 7. Definition of Done

- Semua acceptance criteria ✅
- Cascade delete bekerja: hapus folder → row di `knowledge_items`, `flashcards`, `upload_jobs` ikut terhapus (verifikasi via SQL count).
- README update: rute folder.
