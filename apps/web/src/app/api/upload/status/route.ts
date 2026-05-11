import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const folderId = searchParams.get('folderId');
  if (!folderId) {
    return NextResponse.json({ error: 'folderId required' }, { status: 400 });
  }

  // Fetch recent upload jobs for this folder (last 1 hour, owned by user)
  const { data: jobs, error } = await supabase
    .from('upload_jobs')
    .select(
      'id, file_name, file_size_bytes, status, items_extracted, error_message, started_at, completed_at, created_at',
    )
    .eq('folder_id', folderId)
    .eq('user_id', user.id)
    .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ jobs: jobs ?? [] });
}
