import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AppSidebar } from '@/components/app-sidebar';
import { MobileNav } from '@/components/mobile-nav';
import { OnboardingModal } from '@/components/onboarding-modal';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/');
  }

  const today = new Date().toISOString().slice(0, 10);

  const [{ data: profile }, { count: dueCount }] = await Promise.all([
    supabase
      .from('users')
      .select('native_language, display_name, email')
      .eq('id', user.id)
      .single(),
    supabase
      .from('flashcards')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .lte('due_date', today),
  ]);

  const needsOnboarding = !profile?.native_language;

  const sidebarUser = {
    id: user.id,
    email: profile?.email ?? user.email ?? '',
    name:
      profile?.display_name ??
      (user.user_metadata?.full_name as string | undefined) ??
      null,
  };

  return (
    <div className="flex h-screen flex-col bg-background md:flex-row">
      {/* Mobile top bar + drawer */}
      <MobileNav user={sidebarUser} dueCount={dueCount ?? 0} />
      {/* Desktop sidebar */}
      <AppSidebar dueCount={dueCount ?? 0} user={sidebarUser} />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        {children}
        <OnboardingModal needsOnboarding={needsOnboarding} />
      </main>
    </div>
  );
}
