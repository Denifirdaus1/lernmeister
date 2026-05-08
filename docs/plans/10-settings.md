# Plan 10 — Settings (Global & Per-Folder)

**Sprint**: 6  •  **Priority**: P1  •  **Depends on**: `09-dashboard-progress.md`
**Outputs**: halaman `/settings` dengan dua section — Global Preferences & Per-Folder.

---

## 1. Tujuan

User bisa mengubah native_language, default session duration, dan untuk tiap folder: toggle question types + difficulty preference.

---

## 2. Acceptance Criteria

- [ ] `/settings` menampilkan 1 card Global + N card per folder.
- [ ] Mengubah native_language menyimpan ke `users.native_language` (server action).
- [ ] Mengubah session duration (10/15/30/45/60) tersimpan di `users.session_duration_min`.
- [ ] Toggle question_types per folder ter-persist ke `folders.question_types` JSONB.
- [ ] Difficulty per folder (`relaxed`/`challenging`) tersimpan.
- [ ] Toast feedback "Saved" muncul di setiap perubahan (auto-save) atau tombol "Save Settings" terpusat.
- [ ] Validasi: minimal 1 question type harus enabled per folder (mencegah session impossible).

---

## 3. Implementation Steps

### 3.1 Page

`src/app/(app)/settings/page.tsx` — server component, fetch user + folders.

### 3.2 Components

```
src/app/(app)/settings/_components/
├── global-prefs-card.tsx
├── per-folder-card.tsx
└── question-type-toggle.tsx     # uses shadcn Switch
```

### 3.3 Server actions

`src/app/(app)/settings/actions.ts`:

```ts
export const updateGlobalPrefs = action(z.object({
  native_language: z.enum(['id','en','jv']),
  session_duration_min: z.number().int().min(10).max(60),
}), …);

export const updateFolderPrefs = action(z.object({
  folder_id: z.string().uuid(),
  question_types: z.object({
    multiple_choice: z.boolean(),
    fill_in_blank: z.boolean(),
    translation_l1_to_tl: z.boolean(),
    translation_tl_to_l1: z.boolean(),
    sentence_construction: z.boolean(),
  }).refine(v => Object.values(v).some(Boolean), { message: 'at-least-one-required' }),
  difficulty: z.enum(['relaxed','challenging']),
}), …);
```

### 3.4 UX

- Auto-save on toggle change (optimistic update + toast).
- Atau tombol "Save" terpusat per card — pilih satu pola dan konsisten.

---

## 4. Files Created

```
src/app/(app)/settings/page.tsx
src/app/(app)/settings/actions.ts
src/app/(app)/settings/_components/...
```

---

## 5. Testing Checklist

- [ ] Save native_language → reload → masih tersimpan.
- [ ] Disable semua question_types → server reject dengan error message.
- [ ] Per-folder difficulty mempengaruhi prompt generation di plan #07 (manual: ubah ke `challenging` → soal lebih kompleks).
- [ ] RLS: user lain tidak bisa update folder.question_types user A.

---

## 6. Definition of Done

- Semua toggle berfungsi & ter-persist.
- Validasi minimal-1-type bekerja.
- Mobile responsive.
- Visual match dengan prototype `#page-settings`.
