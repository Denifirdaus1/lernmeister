'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { action } from '@/lib/actions';
import { ActionError } from '@/lib/action-result';

const NAME_MAX = 80;

const nameSchema = z
  .string()
  .trim()
  .min(1, 'Nama folder tidak boleh kosong')
  .max(NAME_MAX, `Nama folder maksimal ${NAME_MAX} karakter`);

const idSchema = z.string().uuid();

/**
 * Create a new folder for the current user.
 * Throws `duplicate-name` if the user already has a folder with the same name.
 */
export const createFolder = action(
  z.object({ name: nameSchema }),
  async ({ name }, { user, supabase }) => {
    const { data, error } = await supabase
      .from('folders')
      .insert({ user_id: user.id, name })
      .select('id')
      .single();

    if (error) {
      if (error.code === '23505') throw new ActionError('duplicate-name');
      throw error;
    }

    revalidatePath('/app/folders');
    return { id: data.id };
  },
);

/**
 * Rename a folder owned by the current user.
 * RLS rejects updates to other users' rows (returns no row -> `not-found`).
 */
export const renameFolder = action(
  z.object({ id: idSchema, name: nameSchema }),
  async ({ id, name }, { supabase }) => {
    const { data, error } = await supabase
      .from('folders')
      .update({ name })
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      if (error.code === '23505') throw new ActionError('duplicate-name');
      throw error;
    }
    if (!data) throw new ActionError('not-found');

    revalidatePath('/app/folders');
    revalidatePath(`/app/folders/${id}`);
    return { ok: true as const };
  },
);

/**
 * Delete a folder. Cascade rules in the schema remove dependent rows
 * (knowledge_items, flashcards, upload_jobs).
 */
export const deleteFolder = action(
  z.object({ id: idSchema }),
  async ({ id }, { supabase }) => {
    const { data, error } = await supabase
      .from('folders')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new ActionError('not-found');

    revalidatePath('/app/folders');
    return { ok: true as const };
  },
);
