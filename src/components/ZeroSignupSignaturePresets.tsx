import React, { useState } from 'react';
import { Calendar, CheckCircle2, PenTool, QrCode } from 'lucide-react';

const INK_PRESETS = [
  { id: 'blue', label: 'Ballpoint Blue', color: '#1d4ed8', fontStyle: 'italic', sample: 'Vishnu S.' },
  { id: 'black', label: 'Fountain Black', color: '#0f172a', fontStyle: 'italic', sample: 'Vishnu S.' },
  { id: 'slate', label: 'Executive Slate', color: '#334155', fontStyle: 'normal', sample: 'V. Starks' },
];

export const ZeroSignupSignaturePresets: React.FC = () => {
  const [selectedInk, setSelectedInk] = useState<string>('blue');
  const [includeDateStamp, setIncludeDateStamp] = useState<boolean>(true);
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const activePreset = INK_PRESETS.find((p) => p.id === selectedInk) || INK_PRESETS[0];

  return (
    <div className="border border-line bg-bg-raised p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 hud-label text-app-ink">
          <PenTool className="w-3.5 h-3.5" />
          <span>ZERO-SIGNUP SIGNATURE PRESETS</span>
        </div>
        <span className="font-mono text-[10px] text-faint">0 ACCOUNT · 0 EMAIL GATE</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-line border border-line">
        {INK_PRESETS.map((preset) => {
          const isSelected = selectedInk === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelectedInk(preset.id)}
              className={`p-3 text-left transition-colors cursor-pointer min-h-[64px] flex flex-col justify-between ${
                isSelected ? 'bg-bg border-l-2 border-l-app' : 'bg-bg-raised hover:bg-bg'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-ink-strong">{preset.label}</span>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-app-ink shrink-0" />}
              </div>
              <span
                className="text-xl tracking-wide pt-1"
                style={{
                  color: preset.color,
                  fontFamily: 'Georgia, Cambria, serif',
                  fontStyle: preset.fontStyle,
                }}
              >
                {preset.sample}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-line border border-line text-xs">
        <button
          type="button"
          onClick={() => setIncludeDateStamp((prev) => !prev)}
          className="p-3 bg-bg hover:bg-bg-raised transition-colors flex items-center justify-between gap-2 cursor-pointer min-h-[44px]"
        >
          <span className="inline-flex items-center gap-2 font-mono text-ink-strong">
            <Calendar className="w-3.5 h-3.5 text-app-ink" />
            <span>Auto Date Stamp ({todayLabel})</span>
          </span>
          <span className={`font-mono text-[10px] font-bold ${includeDateStamp ? 'text-app-ink' : 'text-muted'}`}>
            {includeDateStamp ? 'ENABLED' : 'OFF'}
          </span>
        </button>

        <div className="p-3 bg-bg flex items-center gap-2.5 min-h-[44px]">
          <QrCode className="w-4 h-4 text-app-ink shrink-0" />
          <span className="font-sans text-[11px] text-muted">
            <strong className="text-ink-strong">QR Smartphone Touch-Pad:</strong> Scan QR inside editor to draw with your finger on mobile (P2P WebRTC).
          </span>
        </div>
      </div>

      <p className="font-mono text-[11px] text-muted">
        Selected ink: <strong className="text-ink-strong">{activePreset.label}</strong>
        {includeDateStamp ? ` + Date Stamp (${todayLabel})` : ''} — drop any PDF below to place &amp; download instantly.
      </p>
    </div>
  );
};
