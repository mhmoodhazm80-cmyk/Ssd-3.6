import React, { useMemo, useState } from 'react';
import { Search, ArrowLeft, Cpu } from 'lucide-react';
import { CONTROLLER_PROFILES } from '../data/controllers';
import { DriveInterface } from '../types/ssd';

interface ControllersViewProps {
  onOpenFaultInKb: (faultId: string) => void;
}

const PCB_IMAGE_PATH = '/src/assets/images/ssd_pcb_macro_1797985697576.jpg';

export const ControllersView: React.FC<ControllersViewProps> = ({
  onOpenFaultInKb,
}) => {
  const [query, setQuery] = useState('');
  const [iface, setIface] = useState<'all' | DriveInterface>('all');
  const [imgFailed, setImgFailed] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONTROLLER_PROFILES.filter((c) => {
      if (iface !== 'all' && !c.interfaces.includes(iface)) return false;
      if (!q) return true;
      return (
        c.family.toLowerCase().includes(q) ||
        c.vendor.toLowerCase().includes(q) ||
        c.commonBrands.toLowerCase().includes(q) ||
        c.romSignature.toLowerCase().includes(q) ||
        c.mpToolName.toLowerCase().includes(q) ||
        c.flashIdTool.toLowerCase().includes(q)
      );
    });
  }, [query, iface]);

  return (
    <div className="space-y-6">
      {/* Header Banner with Macro Hardware Visual */}
      <div className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-slate-900 overflow-hidden relative min-h-[200px] flex items-end">
        {!imgFailed ? (
          <img
            src={PCB_IMAGE_PATH}
            alt="لوحة SSD مكشوفة تُظهر المتحكم الرئيسي وشرائح NAND Flash ونقاط ROM Test Points"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-l from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
            <Cpu className="w-16 h-16 text-slate-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-slate-950/25" />
        <div className="relative z-10 p-6 sm:p-8 max-w-3xl space-y-2">
          <p className="text-xs font-medium text-blue-300">
            مرجع الفيرموير ووضع ROM · مختبر جينس
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            دليل المتحكمات وأدوات Flash ID و MPTools
          </h1>
          <p className="text-sm text-slate-200 leading-relaxed max-w-2xl">
            القاعدة الذهبية للـ 160+ هارد: لا تفلّش أبداً بالتخمين! استخرج نوع المتحكم و{' '}
            <span className="code-ltr text-white">Flash ID</span> أولاً، ثم استخدم حزمة{' '}
            <span className="code-ltr text-white">MPTool</span> المطابقة على منفذ SATA/M.2 مباشر.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#161B22] rounded-lg border border-slate-200 dark:border-[#21262D] w-fit">
          {(['all', 'SATA', 'NVMe', 'USB'] as const).map((it) => (
            <button
              key={it}
              type="button"
              onClick={() => setIface(it)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                iface === it
                  ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {it === 'all' ? 'الكل' : it}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالماركة أو المتحكم (مثال: Kingston، SM2258)..."
            className="w-full pr-9 pl-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#30363D] bg-white dark:bg-[#0B0F14] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
          />
        </div>
      </div>

      {/* Controllers List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((ctrl) => (
          <article
            key={ctrl.id}
            className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {ctrl.vendor} · {ctrl.interfaces.join(' / ')}
                  </div>
                  <h2 className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100 code-ltr">
                    {ctrl.family}
                  </h2>
                </div>
              </div>

              <dl className="space-y-2 text-[13px] pt-2 border-t border-slate-100 dark:border-[#21262D]">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">أشهر الماركات</dt>
                  <dd className="text-slate-800 dark:text-slate-200 mt-0.5">{ctrl.commonBrands}</dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">أداة Flash ID</dt>
                    <dd className="code-ltr text-xs text-blue-700 dark:text-blue-400 mt-0.5">
                      {ctrl.flashIdTool}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">توقيع ROM / العطل</dt>
                    <dd className="code-ltr text-xs text-rose-700 dark:text-rose-400 mt-0.5">
                      {ctrl.romSignature}
                    </dd>
                  </div>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">أداة التفليش (MPTool)</dt>
                  <dd className="code-ltr text-xs text-slate-800 dark:text-slate-200 mt-0.5">
                    {ctrl.mpToolName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">طريقة ROM Mode</dt>
                  <dd className="text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {ctrl.romModeMethod}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">ملاحظة USB / التوصيل</dt>
                  <dd className="text-amber-700 dark:text-amber-400 text-xs mt-0.5 leading-relaxed">
                    {ctrl.usbBridgeWarning}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">نصيحة عملية</dt>
                  <dd className="text-emerald-700 dark:text-emerald-400 text-xs mt-0.5 leading-relaxed">
                    {ctrl.repairTip}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[#21262D] flex justify-end">
              <button
                type="button"
                onClick={() => onOpenFaultInKb(ctrl.relatedFaultId)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <span>فتح خطوات الإصلاح المرتبطة</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
