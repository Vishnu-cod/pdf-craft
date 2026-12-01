import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export interface ExamLimitRow {
  exam: string;
  portal: string;
  sizeRange: string;
  recommendedTargetKB: number;
  rejectionFix: string;
}

export const EXAM_LIMITS_2026: ExamLimitRow[] = [
  {
    exam: 'UPSC Civil Services / OTR',
    portal: 'upsconline.nic.in',
    sizeRange: '20 KB - 200 KB',
    recommendedTargetKB: 195,
    rejectionFix: 'Files < 20 KB or > 200 KB fail OTR check. Use 195 KB preset.',
  },
  {
    exam: 'UPSC Caste / EWS Certificate',
    portal: 'upsconline.nic.in',
    sizeRange: '20 KB - 200 KB',
    recommendedTargetKB: 195,
    rejectionFix: 'Preserve gazetted seal & QR clarity at 150-195 KB.',
  },
  {
    exam: 'SSC CGL / CHSL / MTS',
    portal: 'ssc.gov.in',
    sizeRange: '<= 50 KB',
    recommendedTargetKB: 48,
    rejectionFix: 'Set 48 KB target so metadata overhead never crosses 50 KB.',
  },
  {
    exam: 'IIT GATE GOAPS',
    portal: 'goaps.iit*.ac.in',
    sizeRange: '10 KB - 200 KB',
    recommendedTargetKB: 190,
    rejectionFix: 'Category & PwD PDFs stay sharp at 150-190 KB.',
  },
  {
    exam: 'NTA NEET UG',
    portal: 'exams.nta.ac.in',
    sizeRange: '50 KB - 200 KB',
    recommendedTargetKB: 180,
    rejectionFix: 'Keep Class 10 & category PDFs strictly >= 50 KB and <= 200 KB.',
  },
  {
    exam: 'IBPS PO / Clerk / SBI',
    portal: 'ibpsonline.ibps.in',
    sizeRange: '<= 50 KB (Docs/Thumb)',
    recommendedTargetKB: 48,
    rejectionFix: 'Use 48 KB ceiling for declarations, thumb & category PDFs.',
  },
  {
    exam: 'Passport Seva / DigiLocker KYC',
    portal: 'passportindia.gov.in',
    sizeRange: '<= 100 KB - 200 KB',
    recommendedTargetKB: 95,
    rejectionFix: 'Mask first 8 Aadhaar digits offline before 95 KB squeeze.',
  },
];

/**
 * Generate a printable A4 2026 Indian Exam PDF Size Cheat Sheet in browser memory.
 */
export async function generateExamCheatSheetPdf(): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const dark = rgb(0.1, 0.1, 0.12);
  const muted = rgb(0.4, 0.42, 0.46);
  const accent = rgb(0.95, 0.23, 0.38);
  const line = rgb(0.85, 0.86, 0.88);
  const bgHeader = rgb(0.96, 0.96, 0.97);

  let y = 795;

  page.drawText('PDFCRAFT — 2026 INDIAN GOVERNMENT EXAM PDF SIZE CHEAT SHEET', {
    x: 40,
    y,
    size: 13,
    font: fontBold,
    color: accent,
  });
  y -= 18;
  page.drawText('Free Offline Browser Compressor & Aadhaar Masker: https://usepdfcraft.xyz/upsc-pdf-compressor', {
    x: 40,
    y,
    size: 9,
    font: fontRegular,
    color: muted,
  });
  y -= 24;

  // Table header
  page.drawRectangle({ x: 40, y: y - 6, width: 515, height: 22, color: bgHeader, borderColor: line, borderWidth: 1 });
  page.drawText('EXAM / PORTAL', { x: 48, y: y + 1, size: 8.5, font: fontBold, color: dark });
  page.drawText('VALID RANGE', { x: 205, y: y + 1, size: 8.5, font: fontBold, color: dark });
  page.drawText('SAFE TARGET', { x: 295, y: y + 1, size: 8.5, font: fontBold, color: dark });
  page.drawText('REJECTION FIX TIP', { x: 370, y: y + 1, size: 8.5, font: fontBold, color: dark });
  y -= 28;

  for (const row of EXAM_LIMITS_2026) {
    page.drawRectangle({ x: 40, y: y - 34, width: 515, height: 48, borderColor: line, borderWidth: 0.75 });
    page.drawText(row.exam, { x: 48, y: y, size: 9, font: fontBold, color: dark });
    page.drawText(row.portal, { x: 48, y: y - 13, size: 8, font: fontRegular, color: muted });
    page.drawText(row.sizeRange, { x: 205, y: y, size: 8.5, font: fontBold, color: accent });
    page.drawText(`${row.recommendedTargetKB} KB`, { x: 295, y: y, size: 8.5, font: fontBold, color: dark });

    // Wrap rejection tip cleanly into two lines if needed
    const tip = row.rejectionFix;
    const splitIdx = tip.length > 36 ? tip.lastIndexOf(' ', 36) : -1;
    if (splitIdx > 0) {
      page.drawText(tip.slice(0, splitIdx), { x: 370, y: y, size: 8, font: fontRegular, color: dark });
      page.drawText(tip.slice(splitIdx + 1), { x: 370, y: y - 12, size: 8, font: fontRegular, color: dark });
    } else {
      page.drawText(tip, { x: 370, y: y, size: 8, font: fontRegular, color: dark });
    }
    y -= 54;
  }

  y -= 16;
  page.drawText('Quick Checklist Before Portal Upload:', { x: 40, y, size: 10.5, font: fontBold, color: dark });
  y -= 16;
  const tips = [
    '1. Never go below the minimum KB floor (UPSC 20 KB, NEET 50 KB) or portals reject as blank/corrupt.',
    '2. For Aadhaar KYC uploads, mask the first 8 digits offline at https://usepdfcraft.xyz/mask-aadhaar.',
    '3. Keep gazetted officer stamps and QR codes readable at 150-195 KB instead of crushing to 20 KB.',
    '4. 100% Zero-Upload: PDFCraft processes every file in your browser RAM with 0 server uploads.',
  ];
  for (const t of tips) {
    page.drawText(t, { x: 40, y, size: 8.5, font: fontRegular, color: muted });
    y -= 14;
  }

  return pdfDoc.save();
}
