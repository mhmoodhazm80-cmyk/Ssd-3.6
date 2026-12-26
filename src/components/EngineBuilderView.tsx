import React, { useMemo } from 'react';
import { Download, ShieldAlert, Cpu, Terminal } from 'lucide-react';
import { EngineConfig, EngineTarget } from '../types/ssd';
import { generateEngineCode } from '../utils/engineGenerator';
import { CodeBlock } from './CodeBlock';

interface EngineBuilderViewProps {
  config: EngineConfig;
  onChangeConfig: (next: EngineConfig) => void;
}

const TARGET_OPTIONS: Array<{
  id: EngineTarget;
  title: string;
  subtitle: string;
  ext: string;
}> = [
  {
    id: 'win_c',
    title: 'Windows Native C',
    subtitle: 'Win32 IOCTL خام (أقرب لغة للنواة)',
    ext: '.c',
  },
  {
    id: 'linux_sh',
    title: 'Linux LiveUSB',
    subtitle: 'hdparm / nvme / wipefs / dd / fio',
    ext: '.sh',
  },
  {
    id: 'win_ps',
    title: 'PowerShell Admin',
    subtitle: 'كتابة خام FileStream + إعادة تقسيم',
    ext: '.ps1',
  },
  {
    id: 'win_bat',
    title: 'Windows Batch',
    subtitle: 'تشغيل سريع لـ DiskPart مع حفظ السجل',
    ext: '.bat',
  },
];

