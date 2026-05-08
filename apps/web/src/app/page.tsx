import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium uppercase tracking-wider text-text-2">
          🚧 In development · Plan 01
        </span>
        <h1 className="bg-gradient-to-br from-foreground to-text-2 bg-clip-text text-5xl font-bold text-transparent sm:text-6xl">
          LernMeister
        </h1>
        <p className="max-w-xl text-balance text-lg text-text-2">
          AI-powered language review platform. Upload halaman buku bahasa apapun, dapatkan soal
          review fresh tak terbatas.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard"
          className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          Get Started (belum aktif — auth di Plan 03)
        </Link>
        <a
          href="https://github.com"
          className="rounded-lg border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-2"
        >
          GitHub
        </a>
      </div>

      <footer className="mt-16 text-xs text-text-3">
        Sprint 1 · Project Setup · {new Date().getFullYear()}
      </footer>
    </main>
  );
}
