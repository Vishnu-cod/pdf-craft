import { describe, it, expect } from 'vitest';
import { EXAM_LIMITS_2026, generateExamCheatSheetPdf } from './examCheatSheetPdf';

describe('2026 Exam PDF Size Cheat Sheet Generator', () => {
  it('generates a valid non-empty PDF covering all 7 Indian exam & KYC portals', async () => {
    expect(EXAM_LIMITS_2026.length).toBeGreaterThanOrEqual(7);
    const bytes = await generateExamCheatSheetPdf();
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.byteLength).toBeGreaterThan(1000);
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe('%PDF-');
  });
});
