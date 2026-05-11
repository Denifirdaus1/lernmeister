import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <p className="text-6xl font-bold text-foreground">404</p>
      <p className="text-lg font-semibold text-foreground">Page not found</p>
      <p className="text-sm text-text-2">
        The page you&apos;re looking for doesn&apos;t exist or was moved.
      </p>
      <Link
        href="/app"
        className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
