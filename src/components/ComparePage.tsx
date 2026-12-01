import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  DollarSign,
  Gauge,
  Info,
  Scale,
  ShieldCheck,
  UploadCloud,
  Users,
  XCircle,
} from 'lucide-react';
import { COMPARISONS, CompetitorId } from './ComparisonModal';

interface ComparePageProps {
  competitorId: CompetitorId;
  onSelectCompetitor: (id: CompetitorId) => void;
  onBackHome: () => void;
}

const NETWORK_PROFILES = [
  { id: '4g-rural', label: 'Mobile 4G (5 Mbps)', mbps: 5 },
  { id: 'wifi-std', label: 'Broadband / 4G+ (25 Mbps)', mbps: 25 },
  { id: 'fiber', label: 'Fiber (100 Mbps)', mbps: 100 },
];

const INR_PER_USD = 84;

export const ComparePage: React.FC<ComparePageProps> = ({
  competitorId,
  onSelectCompetitor,
  onBackHome,
}) => {
  const [fileSizeMB, setFileSizeMB] = useState<number>(12);
  const [networkId, setNetworkId] = useState<string>('4g-rural');
  const [teamSeats, setTeamSeats] = useState<number>(5);

  const comp = COMPARISONS[competitorId];

  const speedMetrics = useMemo(() => {
    const profile = NETWORK_PROFILES.find((p) => p.id === networkId) || NETWORK_PROFILES[0];
    // Upload + Download bytes (8 bits/byte) + ~1.8s TLS/queue overhead on remote server
    const bits = fileSizeMB * 8;
    const uploadSec = bits / Math.max(profile.mbps * 0.65, 1); // typical asymmetric upload
    const downloadSec = bits / profile.mbps;
    const cloudTotalSec = uploadSec + downloadSec + 1.8;
    // Local RAM copy + WASM init (~40ms - 180ms for 12MB)
    const localWasmMs = Math.round(35 + fileSizeMB * 8);
    return {
      profile,
      uploadSec: uploadSec.toFixed(1),
      downloadSec: downloadSec.toFixed(1),
      cloudTotalSec: cloudTotalSec.toFixed(1),
      localWasmMs,
      speedupRatio: Math.max(1, Math.round((cloudTotalSec * 1000) / localWasmMs)),
    };
  }, [fileSizeMB, networkId]);

  const savingsMetrics = useMemo(() => {
    const annualUSD = Math.round(comp.annualPriceUSD * teamSeats);
    const threeYearUSD = annualUSD * 3;
    const annualINR = Math.round(annualUSD * INR_PER_USD);
    return {
      annualUSD,
      threeYearUSD,
      annualINR,
      adobeAnnualUSD: Math.round(COMPARISONS.adobe.annualPriceUSD * teamSeats),
    };
  }, [comp.annualPriceUSD, teamSeats]);

  return (
    <div className="max-w-[1280px] mx-auto w-full border-x border-line bg-bg">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-line bg-bg-raised px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBackHome}
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-muted hover:text-ink-strong transition-colors min-h-[44px] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>← Return Home</span>
        </button>
        <div className="flex items-center gap-2 hud-label text-app-ink">
          <Scale className="w-3.5 h-3.5" />
          <span>ARCHITECTURAL BENCHMARK · 0KB UPLOADED</span>
        </div>
      </div>

      {/* Hero Header */}
      <header className="px-4 sm:px-8 py-8 sm:py-10 border-b border-line space-y-4">
        <p className="hud-label text-app-ink">IN-BROWSER WEBASSEMBLY VS CLOUD SAAS</p>
        <h1 className="font-display text-3xl sm:text-5xl text-ink-strong tracking-tight leading-tight">
          PDFCraft <span className="text-muted">vs</span> {comp.name}
        </h1>
        <p className="font-sans text-sm sm:text-base text-muted max-w-3xl leading-relaxed">
          {comp.tagline}. Test exact upload latency vs 0ms browser memory execution and estimate annual team subscription savings below.
        </p>

        {/* Competitor Switcher Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-line border border-line max-w-2xl pt-0">
          {(['ilovepdf', 'smallpdf', 'adobe'] as CompetitorId[]).map((id) => {
            const label =
              id === 'ilovepdf' ? 'vs iLovePDF' : id === 'smallpdf' ? 'vs Smallpdf' : 'vs Adobe Acrobat';
            const active = competitorId === id;
            return (
              <a
                key={id}
                href={`/compare/pdfcraft-vs-${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCompetitor(id);
                }}
                className={`py-3 px-4 hud-label transition-colors text-center min-h-[44px] flex items-center justify-center ${
                  active
                    ? 'bg-invert-bg text-invert-fg font-bold'
                    : 'bg-bg-raised text-muted hover:text-ink-strong hover:bg-bg'
                }`}
              >
                {label}
              </a>
            );
          })}
        </div>
      </header>

      {/* Interactive Calculators Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-line border-b border-line">
        {/* Calculator 1: Cloud Upload vs 0ms Browser RAM */}
        <div className="bg-bg p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 hud-label text-app-ink mb-1">
                <Gauge className="w-3.5 h-3.5" />
                <span>CLOUD UPLOAD VS 0MS BROWSER RAM</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl text-ink-strong">
                Latency &amp; Data Exposure Calculator
              </h2>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between font-mono text-xs mb-2">
                <span className="text-muted">PDF File Size</span>
                <span className="text-ink-strong font-bold">{fileSizeMB} MB</span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={fileSizeMB}
                onChange={(e) => setFileSizeMB(Number(e.target.value))}
                aria-label="PDF file size in megabytes"
                className="w-full accent-app cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-faint mt-1">
                <span>1 MB (Exam Form)</span>
                <span>50 MB</span>
                <span>100 MB (Scanned Pack)</span>
              </div>
            </div>

            <div>
              <p className="font-mono text-xs text-muted mb-2">Connection Speed</p>
              <div className="grid grid-cols-3 gap-px bg-line border border-line">
                {NETWORK_PROFILES.map((net) => (
                  <button
                    key={net.id}
                    type="button"
                    onClick={() => setNetworkId(net.id)}
                    className={`py-2.5 px-2 font-mono text-[11px] transition-colors cursor-pointer min-h-[44px] ${
                      networkId === net.id
                        ? 'bg-invert-bg text-invert-fg font-bold'
                        : 'bg-bg-raised text-muted hover:text-ink'
                    }`}
                  >
                    {net.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-line border border-line">
            <div className="bg-bg-raised p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 hud-label text-app-ink">
                <Cpu className="w-3.5 h-3.5" />
                <span>PDFCraft (Local RAM)</span>
              </div>
              <p className="font-mono text-2xl font-bold text-ink-strong">
                0 ms <span className="text-xs font-normal text-muted">network</span>
              </p>
              <p className="font-mono text-[11px] text-muted">
                ~{speedMetrics.localWasmMs} ms local WASM · <strong>0 B uploaded</strong>
              </p>
            </div>
            <div className="bg-bg p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 hud-label text-danger">
                <UploadCloud className="w-3.5 h-3.5" />
                <span>{comp.name} (Cloud)</span>
              </div>
              <p className="font-mono text-2xl font-bold text-ink-strong">
                ~{speedMetrics.cloudTotalSec} s
              </p>
              <p className="font-mono text-[11px] text-muted">
                {speedMetrics.uploadSec}s up + 1.8s queue + {speedMetrics.downloadSec}s down ·{' '}
                <strong>{fileSizeMB} MB transmitted</strong>
              </p>
            </div>
          </div>

          <p className="font-mono text-xs text-app-ink bg-bg-raised border border-line p-3">
            Result: PDFCraft completes in local device memory ~{speedMetrics.speedupRatio}x faster with zero bytes sent to third-party servers.
          </p>
        </div>

        {/* Calculator 2: $0 vs $239/yr Team Savings Estimator */}
        <div className="bg-bg p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center gap-2 hud-label text-app-ink mb-1">
              <DollarSign className="w-3.5 h-3.5" />
              <span>$0 VS ${comp.annualPriceUSD}/YR SAVINGS ESTIMATOR</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl text-ink-strong">
              Annual Team License Savings
            </h2>
          </div>

          <div>
            <div className="flex items-center justify-between font-mono text-xs mb-2">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <Users className="w-3.5 h-3.5" />
                Team / Office Seats
              </span>
              <span className="text-ink-strong font-bold">
                {teamSeats} {teamSeats === 1 ? 'User' : 'Users'}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={50}
              value={teamSeats}
              onChange={(e) => setTeamSeats(Number(e.target.value))}
              aria-label="Number of team seats"
              className="w-full accent-app cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-faint mt-1">
              <span>1 (Solo Student)</span>
              <span>25 Seats</span>
              <span>50 Seats (Dept)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-line border border-line">
            <div className="bg-bg-raised p-4 space-y-1">
              <p className="hud-label text-app-ink">1-Year Savings vs {comp.name}</p>
              <p className="font-mono text-2xl font-bold text-ink-strong">
                ${savingsMetrics.annualUSD.toLocaleString()} / yr
              </p>
              <p className="font-mono text-[11px] text-muted">
                ≈ ₹{savingsMetrics.annualINR.toLocaleString('en-IN')} saved every year
              </p>
            </div>
            <div className="bg-bg p-4 space-y-1">
              <p className="hud-label text-muted">3-Year Savings ({teamSeats} seats)</p>
              <p className="font-mono text-2xl font-bold text-ink-strong">
                ${savingsMetrics.threeYearUSD.toLocaleString()}
              </p>
              <p className="font-mono text-[11px] text-muted">
                vs Adobe Acrobat (${savingsMetrics.adobeAnnualUSD.toLocaleString()}/yr)
              </p>
            </div>
          </div>

          <div className="border border-line bg-bg-raised p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold text-ink-strong">PDFCraft License Cost</p>
              <p className="font-sans text-xs text-muted">GNU AGPL-3.0 Open Source · Unlimited tasks &amp; seats</p>
            </div>
            <span className="font-mono text-lg font-bold text-app-ink shrink-0">$0 / ₹0</span>
          </div>
        </div>
      </section>

      {/* Feature-by-Feature Spec Matrix */}
      <section className="p-6 sm:p-8 border-b border-line space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl sm:text-2xl text-ink-strong">
            Feature &amp; Privacy Specification Matrix
          </h2>
          <span className="hud-label text-muted">{comp.architecture}</span>
        </div>

        <div className="border border-line overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-bg-raised border-b border-line hud-label text-muted">
                <th className="p-4 w-1/3">Capability</th>
                <th className="p-4 w-1/3 text-app-ink">PDFCraft (100% Local)</th>
                <th className="p-4 w-1/3">{comp.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {comp.specs.map((spec, i) => (
                <tr key={i} className="hover:bg-bg-raised transition-colors">
                  <td className="p-4 font-medium text-ink-strong">{spec.feature}</td>
                  <td className="p-4 text-ink">
                    <div className="flex items-start gap-2">
                      {spec.pdfcraftGood ? (
                        <CheckCircle2 className="w-4 h-4 text-app-ink shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                      )}
                      <span>{spec.pdfcraft}</span>
                    </div>
                  </td>
                  <td className="p-4 text-muted">
                    <div className="flex items-start gap-2">
                      {spec.competitorGood ? (
                        <CheckCircle2 className="w-4 h-4 text-ink shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                      )}
                      <span>{spec.competitor}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Verdict Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-line border border-line">
          <div className="p-5 bg-bg-raised text-xs space-y-2">
            <div className="flex items-center gap-2 hud-label text-app-ink">
              <ShieldCheck className="w-4 h-4" />
              <span>Choose PDFCraft If</span>
            </div>
            <p className="text-ink leading-relaxed">{comp.verdict.choosePdfcraft}</p>
          </div>
          <div className="p-5 bg-bg text-xs space-y-2">
            <div className="flex items-center gap-2 hud-label text-muted">
              <Info className="w-4 h-4" />
              <span>Choose {comp.name} If</span>
            </div>
            <p className="text-muted leading-relaxed">{comp.verdict.chooseCompetitor}</p>
          </div>
        </div>
      </section>

      {/* Try PDFCraft Offline Tools */}
      <section className="p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl text-ink-strong">
            Try PDFCraft Free — Zero Account Required
          </h2>
          <span className="hud-label text-faint">DIRECT TOOL LAUNCH</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line">
          <a
            href="/upsc-pdf-compressor"
            className="p-4 bg-bg-raised hover:bg-bg transition-colors min-h-[44px] flex flex-col justify-between gap-2"
          >
            <span className="font-mono text-xs font-bold text-ink-strong flex items-center justify-between">
              UPSC PDF Compressor <ArrowRight className="w-3.5 h-3.5 text-app-ink" />
            </span>
            <span className="font-sans text-[11px] text-muted">20–200 KB OTR compliance + merge marksheets offline.</span>
          </a>
          <a
            href="/compress-pdf-200kb"
            className="p-4 bg-bg-raised hover:bg-bg transition-colors min-h-[44px] flex flex-col justify-between gap-2"
          >
            <span className="font-mono text-xs font-bold text-ink-strong flex items-center justify-between">
              Compress Under 200 KB <ArrowRight className="w-3.5 h-3.5 text-app-ink" />
            </span>
            <span className="font-sans text-[11px] text-muted">Strict KB ceiling + 2026 Indian Exam Cheat Sheet.</span>
          </a>
          <a
            href="/mask-aadhaar"
            className="p-4 bg-bg-raised hover:bg-bg transition-colors min-h-[44px] flex flex-col justify-between gap-2"
          >
            <span className="font-mono text-xs font-bold text-ink-strong flex items-center justify-between">
              Mask Aadhaar Offline <ArrowRight className="w-3.5 h-3.5 text-app-ink" />
            </span>
            <span className="font-sans text-[11px] text-muted">Irreversible raster redaction + cryptographic audit receipt.</span>
          </a>
          <a
            href="/sign-pdf-no-account"
            className="p-4 bg-bg-raised hover:bg-bg transition-colors min-h-[44px] flex flex-col justify-between gap-2"
          >
            <span className="font-mono text-xs font-bold text-ink-strong flex items-center justify-between">
              Sign PDF (No Account) <ArrowRight className="w-3.5 h-3.5 text-app-ink" />
            </span>
            <span className="font-sans text-[11px] text-muted">Draw or type vector signatures with zero email gates.</span>
          </a>
        </div>
      </section>
    </div>
  );
};
