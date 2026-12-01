import React, { useRef, useState } from 'react';
import JSZip from 'jszip';
import { CheckCircle2, Download, FolderArchive, Loader2, UploadCloud, AlertTriangle } from 'lucide-react';
import { squeezePDFToTargetKB } from '../utils/sizeSqueezer';
import { downloadBlob } from '../utils/pdfEngine';
import { trackDownload, trackPdfProcess, trackToolUsage } from '../utils/analytics';

interface ExamPreset {
  id: string;
  label: string;
  minKB: number;
  maxKB: number;
  targetKB: number;
}

const EXAM_PRESETS: ExamPreset[] = [
  { id: 'UPSC_OTR', label: 'UPSC OTR (20-200 KB -> 195 KB)', minKB: 20, maxKB: 200, targetKB: 195 },
  { id: 'SSC_CGL', label: 'SSC CGL / IBPS (<= 50 KB -> 48 KB)', minKB: 1, maxKB: 50, targetKB: 48 },
  { id: 'NEET_UG', label: 'NTA NEET UG (50-200 KB -> 180 KB)', minKB: 50, maxKB: 200, targetKB: 180 },
  { id: 'GATE_GOAPS', label: 'IIT GATE GOAPS (10-200 KB -> 190 KB)', minKB: 10, maxKB: 200, targetKB: 190 },
];

interface BatchItemResult {
  originalName: string;
  cleanName: string;
  originalKB: number;
  compressedKB: number;
  compliant: boolean;
  bytes: Uint8Array;
}

export const ExamKitBatch: React.FC = () => {
  const [presetId, setPresetId] = useState<string>('UPSC_OTR');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [results, setResults] = useState<BatchItemResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activePreset = EXAM_PRESETS.find((p) => p.id === presetId) || EXAM_PRESETS[0];

  const handleBatchFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setIsProcessing(true);
    setResults([]);
    trackToolUsage(`ExamKitBatch_${activePreset.id}`);

    const pdfFiles = Array.from(files).filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
    if (pdfFiles.length === 0) {
      setError('Please select one or more PDF files.');
      setIsProcessing(false);
      return;
    }

    const processed: BatchItemResult[] = [];
    try {
      for (let i = 0; i < pdfFiles.length; i++) {
        const file = pdfFiles[i];
        setProgressText(`Compressing ${i + 1}/${pdfFiles.length} in browser RAM...`);
        const buf = await file.arrayBuffer();
        const res = await squeezePDFToTargetKB(buf, activePreset.targetKB);
        const cleanBase = file.name.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]+/g, '_');
        const cleanName = `${cleanBase}_${activePreset.id}_${Math.round(res.compressedSizeKB)}KB.pdf`;
        const compliant = res.compressedSizeKB >= activePreset.minKB && res.compressedSizeKB <= activePreset.maxKB;

        trackPdfProcess(`ExamKitBatch_${activePreset.id}`, buf.byteLength, res.compressedBytes.byteLength);

        processed.push({
          originalName: file.name,
          cleanName,
          originalKB: res.originalSizeKB,
          compressedKB: res.compressedSizeKB,
          compliant,
          bytes: res.compressedBytes,
        });
      }
      setResults(processed);
    } catch (err: any) {
      setError(err?.message || 'Failed to process batch PDF files.');
    } finally {
      setIsProcessing(false);
      setProgressText('');
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDownloadZip = async () => {
    if (results.length === 0) return;
    const zip = new JSZip();
    results.forEach((item) => {
      zip.file(item.cleanName, item.bytes);
    });
    const zipBytes = await zip.generateAsync({ type: 'uint8array' });
    downloadBlob(zipBytes, `PDFCraft_${activePreset.id}_Exam_Kit.zip`);
    trackDownload(`ExamKitBatch_ZIP_${activePreset.id}`);
  };

  return (
    <div className="border border-line bg-bg-raised p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="hud-label text-app-ink">EXAM DOCUMENT KIT — BATCH ZIP PROCESSOR</p>
          <p className="font-sans text-xs text-muted mt-0.5">
            Drop multiple certificates (10th Pass, Caste/EWS, Degree, ID), squeeze each into portal bounds, and download one compliant ZIP.
          </p>
        </div>
        <span className="font-mono text-[10px] text-faint">0 KB UPLOADED · BATCH MODE</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line">
        {EXAM_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPresetId(p.id)}
            className={`p-3 text-left font-mono text-[11px] transition-colors cursor-pointer min-h-[44px] ${
              presetId === p.id
                ? 'bg-invert-bg text-invert-fg font-bold'
                : 'bg-bg text-muted hover:text-ink-strong'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          onChange={(e) => handleBatchFiles(e.target.files)}
          className="hidden"
        />
        <button
          type="button"
          disabled={isProcessing}
          onClick={() => inputRef.current?.click()}
          className="h-11 px-5 bg-bg border border-line-strong hover:border-app text-ink-strong font-mono text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
        >
          {isProcessing ? <Loader2 className="w-4 h-4 animate-spin text-app-ink" /> : <UploadCloud className="w-4 h-4 text-app-ink" />}
          <span>{isProcessing ? progressText || 'Processing...' : 'Select Multiple Exam PDFs'}</span>
        </button>

        {results.length > 0 && (
          <button
            type="button"
            onClick={handleDownloadZip}
            className="h-11 px-5 bg-invert-bg text-invert-fg font-mono text-xs font-bold uppercase tracking-[0.08em] hover:opacity-85 transition-opacity inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
          >
            <FolderArchive className="w-4 h-4" />
            <span>Download Compliant ZIP ({results.length} PDFs)</span>
            <Download className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {error && (
        <p className="font-mono text-xs text-danger border border-danger/30 bg-bg p-3">{error}</p>
      )}

      {results.length > 0 && (
        <div className="border border-line bg-bg divide-y divide-line">
          {results.map((item, idx) => (
            <div key={idx} className="p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="min-w-0">
                <p className="font-bold text-ink-strong truncate">{item.cleanName}</p>
                <p className="text-[11px] text-muted">
                  {item.originalKB} KB -&gt; {item.compressedKB} KB
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold border ${
                  item.compliant
                    ? 'border-app/40 text-app-ink bg-bg-raised'
                    : 'border-danger/40 text-danger bg-bg-raised'
                }`}
              >
                {item.compliant ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                {item.compliant ? `${activePreset.id} PASS` : `CHECK BOUNDS`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
