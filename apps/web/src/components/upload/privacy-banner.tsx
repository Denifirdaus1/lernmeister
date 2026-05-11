import { ShieldCheck } from 'lucide-react';

export function PrivacyBanner() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-2">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-green" />
      <p>
        File kamu diupload langsung ke Supabase Storage (terenkripsi at-rest),
        diproses oleh AI, lalu <strong className="font-medium text-foreground">otomatis dihapus</strong>{' '}
        dalam 15 menit. File tidak pernah melewati server Vercel.
      </p>
    </div>
  );
}
