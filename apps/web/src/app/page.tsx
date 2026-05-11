'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/browser';
import { toast } from 'sonner';

export default function LandingPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          toast.error(error.message);
        } else {
          toast.success('Signed in successfully!');
          window.location.href = '/app';
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name || email.split('@')[0] },
          },
        });
        if (error) {
          toast.error(error.message);
        } else if (!data.session) {
          // Email confirmation enabled — user must verify before signing in
          toast.success(
            'Account created! Cek email kamu untuk konfirmasi sebelum login.',
            { duration: 6000 },
          );
        } else {
          toast.success('Account created! Welcome.');
          window.location.href = '/app';
        }
      }
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <h1 className="bg-gradient-to-br from-foreground to-text-2 bg-clip-text text-5xl font-bold text-transparent sm:text-6xl">
          LernMeister
        </h1>
        <p className="max-w-xl text-balance text-lg text-text-2">
          AI-powered language review platform. Upload halaman buku bahasa apapun, dapatkan soal
          review fresh tak terbatas.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 text-left shadow-sm"
      >
        <h2 className="mb-4 text-center text-lg font-semibold">
          {mode === "signin" ? "Sign In" : "Create Account"}
        </h2>

        {mode === "signup" && (
          <div className="mb-3">
            <label className="mb-1 block text-sm font-medium text-text-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              placeholder="Your name"
            />
          </div>
        )}

        <div className="mb-3">
          <label className="mb-1 block text-sm font-medium text-text-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            placeholder="you@example.com"
          />
        </div>

        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium text-text-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Loading…" : mode === "signin" ? "Sign In" : "Sign Up"}
        </button>

        <p className="mt-4 text-center text-xs text-text-2">
          {mode === "signin" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="font-medium text-primary hover:underline"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("signin")}
                className="font-medium text-primary hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </form>

      <footer className="mt-8 text-xs text-text-3">
        LernMeister · {new Date().getFullYear()}
      </footer>
    </main>
  );
}
