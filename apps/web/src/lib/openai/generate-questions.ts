import 'server-only';
import OpenAI from 'openai';
import { z } from 'zod';
import { env } from '@/lib/env.server';

export const QUESTION_TYPES = [
  'multiple_choice',
  'fill_in_blank',
  'translation_l1_to_tl',
  'translation_tl_to_l1',
  'sentence_construction',
] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number];

export const generatedQuestionSchema = z.object({
  type: z.enum(QUESTION_TYPES),
  prompt: z.string(),
  options: z.array(z.string()),
  correct_answer: z.string(),
  knowledge_item_id: z.string(),
  ai_explanation: z.string(),
});

export type GeneratedQuestion = z.infer<typeof generatedQuestionSchema>;

const BATCH_JSON_SCHEMA = {
  type: 'object',
  required: ['questions'],
  additionalProperties: false,
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        required: [
          'type',
          'prompt',
          'options',
          'correct_answer',
          'knowledge_item_id',
          'ai_explanation',
        ],
        additionalProperties: false,
        properties: {
          type: {
            type: 'string',
            enum: [
              'multiple_choice',
              'fill_in_blank',
              'translation_l1_to_tl',
              'translation_tl_to_l1',
              'sentence_construction',
            ],
          },
          prompt: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correct_answer: { type: 'string' },
          knowledge_item_id: { type: 'string' },
          ai_explanation: { type: 'string' },
        },
      },
    },
  },
} as const;

export type GenerateQuestionsInput = {
  items: Array<{
    id: string;
    item_type: string;
    content: Record<string, unknown>;
  }>;
  excludedItemIds: string[];
  nativeLanguage: string;
  targetLanguage: string;
  enabledTypes: Record<string, boolean>;
  difficulty: string;
  count: number;
};

export async function generateQuestions(
  input: GenerateQuestionsInput,
): Promise<GeneratedQuestion[]> {
  if (!env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

  const availableItems = input.items.filter(
    (item) => !input.excludedItemIds.includes(item.id),
  );

  if (availableItems.length === 0) return [];

  const enabledTypesList = Object.entries(input.enabledTypes)
    .filter(([, v]) => v)
    .map(([k]) => k);

  const explanationLang =
    input.nativeLanguage === 'id' ? 'Bahasa Indonesia' : 'English';

  const systemPrompt = `You are a language learning quiz generator.
Target language: ${input.targetLanguage}. Student native language: ${input.nativeLanguage}.
Enabled question types: ${enabledTypesList.join(', ')}.
Difficulty: ${input.difficulty === 'challenging' ? 'challenging — use less common forms and subtle distinctions' : 'standard — common vocabulary and clear distinctions'}.

Rules:
- Use ONLY the provided knowledge items as content source.
- Each question MUST reference exactly one valid knowledge_item_id from the provided list.
- multiple_choice and fill_in_blank: provide exactly 4 options, one correct.
- sentence_construction: provide 5-8 word/phrase chips; correct answer words + 1-2 distractors, shuffled.
- translation_l1_to_tl and translation_tl_to_l1: options may be empty (free input).
- ai_explanation: exactly 1 sentence in ${explanationLang}.
- Never use the same knowledge_item_id twice.`;

  const count = Math.min(input.count, availableItems.length);
  const userContent = `Knowledge items (use ONLY these IDs):\n${JSON.stringify(
    availableItems.map((i) => ({ id: i.id, type: i.item_type, content: i.content })),
  )}\n\nGenerate exactly ${count} questions.`;

  const response = await client.chat.completions.create({
    model: env.OPENAI_MODEL,
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'question_batch',
        strict: true,
        schema: BATCH_JSON_SCHEMA,
      },
    } as Parameters<typeof client.chat.completions.create>[0]['response_format'],
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error('Empty response from OpenAI');

  const parsed = z
    .object({ questions: z.array(generatedQuestionSchema) })
    .safeParse(JSON.parse(raw));

  if (!parsed.success) {
    throw new Error(`Invalid question batch from AI: ${parsed.error.message}`);
  }

  // Defensive dedup: drop questions with unknown or repeated item IDs
  const validIds = new Set(availableItems.map((i) => i.id));
  const seen = new Set<string>();

  return parsed.data.questions.filter((q) => {
    if (!validIds.has(q.knowledge_item_id)) return false;
    if (seen.has(q.knowledge_item_id)) return false;
    seen.add(q.knowledge_item_id);
    return true;
  });
}
