import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { GlobalPrefsCard } from './_components/global-prefs-card';
import { PerFolderCard } from './_components/per-folder-card';

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/');

  const [{ data: profile }, { data: folders }] = await Promise.all([
    supabase
      .from('users')
      .select('native_language, session_duration_min')
      .eq('id', user.id)
      .single(),
    supabase
      .from('folders')
      .select('id, name, question_types, difficulty')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-head text-2xl font-bold text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-text-2">Manage your learning preferences.</p>
      </div>

      <GlobalPrefsCard
        nativeLanguage={profile?.native_language ?? 'id'}
        sessionDurationMin={profile?.session_duration_min ?? 30}
      />

      {(folders ?? []).length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-foreground">Per-Folder Settings</h2>
          {(folders ?? []).map((folder) => {
            const qt = (folder.question_types ?? {}) as {
              multiple_choice: boolean;
              fill_in_blank: boolean;
              translation_l1_to_tl: boolean;
              translation_tl_to_l1: boolean;
              sentence_construction: boolean;
            };
            return (
              <PerFolderCard
                key={folder.id}
                folderId={folder.id}
                folderName={folder.name}
                questionTypes={{
                  multiple_choice: qt.multiple_choice ?? true,
                  fill_in_blank: qt.fill_in_blank ?? true,
                  translation_l1_to_tl: qt.translation_l1_to_tl ?? true,
                  translation_tl_to_l1: qt.translation_tl_to_l1 ?? true,
                  sentence_construction: qt.sentence_construction ?? false,
                }}
                difficulty={(folder.difficulty as 'relaxed' | 'challenging') ?? 'relaxed'}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
