import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Eraser,
  Plus,
  Search,
  Terminal,
  AlertTriangle,
} from 'lucide-react';
import {
  AGGRESSIVENESS_LABELS,
  CATEGORY_LABELS,
  SAMPLE_LOGS,
  SEVERITY_LABELS,
  SYMPTOM_OPTIONS,
} from '../data/knowledgeBase';
import { analyzeDriveLog } from '../utils/analyzer';
import { EngineTarget, FaultProfile } from '../types/ssd';
import { CodeBlock } from './CodeBlock';

interface AnalyzerViewProps {
  onSendToEngine: (target: EngineTarget, devicePath?: string) => void;
  onLogToInventory: (payload: {
    model: string;
    capacityGb: string;
    symptom: string;
    faultId: string;
    controller: string;
  }) => void;
  onOpenFaultInKb: (faultId: string) => void;
}

const SYMPTOM_GROUPS: Array<{ key: 'windows' | 'linux' | 'firmware' | 'hardware'; label: string }> = [
  { key: 'windows', label: 'أعراض Windows' },
  { key: 'linux', label: 'أعراض Linux' },
  { key: 'firmware', label: 'الفيرموير و ROM' },
  { key: 'hardware', label: 'العتاد والتوصيل' },
];

export const AnalyzerView: React.FC<AnalyzerViewProps> = ({
  onSendToEngine,
  onLogToInventory,
  onOpenFaultInKb,
}) => {
  const [rawLog, setRawLog] = useState<string>('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [activeGroup, setActiveGroup] = useState<'all' | 'windows' | 'linux' | 'firmware' | 'hardware'>('all');
  const [expandedFaultId, setExpandedFaultId] = useState<string | null>(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const analysis = useMemo(() => {
    return analyzeDriveLog(rawLog, selectedSymptoms);
  }, [rawLog, selectedSymptoms]);

  const topMatch = analysis.matches[0] ?? null;

  const toggleSymptom = (id: string) => {
    setHasAnalyzed(true);
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const applySample = (presetId: string) => {
    const preset = SAMPLE_LOGS.find((s) => s.id === presetId);
    if (!preset) return;
    setRawLog(preset.logText);
    setSelectedSymptoms(preset.symptomIds);
    setHasAnalyzed(true);
    setExpandedFaultId(null);
  };

  const handleClear = () => {
    setRawLog('');
    setSelectedSymptoms([]);
    setHasAnalyzed(false);
    setExpandedFaultId(null);
  };

  const filteredSymptoms =
    activeGroup === 'all'
      ? SYMPTOM_OPTIONS
      : SYMPTOM_OPTIONS.filter((s) => s.group === activeGroup);

  const handleAddMatchToInventory = (fault: FaultProfile) => {
    const guessedModel = analysis.metadata.reportedModels[0] || '';
    const guessedCap = analysis.metadata.reportedSizes[0] || '';
    const guessedCtrl = analysis.metadata.detectedControllers[0] || '';
    onLogToInventory({
      model: guessedModel,
      capacityGb: guessedCap,
      symptom: fault.shortTitle,
      faultId: fault.id,
      controller: guessedCtrl,
    });
  };

  const severityColor = (sev: FaultProfile['severity']) => {
    if (sev === 'recoverable') return 'text-emerald-700 dark:text-emerald-400';
    if (sev === 'advanced') return 'text-amber-700 dark:text-amber-400';
    return 'text-rose-700 dark:text-rose-400';
  };

  return (
    <div className="space-y-8">
      {/* Intro Heading */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-[#21262D]">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            تحليل وتشخيص أعطال هاردات SSD
          </h1>
          <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
            ألصق مخرجات <span className="code-ltr text-slate-800 dark:text-slate-200">dmesg</span> أو{' '}
            <span className="code-ltr text-slate-800 dark:text-slate-200">smartctl</span> أو{' '}
            <span className="code-ltr text-slate-800 dark:text-slate-200">lsblk</span> أو{' '}
            <span className="code-ltr text-slate-800 dark:text-slate-200">diskpart</span>، أو اختر الأعراض
            ليطابقها المحلل مع قاعدة المعرفة المحلية ويعطيك خطوات إصلاح متدرجة (مسح زيرو كامل).
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClear}
            disabled={!rawLog && selectedSymptoms.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#161B22] border border-slate-200 dark:border-[#30363D] rounded-lg hover:bg-slate-100 dark:hover:bg-[#1F2630] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>مسح المدخلات</span>
          </button>
          <button
            type="button"
            onClick={() => onSendToEngine(topMatch ? topMatch.fault.recommendedEngine : 'win_c', analysis.metadata.devicePaths[0])}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>فتح مولد محرك الويندوز</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Input Column */}
        <section className="xl:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ssd-log-input"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                01. سجل الفحص الخام (اختياري)
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular">
                {rawLog.length > 0 ? `${rawLog.length} حرف` : 'محلي داخل المتصفح'}
              </span>
            </div>
            <textarea
              id="ssd-log-input"
              value={rawLog}
              onChange={(e) => {
                setRawLog(e.target.value);
                setHasAnalyzed(true);
              }}
              rows={9}
              placeholder="مثال:&#10;ata4.00: failed command: READ FPDMA QUEUED&#10;Buffer I/O error on dev sdc, logical block 0&#10;أو مخرج diskpart / smartctl / nvme smart-log ..."
              className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-white dark:bg-[#0B0F14] px-3.5 py-3 text-[12.5px] leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-600 resize-y"
            />
            <div className="space-y-1.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                تحميل أمثلة واقعية سريعة للاختبار:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_LOGS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applySample(preset.id)}
                    title={preset.description}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-[#161B22] hover:bg-slate-200 dark:hover:bg-[#21262D] border border-slate-200 dark:border-[#30363D] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <hr className="border-slate-200 dark:border-[#21262D]" />

          {/* Guided Symptom Checkboxes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                02. الأعراض الظاهرة على الهارد
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular">
                {selectedSymptoms.length} محدد
              </span>
            </div>

            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#161B22] rounded-lg border border-slate-200 dark:border-[#21262D]">
              <button
                type="button"
                onClick={() => setActiveGroup('all')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeGroup === 'all'
                    ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                الكل
              </button>
              {SYMPTOM_GROUPS.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => setActiveGroup(g.key)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeGroup === g.key
                      ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="divide-y divide-slate-200 dark:divide-[#21262D] border border-slate-200 dark:border-[#30363D] rounded-lg bg-white dark:bg-[#161B22] max-h-[430px] overflow-y-auto">
              {filteredSymptoms.map((sym) => {
                const checked = selectedSymptoms.includes(sym.id);
                return (
                  <label
                    key={sym.id}
                    className={`flex items-start gap-3 px-3.5 py-3 cursor-pointer transition-colors ${
                      checked
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-[#1C222B]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSymptom(sym.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 dark:border-[#484F58] text-blue-600 focus:ring-blue-600 shrink-0 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-slate-900 dark:text-slate-100 leading-snug">
                        {sym.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {sym.hint}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </section>

        {/* Results Column */}
        <section className="xl:col-span-7 space-y-6">
          {!hasAnalyzed || analysis.matches.length === 0 ? (
            <div className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-8 text-center space-y-3">
              <div className="mx-auto w-10 h-10 rounded-lg bg-slate-100 dark:bg-[#21262D] flex items-center justify-center text-slate-500 dark:text-slate-400">
                <Search className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {hasAnalyzed ? 'لم يطابق السجل عطلاً محدداً بعد' : 'جاهز لتحليل أول هارد'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                {hasAnalyzed
                  ? 'جرّب اختيار عرض من قائمة الأعراض على اليمين أو الصق سطراً من dmesg أو smartctl أو رسالة الخطأ الظاهرة في Disk Management.'
                  : 'اختر مثالاً جاهزاً أو ألصق سجل الفحص أو حدد الأعراض الظاهرة، وسيُظهر لك المحلل المحلي التشخيص الدقيق وطرق الإصلاح المتدرجة.'}
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                {SAMPLE_LOGS.slice(0, 2).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => applySample(s.id)}
                    className="px-3.5 py-2 text-xs font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    تجربة {s.label.replace('مثال: ', '')}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Extracted Evidence Summary Strip */}
              {(analysis.metadata.devicePaths.length > 0 ||
                analysis.metadata.reportedModels.length > 0 ||
                analysis.metadata.reportedSizes.length > 0 ||
                analysis.metadata.detectedControllers.length > 0 ||
                analysis.metadata.errorCodes.length > 0) && (
                <div className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      تفاصيل مستخرجة من السجل
                    </h2>
                    {analysis.metadata.hasUsbBridge && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>رُصد توصيل عبر USB</span>
                      </span>
                    )}
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-100 dark:border-[#21262D] text-xs">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">المسار / القرص</dt>
                      <dd className="mt-1 font-mono text-slate-900 dark:text-slate-100 code-ltr">
                        {analysis.metadata.devicePaths.join(', ') || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">الموديل / المتحكم</dt>
                      <dd className="mt-1 font-mono text-slate-900 dark:text-slate-100 code-ltr">
                        {[
                          ...analysis.metadata.reportedModels,
                          ...analysis.metadata.detectedControllers,
                        ].join(' · ') || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">السعة الظاهرة</dt>
                      <dd
                        className={`mt-1 font-mono tabular code-ltr ${
                          analysis.metadata.isZeroOrRomSize
                            ? 'text-rose-600 dark:text-rose-400 font-semibold'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {analysis.metadata.reportedSizes.join(', ') || '—'}
                        {analysis.metadata.isZeroOrRomSize ? ' (مؤشر ROM!)' : ''}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">أخطاء / أعلام SMART</dt>
                      <dd className="mt-1 font-mono text-slate-900 dark:text-slate-100 code-ltr truncate">
                        {[
                          ...analysis.metadata.smartFlags,
                          ...analysis.metadata.errorCodes,
                        ]
                          .slice(0, 3)
                          .join(' · ') || '—'}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              {/* Recommended Immediate Action */}
              <div className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-blue-50/60 dark:bg-[#131C2A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                    التوصية المباشرة للورشة
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {analysis.recommendedNextStep}
                  </p>
                </div>
                {topMatch && (
                  <button
                    type="button"
                    onClick={() => handleAddMatchToInventory(topMatch.fault)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 bg-white dark:bg-[#161B22] border border-slate-300 dark:border-[#30363D] hover:bg-slate-50 dark:hover:bg-[#21262D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>تسجيل الهارد في الجرد</span>
                  </button>
                )}
              </div>

              {/* Ranked Fault Matches */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    الاحتمالات المطابقة من قاعدة المعرفة المحلية
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular">
                    {analysis.matches.length} تشخيص مطابق
                  </span>
                </div>

                <div className="space-y-4">
                  {analysis.matches.map((item, idx) => {
                    const isPrimary = idx === 0;
                    const isExpanded = expandedFaultId === item.fault.id || (expandedFaultId === null && isPrimary);
                    return (
                      <article
                        key={item.fault.id}
                        className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedFaultId(isExpanded ? '__none__' : item.fault.id)
                          }
                          className="w-full text-right p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-[#1C222B] transition-colors cursor-pointer"
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono tabular text-slate-700 dark:text-slate-300">
                                {isPrimary ? 'الأقرب مطابقة' : `بديل ${idx + 1}`}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{CATEGORY_LABELS[item.fault.category]}</span>
                              <span aria-hidden="true">·</span>
                              <span className={severityColor(item.fault.severity)}>
                                {SEVERITY_LABELS[item.fault.severity]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular">{item.fault.methods.length} طرق إصلاح</span>
                            </div>
                            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                              {item.fault.code}. {item.fault.title}
                            </h3>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                              أدلة المطابقة:{' '}
                              {[...item.matchedEvidence, ...item.matchedSymptoms].join(' · ')}
                            </p>
                          </div>
                          <span className="mt-1 text-slate-400 shrink-0">
                            {isExpanded ? (
                              <ChevronUp className="w-5 h-5" />
                            ) : (
                              <ChevronDown className="w-5 h-5" />
                            )}
                          </span>
                        </button>

                        {isExpanded && (
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-200 dark:border-[#21262D] space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px] leading-relaxed">
                              <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                  السبب الجذري
                                </p>
                                <p className="text-slate-700 dark:text-slate-300">
                                  {item.fault.rootCause}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                  تقييم الإصلاح (مع التصفير الكامل)
                                </p>
                                <p className="text-slate-700 dark:text-slate-300">
                                  {item.fault.verdict}
                                </p>
                              </div>
                            </div>

                            {/* Repair Methods Escalation */}
                            <div className="divide-y divide-slate-200 dark:divide-[#21262D] border-t border-slate-200 dark:border-[#21262D]">
                              {item.fault.methods.map((method) => (
                                <div key={method.tier} className="py-4 space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                      الطريقة {method.tier}: {method.title}
                                    </h4>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                      <span>{method.environment}</span>
                                      <span aria-hidden="true">·</span>
                                      <span>{AGGRESSIVENESS_LABELS[method.aggressiveness]}</span>
                                      <span aria-hidden="true">·</span>
                                      <span className="tabular">{method.duration}</span>
                                    </div>
                                  </div>
                                  <p className="text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">
                                    {method.whyItWorks}
                                  </p>
                                  <CodeBlock
                                    code={method.commands}
                                    language={method.commandLang}
                                    maxHeightClass="max-h-72"
                                  />
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                                    <p className="text-emerald-700 dark:text-emerald-400">
                                      <span className="font-semibold">علامة النجاح: </span>
                                      {method.expectedOutcome}
                                    </p>
                                    <p className="text-amber-700 dark:text-amber-400">
                                      <span className="font-semibold">لو فشلت الطريقة: </span>
                                      {method.ifFails}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Actions Footer */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-[#21262D]">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onSendToEngine(
                                      item.fault.recommendedEngine,
                                      analysis.metadata.devicePaths[0],
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  <Terminal className="w-3.5 h-3.5" />
                                  <span>توليد سكربت / برنامج مخصص</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAddMatchToInventory(item.fault)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#21262D] hover:bg-slate-200 dark:hover:bg-[#30363D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>إضافة للجرد</span>
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => onOpenFaultInKb(item.fault.id)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>عرض في قاعدة المعرفة</span>
                                <ArrowLeft className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
