'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { action } from '@/lib/actions';

export const updateGlobalPrefs = action(
  z.object({
    native_language: z.enum(['id', 'en', 'jv', 'de', 'fr', 'es', 'ja', 'ko', 'zh']),
    session_duration_min: z.coerce.number().int().min(10).max(60),
  }),
  async (input, { user, supabase }) => {
    const { error } = await supabase
      .from('users')
      .update({
        native_language: input.native_language,
        session_duration_min: input.session_duration_min,
      })
      .eq('id', user.id);
    if (error) throw new Error(error.message);
    revalidatePath('/app/settings');
  },
);

const questionTypesSchema = z
  .object({
    multiple_choice: z.boolean(),
    fill_in_blank: z.boolean(),
    translation_l1_to_tl: z.boolean(),
    translation_tl_to_l1: z.boolean(),
    sentence_construction: z.boolean(),
  })
  .refine((v) => Object.values(v).some(Boolean), {
    message: 'At least one question type must be enabled.',
  });

export const updateFolderPrefs = action(
  z.object({
    folder_id: z.string().uuid(),
    question_types: questionTypesSchema,
    difficulty: z.enum(['relaxed', 'challenging']),
  }),
  async (input, { user, supabase }) => {
    const { error } = await supabase
      .from('folders')
      .update({
        question_types: input.question_types,
        difficulty: input.difficulty,
      })
      .eq('id', input.folder_id)
      .eq('user_id', user.id);
    if (error) throw new Error(error.message);
    revalidatePath('/app/settings');
  },
);
