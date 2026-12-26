import React, { useMemo, useState } from 'react';
import { Cpu, Search, Zap } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { analyzeDriveText, DRIVE_INTELLIGENCE_DB } from '../data/driveDatabase';
import { WorkspaceView } from '../types/ssd';

interface BackgroundDriveMonitorProps {
  onNavigate: (view: WorkspaceView) => void;
}

export const BackgroundDriveMonitor: React.FC<BackgroundDriveMonitorProps> = ({ onNavigate }) => {
  const { isEn, t } = useLang();
  const [query, setQuery] = useState('');

  const matches = useMemo(() => analyzeDriveText(query), [query]);
  const top = matches[0] ?? null;

  return (
    <div className="mb-6 rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#101015] p-3.5 transition-colors">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-red-600 dark:text-red-400 shrink-0">
          <Cpu className="w-4 h-4" />
          <span>
            {t(
              `تحليل ذكي في الخلفية (${DRIVE_INTELLIGENCE_DB.length} قاعدة متحكم)`,
              `Background Drive DB (${DRIVE_INTELLIGENCE_DB.length} profiles)`,
            )}
          </span>
        </div>

        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(
              'اكتب موديل الهارد أو VID:PID أو الخطأ (مثال: HGST Failed to probe, SATAFIRM S11, 13FE:4300, SM2258XT)...',
              'Type drive model, VID:PID or error (e.g., HGST Failed to probe, SATAFIRM S11, 13FE:4300, SM2258XT)...',
            )}
            className="w-full pl-3 pr-9 py-2 rounded-lg text-xs bg-slate-50 dark:bg-[#09090D] border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 focus:border-red-500 outline-none"
          />
        </div>
      </div>

      {top && (
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3 animate-fade-in">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-white">
                {top.entry.vendor} · {top.entry.controller}
              </span>
              <span className="text-zinc-400">·</span>
              <span className="text-red-500 font-semibold">{top.entry.kind}</span>
              <span className="text-zinc-400">·</span>
              <span className="font-mono text-emerald-500">{top.confidence}%</span>
            </div>
            <div className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              {isEn ? top.entry.tipEn : top.entry.tipAr}
            </div>
            <div className="text-[11px] font-mono text-zinc-500 truncate">
              FW: {top.entry.fwFileType} · Safe: {top.entry.safeModeMethod}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(top.entry.recommendedTab as WorkspaceView)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{t('افتح القسم المناسب', 'Open Matched Lab')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