export const EngineBuilderView: React.FC<EngineBuilderViewProps> = ({
  config,
  onChangeConfig,
}) => {
  const generated = useMemo(() => generateEngineCode(config), [config]);

  const update = <K extends keyof EngineConfig>(key: K, value: EngineConfig[K]) => {
    onChangeConfig({ ...config, [key]: value });
  };

  const handleDownload = () => {
    const blob = new Blob([generated.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generated.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isWindowsTarget = config.target !== 'linux_sh';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 dark:border-[#21262D] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            مولّد محرك المسح الخام وسكربتات الورشة
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            لأن المتصفح لا يملك صلاحية الوصول المباشر للنواة أو <span className="code-ltr">PhysicalDrive</span>،
            يولّد لك هذا القسم برنامج <span className="code-ltr">C / Win32 IOCTL</span> جاهز للتجميع كملف{' '}
            <span className="code-ltr">.exe</span> حقيقي على Windows بالإضافة إلى سكربتات Linux LiveUSB و PowerShell.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>تحميل {generated.filename}</span>
        </button>
      </div>

      {/* Target Language Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TARGET_OPTIONS.map((opt) => {
          const active = config.target === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => update('target', opt.id)}
              className={`text-right p-4 rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-[#131C2A]'
                  : 'border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] hover:bg-slate-50 dark:hover:bg-[#1C222B]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm font-semibold ${
                    active ? 'text-blue-700 dark:text-blue-400' : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {opt.title}
                </span>
                <span className="code-ltr text-xs text-slate-500 dark:text-slate-400">{opt.ext}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{opt.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Builder Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <aside className="xl:col-span-4 rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-5 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-200 dark:border-[#21262D]">
            {config.target === 'win_c' ? (
              <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            ) : (
              <Terminal className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            )}
            <span>إعدادات التوليد</span>
          </div>

          {isWindowsTarget ? (
            <div className="space-y-1.5">
              <label
                htmlFor="win-disk-idx"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                رقم القرص المستهدف (PhysicalDriveN)
              </label>
              <input
                id="win-disk-idx"
                type="number"
                min={1}
                max={31}
                value={config.windowsDriveIndex}
                onChange={(e) =>
                  update('windowsDriveIndex', Math.max(1, Number(e.target.value) || 1))
                }
                className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                تم تفعيل حماية تلقائية تمنع لمس القرص رقم 0 (هارد نظام Windows).
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="linux-dev-path"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                مسار القرص في Linux
              </label>
              <input
                id="linux-dev-path"
                type="text"
                value={config.linuxDevicePath}
                onChange={(e) => update('linuxDevicePath', e.target.value)}
                placeholder="/dev/sdb أو /dev/nvme0n1"
                className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                السكربت يحظر تلقائياً القرص المثبّت عليه النظام (/) حتى لو أخطأت في الاسم.
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              شدة المسح (إرجاع زيرو)
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-[#0B0F14] rounded-lg border border-slate-200 dark:border-[#21262D]">
              {(
                [
                  { id: 'standard', label: 'قياسي' },
                  { id: 'strong', label: 'قوي' },
                  { id: 'nuclear', label: 'مسح كامل' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => update('wipeMode', mode.id)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    config.wipeMode === mode.id
                      ? 'bg-white dark:bg-[#1C222B] text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="wipe-mb"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                مسح أول/آخر (MB)
              </label>
              <input
                id="wipe-mb"
                type="number"
                min={4}
                max={1024}
                step={16}
                value={config.wipeMb}
                onChange={(e) => update('wipeMb', Number(e.target.value) || 64)}
                className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="vol-label"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                اسم البارتيشن
              </label>
              <input
                id="vol-label"
                type="text"
                value={config.volumeLabel}
                onChange={(e) => update('volumeLabel', e.target.value)}
                className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="part-style"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                جدول التقسيم
              </label>
              <select
                id="part-style"
                value={config.partitionStyle}
                onChange={(e) =>
                  update('partitionStyle', e.target.value as EngineConfig['partitionStyle'])
                }
                className="w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
              >
                <option value="GPT">GPT (حديث)</option>
                <option value="MBR">MBR (تقليدي)</option>
                <option value="RAW">تركه RAW</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="fs-type"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                نظام الملفات
              </label>
              <select
                id="fs-type"
                value={config.fileSystem}
                onChange={(e) =>
                  update('fileSystem', e.target.value as EngineConfig['fileSystem'])
                }
                className="w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0B0F14] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
              >
                <option value="NTFS">NTFS</option>
                <option value="exFAT">exFAT</option>
                <option value="NONE">بدون فورمات</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-[#21262D] space-y-2.5 text-xs">
            <p className="font-semibold text-slate-700 dark:text-slate-300">خيارات متقدمة</p>
            <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={config.includeSmartDump}
                onChange={(e) => update('includeSmartDump', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              <span>حفظ تقرير SMART / Health قبل وبعد المسح</span>
            </label>
            {config.target === 'linux_sh' && (
              <>
                <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={config.includeSecurityErase}
                    onChange={(e) => update('includeSecurityErase', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>محاولة ATA Secure Erase (SATA غير Frozen)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={config.includeNvmeSanitize}
                    onChange={(e) => update('includeNvmeSanitize', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>تنفيذ NVMe Sanitize + Format (قطاع 512)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={config.includeTrimOrDiscard}
                    onChange={(e) => update('includeTrimOrDiscard', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>تفريغ الخلايا قسرياً (blkdiscard -f)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={config.includeSurfaceVerify}
                    onChange={(e) => update('includeSurfaceVerify', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>اختبار تحقق سريع fio CRC32C (4GB)</span>
                </label>
              </>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-[#21262D] flex items-start gap-2.5 text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              كل كود مولّد يتطلب تأكيداً صريحاً قبل المسح ويرفض العمل على هارد نظام التشغيل تلقائياً لحماية جهاز الورشة.
            </span>
          </div>
        </aside>

        {/* Generated Code & Instructions */}
        <section className="xl:col-span-8 space-y-5">
          <CodeBlock
            code={generated.code}
            title={generated.filename}
            language={generated.language}
            maxHeightClass="max-h-[540px]"
            onDownload={handleDownload}
            downloadLabel="تحميل الملف"
          />

          <div className="rounded-lg border border-slate-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] p-5 space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              خطوات التجميع والتشغيل على جهاز الورشة
            </h2>
            <pre className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans">
              {generated.compileInstructions}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
};
