'use server';

import { z } from 'zod';
import { action } from '@/lib/actions';
import { ActionError } from '@/lib/action-result';
import type { Json } from '@/lib/supabase/types';

export const updateItem = action(
  z.object({
    id: z.string().uuid(),
    content: z.record(z.string(), z.unknown()),
  }),
  async ({ id, content }, { supabase }) => {
    const { error } = await supabase
      .from('knowledge_items')
      .update({ content: content as unknown as Json })
      .eq('id', id);

    if (error) {
      if (error.code === 'PGRST116') throw new ActionError('not-found');
      throw error;
    }
    return { ok: true as const };
  },
);

export const deleteItem = action(
  z.object({ id: z.string().uuid() }),
  async ({ id }, { supabase }) => {
    const { data, error } = await supabase
      .from('knowledge_items')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new ActionError('not-found');
    return { ok: true as const };
  },
);
