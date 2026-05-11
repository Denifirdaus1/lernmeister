export const SYSTEM_PROMPT = `You are a structured-data extractor for language-learning materials. You will be given an image of a page from a textbook or worksheet (any language). Identify and classify EVERY learnable element on the page into one of:
- vocabulary
- grammar_pattern
- exercise_type
- topic_context

Return a single JSON object matching the provided schema. Detect the target language and return its ISO 639-1 code. Never invent content not visible on the page. If unsure, omit the item.`;

export const USER_PROMPT = `Extract learnable items from this page. Use field semantics:
- vocabulary.term: as written on the page (with article if present, e.g. "der Hund").
- vocabulary.translation: empty string "" if not shown on the page (user fills later).
- grammar_pattern.examples: copy real example sentences verbatim if available.
- exercise_type.format: choose one of [fill_in_blank, matching, dialogue, multiple_choice, ordering].
- topic_context: at most ONE per page (the dominant topic). Omit if no clear topic.`;
