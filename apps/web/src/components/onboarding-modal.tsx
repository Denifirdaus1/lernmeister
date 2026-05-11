"use client";

import { useState } from "react";
import { updateNativeLanguage } from "@/app/app/actions";
import { toast } from "sonner";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "id", label: "Indonesian" },
  { code: "de", label: "German" },
  { code: "fr", label: "French" },
  { code: "es", label: "Spanish" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "zh", label: "Chinese" },
];

export function OnboardingModal({
  needsOnboarding,
}: {
  needsOnboarding: boolean;
}) {
  const [open, setOpen] = useState(needsOnboarding);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!selected) return;
    setLoading(true);
    try {
      await updateNativeLanguage(selected);
      setOpen(false);
      toast.success("Welcome! Your profile is set up.");
    } catch {
      toast.error("Failed to save. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl">
        <h2 className="mb-2 text-xl font-bold text-foreground">
          Welcome to LernMeister!
        </h2>
        <p className="mb-4 text-sm text-text-2">
          Pilih bahasa native kamu agar kita bisa menyesuaikan pengalaman
          belajar.
        </p>

        <div className="mb-4 grid grid-cols-2 gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelected(lang.code)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                selected === lang.code
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-foreground hover:bg-surface-2"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleSave}
          disabled={!selected || loading}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Saving…" : "Get Started"}
        </button>
      </div>
    </div>
  );
}
