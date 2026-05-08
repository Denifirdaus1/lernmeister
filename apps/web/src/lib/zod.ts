import { z } from 'zod';

/** UUID v4 schema. */
export const uuidSchema = z.string().uuid();

/** ISO 639-1 language code (2 lowercase letters). */
export const iso639Schema = z.string().regex(/^[a-z]{2}$/, 'Must be a 2-letter ISO 639-1 code');

/** Native language supported by the app (expand as needed). */
export const nativeLanguageSchema = z.enum(['id', 'en', 'jv']);

/** Session duration in minutes (10–60). */
export const sessionDurationSchema = z.number().int().min(10).max(60);
