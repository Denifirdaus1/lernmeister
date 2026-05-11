'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { updateGlobalPrefs } from '../actions';

const LANGUAGES = [
  { value: 'id', label: 'Bahasa Indonesia' },
  { value: 'en', label: 'English' },
  { value: 'jv', label: 'Javanese' },
  { value: 'de', label: 'German' },
  { value: 'fr', label: 'French' },
  { value: 'es', label: 'Spanish' },
];

const DURATIONS = [10, 15, 30, 45, 60];

type Props = {
  nativeLanguage: string;
  sessionDurationMin: number;
};

export function GlobalPrefsCard({ nativeLanguage, sessionDurationMin }: Props) {
  const [lang, setLang] = useState(nativeLanguage);
  const [duration, setDuration] = useState(sessionDurationMin);
  const [pending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      type NativeLang = 'id' | 'en' | 'jv' | 'de' | 'fr' | 'es' | 'ja' | 'ko' | 'zh';
      const res = await updateGlobalPrefs({ native_language: lang as NativeLang, session_duration_min: duration });
      if (res.ok) {
        toast.success('Global preferences saved');
      } else {
        toast.error(res.message ?? 'Failed to save');
      }
    });
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h2 className="text-sm font-semibold text-foreground">Global Preferences</h2>
      <p className="mt-0.5 text-xs text-text-3">Applies to all study sessions.</p>

      <div className="mt-4 flex flex-col gap-4">
        {/* Native language */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-text-2">Native Language</label>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>

        {/* Session duration */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-text-2">Default Session Duration</label>
          <div className="flex gap-2">
            {DURATIONS.map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                  duration === d
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-foreground hover:bg-surface'
                }`}
              >
                {d}m
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={pending}
          className="self-end rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-60"
        >
          {pending ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
}
