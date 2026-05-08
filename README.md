# LernMeister

AI-powered language review platform. Upload halaman buku ajar bahasa apapun → AI ekstraksi kosakata, pola gramatika, dan tipe latihan → soal review fresh tak terbatas.

> **Status**: 🚧 Dalam pengembangan. Saat ini sedang menjalankan **Plan 01 — Project Setup**.
> Rencana lengkap: [`docs/plans/00-overview.md`](./docs/plans/00-overview.md).

## Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript strict + Tailwind + shadcn/ui
- **State**: Zustand (client) + TanStack Query (server)
- **Backend**: Supabase (Postgres 17 + Auth + Storage + Edge Functions)
- **AI**: OpenAI GPT-5 (multimodal)
- **Auth**: Google OAuth via Supabase Auth
- **Deploy**: Vercel (web) + Supabase (DB/Edge)

## Struktur repo

```
Lernmeister/
├── apps/
│   └── web/            # Next.js app (scaffolded via create-next-app)
├── supabase/           # migrations + edge functions (akan ditambah di Plan 02 & 05)
└── docs/
    ├── plans/          # 13 file plan eksekusi
    ├── LernMeister_PRD_v1.0.docx
    ├── LernMeister_DatabaseSchema_v1.0.docx
    └── lernmeister-prototype.html
```

## Prasyarat lokal

- Node.js ≥ 18.17 (terverifikasi dengan v25.5)
- npm ≥ 10
- Git
- Akun Supabase (project: `lernmeister`, ref `fxlvnfxigifpnuhkqjje`)
- OpenAI API key dengan akses GPT-5

## Quick start

> **Catatan**: bagian ini akan diisi lengkap setelah scaffolding Plan 01 selesai.

```bash
# clone & install
git clone <repo-url> lernmeister
cd lernmeister/apps/web
npm install

# setup env
cp .env.local.example .env.local
# isi nilai-nilai ENV (lihat docs/plans/01-project-setup.md §3.7)

# dev
npm run dev
```

## Plan eksekusi

Urutan dikunci di [`docs/plans/00-overview.md`](./docs/plans/00-overview.md). **Jangan lompat plan** kecuali DoD plan sebelumnya sudah hijau.

| # | Plan | Status |
|---|---|---|
| 01 | Project Setup & Tooling | 🚧 In progress |
| 02 | Database Schema & RLS | ⏳ Pending |
| 03 | Google OAuth + Onboarding | ⏳ Pending |
| 04 | Folders CRUD | ⏳ Pending |
| 05 | Upload & AI Extraction | ⏳ Pending |
| 06 | Knowledge Base UI | ⏳ Pending |
| 07 | Review Session | ⏳ Pending |
| 08 | Flashcards SM-2 | ⏳ Pending |
| 09 | Dashboard & Progress | ⏳ Pending |
| 10 | Settings | ⏳ Pending |
| 11 | Polish & Deploy | ⏳ Pending |
| 12 | Testing Strategy | 🔁 Paralel sejak Plan 02 |

## License

Private — all rights reserved.
