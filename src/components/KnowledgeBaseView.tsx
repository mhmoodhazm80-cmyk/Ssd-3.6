import React, { useMemo, useState } from 'react';
import { Search, Terminal, Plus } from 'lucide-react';
import {
  AGGRESSIVENESS_LABELS,
  CATEGORY_LABELS,
  FAULT_PROFILES,
  SEVERITY_LABELS,
} from '../data/knowledgeBase';
import { DriveInterface, EngineTarget, FaultCategory, FaultProfile } from '../types/ssd';
import { CodeBlock } from './CodeBlock';

interface KnowledgeBaseViewProps {
  initialFaultId?: string | null;
  onSendToEngine: (target: EngineTarget) => void;
  onLogToInventory: (fault: FaultProfile) => void;
}

const CATEGORIES: Array<{ key: 'all' | FaultCategory; label: string }> = [
  { key: 'all', label: 'الكل' },
  { key: 'partition', label: 'التقسيم والتهيئة' },
  { key: 'firmware', label: 'الفيرموير و ROM' },
  { key: 'io', label: 'القراءة والاتصال' },
  { key: 'security', label: 'الأمان والقفل' },
  { key: 'hardware', label: 'العتاد والشرائح' },
  { key: 'qc', label: 'التجهيز للبيع' },
];

export const KnowledgeBaseView: React.FC<KnowledgeBaseViewProps> = ({
  initialFaultId,
  onSendToEngine,
  onLogToInventory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'all' | FaultCategory>('all');
  const [ifaceFilter, setIfaceFilter] = useState<'all' | DriveInterface>('all');
  const [selectedId, setSelectedId] = useState<string>(
    initialFaultId || FAULT_PROFILES[0].id,
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAULT_PROFILES.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (ifaceFilter !== 'all' && !f.interfaces.includes(ifaceFilter)) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.shortTitle.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        f.rootCause.toLowerCase().includes(q) ||
        f.methods.some(
          (m) =>
            m.title.toLowerCase().includes(q) || m.commands.toLowerCase().includes(q),
        )
      );
    });
  }, [searchQuery, category, ifaceFilter]);

  const activeFault =
    filtered.find((f) => f.id === selectedId) || filtered[0] || null;

  const severityColor = (sev: FaultProfile['severity']) => {
    if (sev === 'recoverable') return 'text-emerald-700 dark:text-emerald-400';
    if (sev === 'advanced') return 'text-amber-700 dark:text-amber-400';
    return 'text-rose-700 dark:text-rose-400';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 dark:border-[#21262D] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            قاعدة معرفة تصليح هاردات SSD
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {FAULT_PROFILES.length} حالة عطل واقعية موثّقة بالكامل — كل حالة تحتوي على عدة طرق
            متدرجة من الأسهل إلى أقصى أمر نووي وفيرموير MPTool.
          </p>
        </div>
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بعطل أو متحكم أو أمر..."
            className="w-full pr-9 pl-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#30363D] bg-white dark:bg-[#0B0F14] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-600"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#161B22] rounded-lg border border-slate-200 dark:border-[#21262D]">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === c.key
                  ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#161B22] rounded-lg border border-slate-200 dark:border-[#21262D]">
          {(['all', 'SATA', 'NVMe', 'USB'] as const).map((iface) => (
            <button
              key={iface}
              type="button"
              onClick={() => setIfaceFilter(iface)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                ifaceFilter === iface
                  ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {iface === 'all' ? 'كل الواجهات' : iface}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Fault List */}
        <aside className="lg:col-span-4 border border-slate-200 dark:border-[#30363D] rounded-lg bg-white dark:bg-[#161B22] divide-y divide-slate-200 dark:divide-[#21262D] max-h-[760px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              لا توجد أعطال مطابقة للبحث الحالي.
            </div>
          ) : (
            filtered.map((fault) => {
              const active = activeFault?.id === fault.id;
              return (
                <button
                  key={fault.id}
                  type="button"
                  onClick={() => setSelectedId(fault.id)}
                  className={`w-full text-right p-4 transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-50/80 dark:bg-[#131C2A]'
                      : 'hover:bg-slate-50 dark:hover:bg-[#1C222B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span className="font-mono tabular">
                      {fault.code} · {CATEGORY_LABELS[fault.category]}
                    </span>
                    <span className="tabular">{fault.methods.length} طرق</span>
                  </div>
                  <div
                    className={`text-sm font-semibold leading-snug ${
                      active
                        ? 'text-blue-700 dark:text-blue-400'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {fault.shortTitle}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{fault.interfaces.join(' / ')}</span>
                    <span aria-hidden="true">·</span>
                    <span className={severityColor(fault.severity)}>
                      {SEVERITY_LABELS[fault.severity]}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Active Fault Sheet */}
        <section className="lg:col-span-8">
          {activeFault ? (
            <article className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-5 sm:p-6 space-y-6">
              <div className="space-y-2 pb-5 border-b border-slate-200 dark:border-[#21262D]">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular">عطل {activeFault.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{CATEGORY_LABELS[activeFault.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeFault.interfaces.join(' / ')}</span>
                  <span aria-hidden="true">·</span>
                  <span className={severityColor(activeFault.severity)}>
                    {SEVERITY_LABELS[activeFault.severity]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>الوقت التقديري: {activeFault.estimatedTime}</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {activeFault.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activeFault.summary}
                </p>

                <div className="pt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSendToEngine(activeFault.recommendedEngine)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>توليد سكربت لهذه الحالة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLogToInventory(activeFault)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#21262D] hover:bg-slate-200 dark:hover:bg-[#30363D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>تسجيل هارد بهذا العطل</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px] leading-relaxed">
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    الأعراض المميّزة
                  </h3>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc list-inside">
                    {activeFault.symptoms.map((sym, i) => (
                      <li key={i}>{sym}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      السبب الجذري
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300">{activeFault.rootCause}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      خلاصة الورشة
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300">{activeFault.verdict}</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 divide-y divide-slate-200 dark:divide-[#21262D] border-t border-slate-200 dark:border-[#21262D]">
                {activeFault.methods.map((method) => (
                  <div key={method.tier} className="py-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                        الطريقة {method.tier}: {method.title}
                      </h3>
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
                      maxHeightClass="max-h-80"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                      <p className="text-emerald-700 dark:text-emerald-400">
                        <span className="font-semibold">علامة النجاح: </span>
                        {method.expectedOutcome}
                      </p>
                      <p className="text-amber-700 dark:text-amber-400">
                        <span className="font-semibold">إذا لم تنجح: </span>
                        {method.ifFails}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ) : null}
        </section>
      </div>
    </div>
  );
};
