import React, { useMemo, useState } from 'react';
import {
  HardDrive,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal,
  Lock,
} from 'lucide-react';
import { Language } from '../types';

interface PartitionCalculatorProps {
  language: Language;
  onJumpToPayment?: () => void;
}

const PRESETS = [
  { label: '256 GB', total: 238, minC: 95 },
  { label: '512 GB', total: 476, minC: 120 },
  { label: '1 TB', total: 931, minC: 140 },
  { label: '2 TB', total: 1862, minC: 180 },
];

export const PartitionCalculator: React.FC<PartitionCalculatorProps> = ({
  language,
  onJumpToPayment,
}) => {
  const isKu = language === 'ku';
  const isAr = language === 'ar';

  const [totalC, setTotalC] = useState<number>(476);
  const [minC, setMinC] = useState<number>(120);
  const [partitionStyle, setPartitionStyle] = useState<'GPT' | 'MBR'>('GPT');
  const [existingCount, setExistingCount] = useState<number>(2);
  const [newC, setNewC] = useState<number>(160);
  const [p2Size, setP2Size] = useState<number>(160);

  const calc = useMemo(() => {
    const safeTotal = Math.max(40, Number.isFinite(totalC) ? Math.floor(totalC) : 476);
    const safeMinC = Math.max(20, Math.min(safeTotal - 10, Number.isFinite(minC) ? Math.floor(minC) : 120));
    const maxShrinkable = Math.max(0, safeTotal - safeMinC);
    const canSplit = maxShrinkable >= 20;
    const maxAllowedC = Math.max(safeMinC, safeTotal - 10);

    const clampedNewC = Math.min(maxAllowedC, Math.max(safeMinC, Math.floor(newC)));
    const remaining = Math.max(0, safeTotal - clampedNewC);
    const maxP2 = Math.max(5, remaining - 5);
    const clampedP2 = remaining >= 10 ? Math.min(maxP2, Math.max(5, Math.floor(p2Size))) : 0;
    const p3Size = remaining >= 10 ? Math.max(0, remaining - clampedP2) : 0;

    const mbrWarning = partitionStyle === 'MBR' && existingCount >= 3;
    const cPct = Math.round((clampedNewC / safeTotal) * 100);
    const p2Pct = Math.round((clampedP2 / safeTotal) * 100);
    const p3Pct = Math.max(0, 100 - cPct - p2Pct);

    return {
      safeTotal,
      safeMinC,
      maxShrinkable,
      canSplit,
      maxAllowedC,
      clampedNewC,
      remaining,
      maxP2,
      clampedP2,
      p3Size,
      mbrWarning,
      cPct,
      p2Pct,
      p3Pct,
    };
  }, [totalC, minC, partitionStyle, existingCount, newC, p2Size]);

  const applyPreset = (preset: { total: number; minC: number }) => {
    setTotalC(preset.total);
    setMinC(preset.minC);
    const suggestedC = Math.min(preset.total - 20, Math.max(preset.minC, Math.round(preset.total * 0.34)));
    const rem = Math.max(0, preset.total - suggestedC);
    setNewC(suggestedC);
    setP2Size(Math.floor(rem / 2));
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/30 border border-cyan-500/30 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shrink-0">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-white flex flex-wrap items-center gap-2">
              <span>
                {isKu
                  ? 'حاسیبەی بینراوی دابەشکردنی هارد (1 → 3 پارتیشن)'
                  : isAr
                  ? 'حاسبة تقسيم القرص المرئية (1 ← 3 أقسام)'
                  : 'Visual Hard Drive Partition Calculator (1 → 3 Partitions)'}
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
              {isKu
                ? 'پێش کڕینی بەرنامەکە، قەبارەی C: و پارتیشنە نوێیەکان لێرە تاقیبکەرەوە و نەخشەکەی بە چاو ببینە.'
                : isAr
                ? 'جرّب حساب أحجام القرص C والأقسام الجديدة مرئياً قبل شراء الأداة التنفيذية.'
                : 'Preview and plan your exact Windows C:, Data_1, and Data_2 partition layout before purchasing.'}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-bold text-emerald-300 shrink-0 self-start sm:self-auto">
          <Lock className="w-3.5 h-3.5" />
          <span>
            {isKu ? 'کۆدی سەرچاوە پارێزراوە' : isAr ? 'الكود المصدري محمي' : 'Source Code Protected'}
          </span>
        </div>
      </div>

      {/* Quick Disk Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
          {isKu ? 'قەبارەی هارد (نموونە):' : isAr ? 'سعة القرص (نموذج):' : 'Quick Drive Presets:'}
        </span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono border transition-all cursor-pointer ${
              totalC === preset.total
                ? 'bg-cyan-600 text-white border-cyan-400 shadow-sm shadow-cyan-900/50'
                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-cyan-500/50 hover:text-white'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Visual Stacked Partition Bar */}
      <div className="space-y-2.5 p-4 rounded-2xl bg-slate-950/90 border border-slate-800">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-200">
            {isKu ? 'نەخشەی بینراوی هاردەکە دوای دابەشکردن:' : isAr ? 'المخطط المرئي للقرص بعد التقسيم:' : 'Projected Partition Layout:'}
          </span>
          <span className="font-mono text-slate-400" dir="ltr">
            Total: <strong className="text-white">{calc.safeTotal} GB</strong> ({partitionStyle})
          </span>
        </div>

        <div className="w-full h-14 rounded-xl overflow-hidden flex border border-slate-700/80 bg-slate-900 p-1 gap-1" dir="ltr">
          <div
            className="h-full rounded-lg bg-gradient-to-r from-indigo-600 to-blue-500 flex flex-col items-center justify-center text-white transition-all duration-300 overflow-hidden px-1.5 min-w-[44px]"
            style={{ width: `${calc.cPct}%` }}
            title={`C: Windows - ${calc.clampedNewC} GB`}
          >
            <span className="text-[11px] font-black leading-none truncate">C:</span>
            <span className="text-[10px] font-mono opacity-90 leading-tight truncate">{calc.clampedNewC}G</span>
          </div>

          {calc.canSplit && calc.clampedP2 > 0 && (
            <div
              className="h-full rounded-lg bg-gradient-to-r from-cyan-600 to-teal-500 flex flex-col items-center justify-center text-white transition-all duration-300 overflow-hidden px-1.5 min-w-[38px]"
              style={{ width: `${calc.p2Pct}%` }}
              title={`Data_1 - ${calc.clampedP2} GB`}
            >
              <span className="text-[11px] font-black leading-none truncate">Data_1</span>
              <span className="text-[10px] font-mono opacity-90 leading-tight truncate">{calc.clampedP2}G</span>
            </div>
          )}

          {calc.canSplit && calc.p3Size > 0 && (
            <div
              className="h-full rounded-lg bg-gradient-to-r from-emerald-600 to-green-500 flex flex-col items-center justify-center text-white transition-all duration-300 overflow-hidden px-1.5 min-w-[38px]"
              style={{ width: `${calc.p3Pct}%` }}
              title={`Data_2 - ${calc.p3Size} GB`}
            >
              <span className="text-[11px] font-black leading-none truncate">Data_2</span>
              <span className="text-[10px] font-mono opacity-90 leading-tight truncate">{calc.p3Size}G</span>
            </div>
          )}
        </div>

        {/* Exact Summary Legend */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/30">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-indigo-300">1. C: (Windows)</span>
              <span className="font-mono text-indigo-200">{calc.cPct}%</span>
            </div>
            <div className="text-lg font-black text-white font-mono mt-0.5" dir="ltr">
              {calc.clampedNewC} GB
            </div>
            <p className="text-[10px] text-slate-400">
              {isKu ? 'داتا و ویندۆز پارێزراوە' : isAr ? 'تبقى ملفات ويندوز محفوظة' : 'Existing files preserved'}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/30">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-cyan-300">2. Data_1 (NTFS)</span>
              <span className="font-mono text-cyan-200">{calc.canSplit ? calc.p2Pct : 0}%</span>
            </div>
            <div className="text-lg font-black text-white font-mono mt-0.5" dir="ltr">
              {calc.canSplit ? calc.clampedP2 : 0} GB
            </div>
            <p className="text-[10px] text-slate-400">
              {isKu ? 'پارتیشنی دووەم' : isAr ? 'القسم الجديد الأول' : 'New partition #1'}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-300">3. Data_2 (NTFS)</span>
              <span className="font-mono text-emerald-200">{calc.canSplit ? calc.p3Pct : 0}%</span>
            </div>
            <div className="text-lg font-black text-white font-mono mt-0.5" dir="ltr">
              {calc.canSplit ? calc.p3Size : 0} GB
            </div>
            <p className="text-[10px] text-slate-400">
              {isKu ? 'ماوەی خۆکار (Auto)' : isAr ? 'المتبقي تلقائياً' : 'Remaining space (auto)'}
            </p>
          </div>
        </div>
      </div>

      {/* Warnings & Safety Checks */}
      {!calc.canSplit && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>
            {isKu
              ? `بۆشایی قابل بۆ بچووککردنەوە تەنها ${calc.maxShrinkable} GBـە. لانیکەم 20 GB پێویستە بۆ دروستکردنی دوو پارتیشنی نوێ.`
              : isAr
              ? `المساحة القابلة للتقليص هي ${calc.maxShrinkable} GB فقط. يلزم 20 GB على الأقل لإنشاء قسمين جديدين.`
              : `Only ${calc.maxShrinkable} GB is shrinkable. At least 20 GB is required to safely create 2 new partitions.`}
          </span>
        </div>
      )}

      {calc.mbrWarning && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            {isKu
              ? `ئاگاداری MBR: هاردەکەت پێشتر ${existingCount} پارتیشنی هەیە. سیستەمی MBR تەنها ڕێگا بە ٤ پارتیشنی سەرەکی (Primary) دەدات.`
              : isAr
              ? `تحذير MBR: القرص يحتوي بالفعل على ${existingCount} أقسام. يدعم MBR بحد أقصى 4 أقسام أساسية.`
              : `MBR Warning: Disk already has ${existingCount} partitions. MBR supports a maximum of 4 primary partitions.`}
          </span>
        </div>
      )}

      {/* Inputs & Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Total C & Min C */}
        <div className="space-y-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                {isKu ? 'قەبارەی ئێستای C: (GB)' : isAr ? 'حجم C الحالي (GB)' : 'Current C: Size (GB)'}
              </label>
              <input
                type="number"
                min={40}
                max={8000}
                value={totalC}
                onChange={(e) => setTotalC(Number(e.target.value))}
                dir="ltr"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                {isKu ? 'کەمترین C: (فایلەکان)' : isAr ? 'أقل حجم لـ C (GB)' : 'Min Allowed C: (GB)'}
              </label>
              <input
                type="number"
                min={20}
                max={Math.max(20, calc.safeTotal - 10)}
                value={minC}
                onChange={(e) => setMinC(Number(e.target.value))}
                dir="ltr"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-400">
                {isKu ? 'جۆری دابەشکردن:' : isAr ? 'نمط القرص:' : 'Style:'}
              </span>
              <div className="inline-flex bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                {(['GPT', 'MBR'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setPartitionStyle(style)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                      partitionStyle === style
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {partitionStyle === 'MBR' && (
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-slate-400">
                  {isKu ? 'پارتیشنی ئێستا:' : isAr ? 'الأقسام الحالية:' : 'Existing:'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={existingCount}
                  onChange={(e) => setExistingCount(Math.min(4, Math.max(1, Number(e.target.value))))}
                  dir="ltr"
                  className="w-12 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white text-center font-mono text-xs"
                />
              </div>
            )}
          </div>
        </div>

        {/* Sliders for New C & Partition 2 */}
        <div className="space-y-3.5 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="font-bold text-indigo-300">
                {isKu ? 'قەبارەی نوێی C:' : isAr ? 'الحجم الجديد لـ C:' : 'New C: Drive Size'}
              </span>
              <span className="font-mono font-bold text-white" dir="ltr">
                {calc.clampedNewC} GB
              </span>
            </div>
            <input
              type="range"
              min={calc.safeMinC}
              max={calc.maxAllowedC}
              value={calc.clampedNewC}
              onChange={(e) => {
                const nextC = Number(e.target.value);
                setNewC(nextC);
                const rem = Math.max(0, calc.safeTotal - nextC);
                if (p2Size > rem - 5) {
                  setP2Size(Math.max(5, Math.floor(rem / 2)));
                }
              }}
              dir="ltr"
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500" dir="ltr">
              <span>{calc.safeMinC} GB</span>
              <span>{calc.maxAllowedC} GB</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="font-bold text-cyan-300">
                {isKu ? 'قەبارەی Data_1:' : isAr ? 'حجم Data_1:' : 'Partition 2 (Data_1) Size'}
              </span>
              <span className="font-mono font-bold text-white" dir="ltr">
                {calc.clampedP2} GB
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={Math.max(5, calc.maxP2)}
              disabled={!calc.canSplit}
              value={calc.clampedP2}
              onChange={(e) => setP2Size(Number(e.target.value))}
              dir="ltr"
              className="w-full accent-cyan-500 cursor-pointer disabled:opacity-40"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500" dir="ltr">
              <span>5 GB</span>
              <span>{calc.maxP2} GB</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Verification Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          {calc.canSplit ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0" />
          )}
          <span>
            {isKu
              ? `بۆشایی قابل بۆ دابەشکردن: ${calc.maxShrinkable} GB — وەشانی سەربەخۆی ویندۆز (.exe) دوای پشتڕاستکردنەوەی پارەدان دەنێردرێت.`
              : isAr
              ? `المساحة القابلة للتقسيم: ${calc.maxShrinkable} GB — يتم إرسال ملف Windows التنفيذي (.exe) بعد تأكيد الدفع.`
              : `Shrinkable space: ${calc.maxShrinkable} GB — standalone Windows (.exe) delivered after payment confirmation.`}
          </span>
        </div>

        {onJumpToPayment && (
          <button
            type="button"
            onClick={onJumpToPayment}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all shrink-0 cursor-pointer"
          >
            {isKu ? 'کڕین بە FIB / FastPay / کی کارد' : isAr ? 'الشراء عبر FIB / FastPay / QiCard' : 'Pay with FIB / FastPay / QiCard'}
          </button>
        )}
      </div>
    </div>
  );
};
