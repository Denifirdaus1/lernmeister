import type { Metadata } from 'next';
import { DM_Sans, Syne } from 'next/font/google';
import { Toaster } from 'sonner';
import { QueryProvider } from '@/providers/query-provider';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-head',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LernMeister — AI-powered language review',
  description:
    'Upload halaman buku bahasa apapun. AI ekstrak kosakata, gramatika, dan tipe latihan. Soal review fresh tak terbatas.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${dmSans.variable} ${syne.variable}`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <QueryProvider>{children}</QueryProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
