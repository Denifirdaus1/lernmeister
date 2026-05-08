import { describe, expect, it } from 'vitest';
import { iso639Schema, nativeLanguageSchema, sessionDurationSchema, uuidSchema } from './zod';

describe('zod schemas', () => {
  describe('uuidSchema', () => {
    it('accepts valid UUID', () => {
      expect(uuidSchema.safeParse('123e4567-e89b-12d3-a456-426614174000').success).toBe(true);
    });

    it('rejects non-UUID', () => {
      expect(uuidSchema.safeParse('not-a-uuid').success).toBe(false);
    });
  });

  describe('iso639Schema', () => {
    it.each(['de', 'en', 'id', 'jv'])('accepts %s', (code) => {
      expect(iso639Schema.safeParse(code).success).toBe(true);
    });

    it.each(['DE', 'eng', '12', ''])('rejects %s', (code) => {
      expect(iso639Schema.safeParse(code).success).toBe(false);
    });
  });

  describe('nativeLanguageSchema', () => {
    it('accepts supported languages', () => {
      expect(nativeLanguageSchema.safeParse('id').success).toBe(true);
    });

    it('rejects unsupported language', () => {
      expect(nativeLanguageSchema.safeParse('de').success).toBe(false);
    });
  });

  describe('sessionDurationSchema', () => {
    it.each([10, 30, 60])('accepts %d', (n) => {
      expect(sessionDurationSchema.safeParse(n).success).toBe(true);
    });

    it.each([9, 61, -5, 30.5])('rejects %d', (n) => {
      expect(sessionDurationSchema.safeParse(n).success).toBe(false);
    });
  });
});
