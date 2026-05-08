# Plan 03 — Authentication (Google OAuth) & Onboarding

**Sprint**: 1  •  **Priority**: P0  •  **Depends on**: `01-project-setup.md`, `02-database-schema.md`
**Outputs**: login Google, session middleware, onboarding modal, route protection.

---

## 1. Tujuan

Memungkinkan user login via Google. Setelah login pertama, trigger DB membuat row `users`. Aplikasi mendeteksi user baru → tampil onboarding modal untuk pilih `native_language`. Semua route `(app)/*` terlindung middleware.

---

## 2. Acceptance Criteria

- [ ] Klik "Sign in with Google" di landing → flow OAuth → redirect ke `/dashboard`.
- [ ] User baru otomatis punya row `public.users` (verified via SQL).
- [ ] User baru langsung melihat onboarding modal yang tidak bisa di-dismiss sampai `native_language` dipilih.
- [ ] Akses `/dashboard` tanpa login → redirect ke `/`.
- [ ] Klik "Sign out" menghapus session dan redirect ke `/`.
- [ ] Server components & route handlers bisa membaca user via helper terpusat.

---

## 3. Implementation Steps

### 3.1 Konfigurasi Supabase Auth

1. Di Supabase dashboard → Authentication → Providers → enable Google.
2. Set Authorized redirect URLs: `http://localhost:3000/auth/callback`, `https://<preview>.vercel.app/auth/callback`, prod URL.
3. Buat OAuth credentials di Google Cloud Console; isi `Client ID` & `Secret` di Supabase.
4. Set Site URL di Supabase = `NEXT_PUBLIC_APP_URL`.

### 3.2 Auth helpers

Lokasi: `src/lib/supabase/`.

- `server.ts` — `createServerClient()` (sudah ada dari plan #01); ekspor juga `getCurrentUser()`:
  ```ts
  export async function getCurrentUser() {
    const supabase = await createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  }
  ```
- `getCurrentProfile()` — JOIN `public.users` untuk dapat `native_language`, `display_name`, dll.

### 3.3 Middleware

`src/middleware.ts`:
- Pakai `@supabase/ssr` `createServerClient` dengan cookies handler.
- Refresh session di setiap request.
- Jika request match `/(app)/*` (dashboard, folders, flashcards, settings, upload, session) **tanpa user** → redirect `/`.
- Jika request match `/` **dengan user** → redirect `/dashboard`.

Config matcher exclude: `_next/static`, `_next/image`, `favicon.ico`, `auth/*`.

### 3.4 Routes

- `app/page.tsx` — landing dengan tombol "Get Started". On click → call `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${origin}/auth/callback` } })`.
- `app/auth/callback/route.ts` — exchange code:
  ```ts
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  if (code) await supabase.auth.exchangeCodeForSession(code);
  return NextResponse.redirect(`${origin}/dashboard`);
  ```
- `app/auth/signout/route.ts` — `supabase.auth.signOut()` → redirect `/`.
- `app/(app)/layout.tsx` — server component:
  - Ambil user; kalau null → redirect `/` (defensive double-check selain middleware).
  - Ambil profile; jika `native_language` belum di-set atau onboarding flag false → render onboarding modal child.
  - Render shared sidebar (sesuai prototype).

### 3.5 Onboarding Modal

`src/components/auth/onboarding-modal.tsx`:
- Trigger: server prop `needsOnboarding` true.
- Form: pilih native language (`id` Indonesian default, `en` English, `jv` Javanese — sesuai prototype settings).
- Submit → server action update `public.users.native_language` lalu reload.
- Modal tidak bisa di-close via ESC/overlay sampai submit sukses.

### 3.6 Sidebar User Pill

- Tampilkan avatar (Google profile pic), display_name, target language detected dari folder pertama (atau '—' jika belum ada).
- Klik pill → dropdown: Settings, Sign out.

---

## 4. Files Created/Modified

```
src/
├── middleware.ts
├── app/
│   ├── page.tsx                                 # landing + Get Started
│   ├── auth/
│   │   ├── callback/route.ts
│   │   └── signout/route.ts
│   └── (app)/
│       └── layout.tsx                           # protected layout + sidebar + onboarding
├── components/
│   ├── auth/
│   │   ├── google-sign-in-button.tsx
│   │   └── onboarding-modal.tsx
│   └── layout/
│       ├── sidebar.tsx
│       └── user-pill.tsx
└── lib/supabase/
    ├── server.ts                                # +getCurrentUser, getCurrentProfile
    └── browser.ts
```

---

## 5. Server Actions

`src/app/(app)/actions/profile.ts`:

```ts
'use server';
export async function setNativeLanguage(formData: FormData) {
  const supabase = await createServerClient();
  const lang = z.enum(['id','en','jv']).parse(formData.get('lang'));
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('unauthorized');
  await supabase.from('users').update({ native_language: lang }).eq('id', user.id);
  revalidatePath('/dashboard');
}
```

---

## 6. Testing Checklist

- [ ] Unit: `getCurrentUser()` return null saat tidak ada session.
- [ ] Integration (Playwright): full login flow dengan Google test account (gunakan Supabase magic link untuk CI shortcut, atau mock).
- [ ] Cross-user isolation: setelah login user A, fetch `/api/folders` → hanya folder milik A (akan di-test ulang di plan #04).
- [ ] Onboarding hanya muncul saat `native_language IS NULL`.
- [ ] Sign out menghapus cookies session.

---

## 7. Definition of Done

- Login → dashboard end-to-end di staging.
- Trigger DB membuat user row terverifikasi.
- Middleware melindungi semua route `(app)`.
- Onboarding modal tidak bisa dilewati.
- README update: cara setup OAuth lokal.
