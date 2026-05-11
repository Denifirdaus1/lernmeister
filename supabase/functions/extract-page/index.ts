import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import { z } from 'zod';
import { SYSTEM_PROMPT, USER_PROMPT } from './prompt.ts';

// ── Environment ────────────────────────────────────────────────
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')!;
const OPENAI_MODEL = Deno.env.get('OPENAI_MODEL') ?? 'gpt-4o';

// ── Zod schema (mirrors apps/web/src/lib/openai/schema.ts) ────
const extractionSchema = z.object({
  target_language: z.string().regex(/^[a-z]{2}$/),
  topic_context: z
    .object({
      topic: z.string(),
      subtopics: z.array(z.string()).optional(),
      level_hint: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  vocabulary: z
    .array(
      z.object({
        term: z.string(),
        article: z.string().nullable().optional(),
        plural: z.string().nullable().optional(),
        translation: z.string().default(''),
        context: z.string().nullable().optional(),
        example_sentence: z.string().nullable().optional(),
        example_translation: z.string().nullable().optional(),
      }),
    )
    .default([]),
  grammar_patterns: z
    .array(
      z.object({
        pattern_name: z.string(),
        rule: z.string(),
        examples: z
          .array(z.object({ sentence: z.string(), translation: z.string().nullable().optional() }))
          .default([]),
        related_patterns: z.array(z.string()).optional(),
      }),
    )
    .default([]),
  exercise_types: z
    .array(
      z.object({
        format: z.enum([
          'fill_in_blank',
          'matching',
          'dialogue',
          'multiple_choice',
          'ordering',
        ]),
        description: z.string(),
        page_hint: z.string().nullable().optional(),
      }),
    )
    .default([]),
});

const JSON_SCHEMA = {
  type: 'object',
  required: [
    'target_language',
    'topic_context',
    'vocabulary',
    'grammar_patterns',
    'exercise_types',
  ],
  additionalProperties: false,
  properties: {
    target_language: { type: 'string' },
    topic_context: {
      anyOf: [
        { type: 'null' },
        {
          type: 'object',
          required: ['topic', 'subtopics', 'level_hint'],
          additionalProperties: false,
          properties: {
            topic: { type: 'string' },
            subtopics: { type: 'array', items: { type: 'string' } },
            level_hint: { type: ['string', 'null'] },
          },
        },
      ],
    },
    vocabulary: {
      type: 'array',
      items: {
        type: 'object',
        required: [
          'term',
          'article',
          'plural',
          'translation',
          'context',
          'example_sentence',
          'example_translation',
        ],
        additionalProperties: false,
        properties: {
          term: { type: 'string' },
          article: { type: ['string', 'null'] },
          plural: { type: ['string', 'null'] },
          translation: { type: 'string' },
          context: { type: ['string', 'null'] },
          example_sentence: { type: ['string', 'null'] },
          example_translation: { type: ['string', 'null'] },
        },
      },
    },
    grammar_patterns: {
      type: 'array',
      items: {
        type: 'object',
        required: ['pattern_name', 'rule', 'examples', 'related_patterns'],
        additionalProperties: false,
        properties: {
          pattern_name: { type: 'string' },
          rule: { type: 'string' },
          examples: {
            type: 'array',
            items: {
              type: 'object',
              required: ['sentence', 'translation'],
              additionalProperties: false,
              properties: {
                sentence: { type: 'string' },
                translation: { type: ['string', 'null'] },
              },
            },
          },
          related_patterns: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    exercise_types: {
      type: 'array',
      items: {
        type: 'object',
        required: ['format', 'description', 'page_hint'],
        additionalProperties: false,
        properties: {
          format: {
            type: 'string',
            enum: ['fill_in_blank', 'matching', 'dialogue', 'multiple_choice', 'ordering'],
          },
          description: { type: 'string' },
          page_hint: { type: ['string', 'null'] },
        },
      },
    },
  },
};

// ── Main handler ──────────────────────────────────────────────
Deno.serve(async (req: Request) => {
  const { jobId } = await req.json() as { jobId: string };
  if (!jobId) {
    return new Response(JSON.stringify({ error: 'jobId required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

  // Step 1 — mark as processing
  await supabase
    .from('upload_jobs')
    .update({ status: 'processing', started_at: new Date().toISOString() })
    .eq('id', jobId);

  try {
    // Step 2 — fetch job details
    const { data: job, error: jobErr } = await supabase
      .from('upload_jobs')
      .select('folder_id, user_id, storage_path, file_name')
      .eq('id', jobId)
      .single();

    if (jobErr || !job?.storage_path) {
      throw new Error(`Job not found or missing path: ${jobErr?.message}`);
    }

    // Step 3 — download file from storage
    const { data: fileData, error: dlErr } = await supabase.storage
      .from('temp-uploads')
      .download(job.storage_path);

    if (dlErr || !fileData) {
      throw new Error(`Download failed: ${dlErr?.message}`);
    }

    const arrayBuffer = await fileData.arrayBuffer();
    const base64 = btoa(
      new Uint8Array(arrayBuffer).reduce((s, b) => s + String.fromCharCode(b), ''),
    );

    // Determine mime type from file name
    const ext = job.file_name.toLowerCase().split('.').pop() ?? '';
    const mimeMap: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      pdf: 'application/pdf',
    };
    const mimeType = mimeMap[ext] ?? 'image/jpeg';

    const dataUrl = `data:${mimeType};base64,${base64}`;

    // Step 4 — call OpenAI
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'text', text: USER_PROMPT },
            { type: 'image_url', image_url: { url: dataUrl, detail: 'high' } },
          ],
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'extraction_result',
          strict: true,
          schema: JSON_SCHEMA,
        },
      },
      max_tokens: 4096,
    });

    const rawJson = completion.choices[0]?.message?.content ?? '{}';

    // Step 5 — validate via Zod
    const parsed = extractionSchema.safeParse(JSON.parse(rawJson));
    if (!parsed.success) {
      throw new Error(`Schema validation failed: ${JSON.stringify(parsed.error.issues)}`);
    }
    const result = parsed.data;

    // Step 6 — build knowledge_items rows
    type KnowledgeItem = {
      folder_id: string;
      user_id: string;
      target_language: string;
      item_type: string;
      content: unknown;
      source_page_hint: string;
    };

    const items: KnowledgeItem[] = [];

    if (result.topic_context) {
      items.push({
        folder_id: job.folder_id,
        user_id: job.user_id,
        target_language: result.target_language,
        item_type: 'topic_context',
        content: result.topic_context,
        source_page_hint: job.file_name,
      });
    }
    for (const v of result.vocabulary) {
      items.push({
        folder_id: job.folder_id,
        user_id: job.user_id,
        target_language: result.target_language,
        item_type: 'vocabulary',
        content: v,
        source_page_hint: job.file_name,
      });
    }
    for (const g of result.grammar_patterns) {
      items.push({
        folder_id: job.folder_id,
        user_id: job.user_id,
        target_language: result.target_language,
        item_type: 'grammar_pattern',
        content: g,
        source_page_hint: job.file_name,
      });
    }
    for (const e of result.exercise_types) {
      items.push({
        folder_id: job.folder_id,
        user_id: job.user_id,
        target_language: result.target_language,
        item_type: 'exercise_type',
        content: e,
        source_page_hint: job.file_name,
      });
    }

    if (items.length > 0) {
      const { error: insertErr } = await supabase
        .from('knowledge_items')
        .insert(items);
      if (insertErr) throw new Error(`Insert failed: ${insertErr.message}`);
    }

    // Step 7 — update folder language/topic if not set
    const { data: folder } = await supabase
      .from('folders')
      .select('detected_language, detected_topic')
      .eq('id', job.folder_id)
      .single();

    if (folder && (!folder.detected_language || !folder.detected_topic)) {
      await supabase
        .from('folders')
        .update({
          detected_language: folder.detected_language || result.target_language,
          detected_topic:
            folder.detected_topic ||
            result.topic_context?.topic ||
            null,
        })
        .eq('id', job.folder_id);
    }

    // Step 8 — mark done + delete file
    await supabase
      .from('upload_jobs')
      .update({
        status: 'done',
        completed_at: new Date().toISOString(),
        items_extracted: items.length,
        storage_path: null,
      })
      .eq('id', jobId);

    await supabase.storage.from('temp-uploads').remove([job.storage_path]);

    return new Response(
      JSON.stringify({ ok: true, items: items.length }),
      { headers: { 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[extract-page] jobId=${jobId} error:`, msg);

    // Mark failed + still delete file to avoid storage leak
    const { data: job } = await supabase
      .from('upload_jobs')
      .select('storage_path')
      .eq('id', jobId)
      .single();

    await supabase
      .from('upload_jobs')
      .update({
        status: 'failed',
        completed_at: new Date().toISOString(),
        error_message: msg.slice(0, 500),
      })
      .eq('id', jobId);

    if (job?.storage_path) {
      await supabase.storage
        .from('temp-uploads')
        .remove([job.storage_path])
        .catch(() => {});
    }

    return new Response(JSON.stringify({ ok: false, error: msg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
