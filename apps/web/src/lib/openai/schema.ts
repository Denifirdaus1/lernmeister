import { z } from 'zod';

/**
 * Zod schema that matches what GPT-5 must produce.
 *
 * Each named section maps to one or more rows in `knowledge_items`:
 *   vocabulary[i]       → item_type = 'vocabulary'
 *   grammar_patterns[i] → item_type = 'grammar_pattern'
 *   exercise_types[i]   → item_type = 'exercise_type'
 *   topic_context       → item_type = 'topic_context'  (≤1 per page)
 *
 * The JSON schema object exported below is sent to OpenAI as
 * `response_format.json_schema.schema` for strict structured output.
 */
export const extractionResultSchema = z.object({
  target_language: z
    .string()
    .regex(/^[a-z]{2}$/, 'Must be a 2-letter ISO 639-1 code'),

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
          .array(
            z.object({
              sentence: z.string(),
              translation: z.string().nullable().optional(),
            }),
          )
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

export type ExtractionResult = z.infer<typeof extractionResultSchema>;

/**
 * Minimal JSON Schema object (OpenAI `strict` mode subset) derived from
 * the Zod schema above. Sent verbatim as `response_format.json_schema.schema`.
 */
export const OPENAI_JSON_SCHEMA = {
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
            enum: [
              'fill_in_blank',
              'matching',
              'dialogue',
              'multiple_choice',
              'ordering',
            ],
          },
          description: { type: 'string' },
          page_hint: { type: ['string', 'null'] },
        },
      },
    },
  },
} as const;
