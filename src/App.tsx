import React, { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  BatteryCharging,
  BookOpen,
  Cpu,
  FolderGit2,
  Gift,
  HardDrive,
  HardDriveDownload,
  Languages,
  Layers,
  Menu,
  Moon,
  PlugZap,
  Search,
  ShieldAlert,
  Sun,
  Terminal,
  Usb,
  GraduationCap,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { useLang } from './context/LangContext';
import {
  DriveStatus,
  EngineConfig,
  EngineTarget,
  FaultProfile,
  InventoryDrive,
  WorkspaceView,
} from './types/ssd';
import { FAULT_PROFILES } from './data/knowledgeBase';
import { AnalyzerView } from './components/AnalyzerView';
import { KnowledgeBaseView } from './components/KnowledgeBaseView';
import { EngineBuilderView } from './components/EngineBuilderView';
import { ControllersView } from './components/ControllersView';
import { InventoryView } from './components/InventoryView';
import { GitHubBundleView } from './components/GitHubBundleView';
import { AutoRepairView } from './components/AutoRepairView';
import { DataRecoveryView } from './components/DataRecoveryView';
import { FirmwareHealthView } from './components/FirmwareHealthView';
import { BrandingView } from './components/BrandingView';
import { BatteryLabView } from './components/BatteryLabView';
import { UsbEioFixView } from './components/UsbEioFixView';
import { PartitionSlowLabView } from './components/PartitionSlowLabView';
import { SafeRomModeView } from './components/SafeRomModeView';
import { ShopGiftCertificateView } from './components/ShopGiftCertificateView';
import { UsbFlashLabView } from './components/UsbFlashLabView';
import { LearnTreeView } from './components/LearnTreeView';
import { BackgroundDriveMonitor } from './components/BackgroundDriveMonitor';
import { GENIUS_LOGO_URL, TypewriterSplash } from './components/TypewriterSplash';

const INVENTORY_STORAGE_KEY = 'genius_ssd_inventory_v1';
const THEME_STORAGE_KEY = 'genius_ssd_theme_v1';

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'core' | 'labs' | 'tools';
}> = [
  {
    id: 'auto_repair',
    label: 'تصليح تلقائي',
    labelEn: 'Auto Repair',
    description: 'تشغيل خطة إصلاح ذكية بزر واحد',
    descriptionEn: 'One-click smart drive repair',
    icon: Zap,
    group: 'core',
  },
  {
    id: 'usb_eio',
    label: 'إصلاح EIO و USB',
    labelEn: 'USB & EIO Fix',
    description: 'حل YongzhenWeive و UAS والباور',
    descriptionEn: 'Bridge, UAS & power resets',
    icon: PlugZap,
    group: 'core',
  },
  {
    id: 'part_slow',
    label: 'التقسيم وتقطيع GB والبطء',
    labelEn: 'Partition, Cut GB & Slow',
    description: '2,000 سكربت + تقطيع جيجات محددة',
    descriptionEn: '2,000 scripts + Cut Exact GB',
    icon: Layers,
    group: 'core',
  },
  {
    id: 'safe_rom',
    label: 'سفتي مود / ROM',
    labelEn: 'Safe / ROM Mode',
    description: '3,000+ سكربت قفلة وتقسيم',
    descriptionEn: '3,000+ ROM & On/Safe rescue',
    icon: ShieldAlert,
    group: 'core',
  },
  {
    id: 'usb_flash',
    label: 'فلاشه (USB Flash)',
    labelEn: 'USB Flash Lab',
    description: 'تصليح فلاشات RAW/Write-Protect/4GB',
    descriptionEn: 'RAW, WP, format, letter & 4GB trim',
    icon: Usb,
    group: 'core',
  },
  {
    id: 'github',
    label: 'حزمة GitHub v3.7',
    labelEn: 'GitHub Bundle v3.7',
    description: 'C (.exe + .deb) و 13,054 سكربت',
    descriptionEn: 'C (.exe + .deb) & 13,054 scripts',
    icon: FolderGit2,
    group: 'core',
  },
  {
    id: 'analyzer',
    label: 'محلل الأعطال',
    labelEn: 'Fault Analyzer',
    description: 'تشخيص السجلات والأعراض',
    descriptionEn: 'Log & symptom diagnostics',
    icon: Search,
    group: 'core',
  },
  {
    id: 'recovery',
    label: 'استوديو الاسترجاع',
    labelEn: 'Recovery Studio',
    description: '28+ صيغة ومحرك متعدد المراحل',
    descriptionEn: '28+ formats & chained engine',
    icon: HardDriveDownload,
    group: 'labs',
  },
  {
    id: 'firmware',
    label: 'السوفت وتصليح FW و SMART',
    labelEn: 'Firmware Repair & SMART',
    description: 'تصليح FW من ملف سليم + سحب ومقارنة',
    descriptionEn: 'Healthy-donor FW repair + pull/diff',
    icon: Wrench,
    group: 'labs',
  },
  {
    id: 'branding',
    label: 'ختم جينس',
    labelEn: 'Genius Stamp',
    description: 'وسم الهارد وتأكيد الضمان',
    descriptionEn: 'Drive label & warranty seal',
    icon: BadgeCheck,
    group: 'labs',
  },
  {
    id: 'battery',
    label: 'مختبر البطاريات',
    labelEn: 'Battery Lab',
    description: 'SMBus، مقاومة داخلية، 80% وتقارير',
    descriptionEn: 'SMBus, IR, 80% limit & reports',
    icon: BatteryCharging,
    group: 'labs',
  },
  {
    id: 'shop_gift',
    label: 'هدية: شهادة وضمان العميل',
    labelEn: 'Gift: Warranty Ticket',
    description: 'تذكرة A4 وحاسبة أرباح الورشة',
    descriptionEn: 'A4 ticket & profit calculator',
    icon: Gift,
    group: 'labs',
  },
  {
    id: 'kb',
    label: 'قاعدة المعرفة',
    labelEn: 'Knowledge Base',
    description: `${FAULT_PROFILES.length} حالة وطرق متعددة`,
    descriptionEn: `${FAULT_PROFILES.length} faults & workflows`,
    icon: BookOpen,
    group: 'tools',
  },
  {
    id: 'engine',
    label: 'مولّد المحرك',
    labelEn: 'Engine Builder',
    description: 'كود C و PowerShell و Linux',
    descriptionEn: 'C, PowerShell & Linux scripts',
    icon: Terminal,
    group: 'tools',
  },
  {
    id: 'controllers',
    label: 'المتحكمات و ROM',
    labelEn: 'Controllers & ROM',
    description: 'Flash ID و MPTools',
    descriptionEn: 'Flash ID & MPTools guide',
    icon: Cpu,
    group: 'tools',
  },
  {
    id: 'inventory',
    label: 'جرد الورشة',
    labelEn: 'Shop Inventory',
    description: 'إدارة دفعة 160+ هارد',
    descriptionEn: 'Manage 160+ drive batches',
    icon: HardDrive,
    group: 'tools',
  },
  {
    id: 'learn',
    label: 'تعلم (خريطة الشجرة)',
    labelEn: 'Learn (Button Tree)',
    description: 'كل قسم وكل زرار بيعمل إيه وإمتى',
    descriptionEn: 'Visual guide to every button',
    icon: GraduationCap,
    group: 'tools',
  },
];

const GROUP_LABELS: Record<'core' | 'labs' | 'tools', { ar: string; en: string }> = {
  core: { ar: 'التشغيل الرئيسي', en: 'CORE OPERATIONS' },
  labs: { ar: 'مختبرات v3.6', en: 'v3.6 SPECIALTY LABS' },
  tools: { ar: 'القواعد والأدوات', en: 'TOOLS & DATA' },
};

const VIEW_TITLES: Record<WorkspaceView, { ar: string; en: string }> = {
  auto_repair: { ar: 'التصليح التلقائي الذكي (بزر واحد)', en: 'Smart Auto Repair (One-Click)' },
  usb_eio: { ar: 'إصلاح جذري لخطأ EIO / Failed to probe ومحولات USB (YongzhenWeive)', en: 'USB Bridge / EIO & Failed-to-Probe Fix' },
  part_slow: { ar: 'مختبر أعطال التقسيم وتقطيع GB والبطء (2,000 سكربت)', en: 'Partition, Cut Exact GB & Slow Drive Lab' },
  safe_rom: { ar: 'مختبر السفتي مود / ROM Mode + حلول تقسيم On/Safe Mode', en: 'Safe / ROM Mode & On/Safe Partition Matrix' },
  github: { ar: 'مشروع GitHub v3.7 — 13,054 سكربت + Win .exe & Linux .deb متطابقين', en: 'GitHub Repo v3.7 — 13,054 Scripts + Full-Parity Win .exe & Linux .deb' },
  usb_flash: { ar: 'مختبر تصليح الفلاشات الشامل (USB Flash & SD)', en: 'Complete USB Flash & SD Repair Lab' },
  learn: { ar: 'تعلم — شجرة كل أقسام وزراير البرنامج', en: 'Learn — Visual Tree Guide of Every Section & Button' },
  analyzer: { ar: 'محلل الأعطال', en: 'Drive Fault Analyzer' },
  recovery: { ar: 'استوديو استرجاع البيانات المستقل (28+ صيغة — 100% READ-ONLY)', en: 'Standalone Data Recovery Studio (28+ Formats — READ-ONLY)' },
  firmware: { ar: 'مختبر السوفت وير: سحب .bin/ROM (ON/Safe) + تصليح FW + مقارنة SMART', en: 'Firmware Lab: ON/Safe .bin & ROM Dump + Donor Repair + SMART Diff' },
  branding: { ar: 'استوديو ختم وبصمة جينس', en: 'Genius Stamp & Warranty Branding' },
  battery: { ar: 'مختبر بطاريات اللاب توب (SMBus / مقاومة داخلية / حد 80%)', en: 'Laptop Battery Lab (SMBus / IR / 80% Limiter)' },
  shop_gift: { ar: 'هدية جينس: شهادة فحص وضمان العميل وحاسبة أرباح الورشة', en: 'Genius Gift: Customer Warranty Ticket & Profit Calculator' },
  kb: { ar: 'قاعدة المعرفة المحلية', en: 'Local Knowledge Base' },
  engine: { ar: 'مولّد محرك الويندوز ولينكس', en: 'Windows / Linux Engine Builder' },
  controllers: { ar: 'دليل المتحكمات و MPTools', en: 'Controllers & MPTools Directory' },
  inventory: { ar: 'جرد هاردات ورشة جينس', en: 'Genius Workshop Inventory' },
};

const DEFAULT_ENGINE_CONFIG: EngineConfig = {
  target: 'win_c',
  windowsDriveIndex: 2,
  linuxDevicePath: '/dev/sdb',
  partitionStyle: 'GPT',
  wipeMode: 'strong',
  wipeMb: 64,
  fileSystem: 'NTFS',
  volumeLabel: 'SSD_ZERO',
  includeSmartDump: true,
  includeTrimOrDiscard: true,
  includeSecurityErase: true,
  includeNvmeSanitize: true,
  includeSurfaceVerify: true,
};

function loadInitialDrives(): InventoryDrive[] {
  try {
    const raw = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const { isEn, toggleLang, t } = useLang();
  const [showSplash, setShowSplash] = useState(true);
  const [logoFailed, setLogoFailed] = useState(false);
  const [view, setView] = useState<WorkspaceView>('auto_repair');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light') return false;
      return true;
    } catch {
      return true;
    }
  });
  const [drives, setDrives] = useState<InventoryDrive[]>(loadInitialDrives);
  const [engineConfig, setEngineConfig] = useState<EngineConfig>(DEFAULT_ENGINE_CONFIG);
  const [kbFaultId, setKbFaultId] = useState<string | null>(null);
  const [pendingDraft, setPendingDraft] = useState<{
    model: string;
    capacityGb: string;
    symptom: string;
    faultId: string;
    controller: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(drives));
    } catch {
      // ignore storage quota
    }
  }, [drives]);

  const navigate = (next: WorkspaceView) => {
    setView(next);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendToEngine = (target: EngineTarget, devicePath?: string) => {
    setEngineConfig((prev) => {
      const next: EngineConfig = { ...prev, target };
      if (devicePath) {
        if (devicePath.startsWith('/dev/')) {
          next.linuxDevicePath = devicePath.replace(/p?\d+$/, '');
        } else if (/PhysicalDrive\d+/i.test(devicePath)) {
          const n = Number(devicePath.replace(/\D/g, ''));
          if (n >= 1 && n <= 31) next.windowsDriveIndex = n;
        }
      }
      return next;
    });
    navigate('engine');
  };

  const handleOpenFaultInKb = (faultId: string) => {
    setKbFaultId(faultId);
    navigate('kb');
  };

  const handleDraftFromAnalyzer = (payload: {
    model: string;
    capacityGb: string;
    symptom: string;
    faultId: string;
    controller: string;
  }) => {
    setPendingDraft(payload);
    navigate('inventory');
  };

  const handleDraftFromKb = (fault: FaultProfile) => {
    setPendingDraft({
      model: '',
      capacityGb: '',
      symptom: fault.shortTitle,
      faultId: fault.id,
      controller: '',
    });
    navigate('inventory');
  };

  const handleConsumeDraft = useCallback(() => {
    setPendingDraft(null);
  }, []);

  const handleAddDrive = (data: Omit<InventoryDrive, 'id' | 'updatedAt'>) => {
    const newDrive: InventoryDrive = {
      ...data,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setDrives((prev) => [newDrive, ...prev]);
    showToast(`تم تسجيل الهارد ${newDrive.tag} في الجرد المحلي`);
  };

  const handleBulkAdd = (batch: Array<Omit<InventoryDrive, 'id' | 'updatedAt'>>) => {
    const stamp = new Date().toISOString().slice(0, 10);
    const items: InventoryDrive[] = batch.map((item, i) => ({
      ...item,
      id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: stamp,
    }));
    setDrives((prev) => [...items, ...prev]);
    showToast(`تمت إضافة ${items.length} هارد إلى الجرد`);
  };

  const handleUpdateStatus = (id: string, status: DriveStatus) => {
    const stamp = new Date().toISOString().slice(0, 10);
    setDrives((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status, updatedAt: stamp } : d)),
    );
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    const stamp = new Date().toISOString().slice(0, 10);
    setDrives((prev) =>
      prev.map((d) => (d.id === id ? { ...d, notes, updatedAt: stamp } : d)),
    );
    showToast('تم حفظ الملاحظة');
  };

  const handleDeleteDrive = (id: string) => {
    setDrives((prev) => prev.filter((d) => d.id !== id));
    showToast('تم حذف السجل');
  };

  const handleReplaceAll = (items: InventoryDrive[]) => {
    setDrives(items);
    showToast(`تمت استعادة ${items.length} سجل من النسخة الاحتياطية`);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#09090B] text-slate-900 dark:text-zinc-100">
      {showSplash && <TypewriterSplash onFinish={() => setShowSplash(false)} />}

      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-0 z-50 h-screen w-64 shrink-0 flex flex-col bg-white dark:bg-[#0F0F13] transition-transform duration-200 lg:translate-x-0 ${
          isEn
            ? `left-0 border-r border-slate-200 dark:border-zinc-800 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`
            : `right-0 border-l border-slate-200 dark:border-zinc-800 ${mobileNavOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => navigate('auto_repair')}
            className={`flex items-center gap-2.5 cursor-pointer min-w-0 ${isEn ? 'text-left' : 'text-right'}`}
          >
            <div className="w-12 h-8 rounded-lg overflow-hidden border border-red-600/60 bg-[#09090B] shrink-0 flex items-center justify-center shadow-sm shadow-red-950/60">
              {!logoFailed ? (
                <img
                  src={GENIUS_LOGO_URL}
                  alt={t('شعار EGENIUS NEMESIS v3.6', 'EGENIUS NEMESIS v3.6 logo')}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Cpu className="w-4 h-4 text-red-500" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-100 whitespace-nowrap leading-tight">
                {t('جينس Lab', 'Genius Lab')}
              </div>
              <div className="text-[10px] font-mono text-red-600 dark:text-red-500 leading-tight">
                v3.7 · 13,054 Scripts
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200 cursor-pointer"
            aria-label={t('إغلاق القائمة', 'Close menu')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-4 overflow-y-auto" aria-label={t('الأقسام الرئيسية', 'Main navigation')}>
          {(['core', 'labs', 'tools'] as const).map((groupKey) => {
            const items = NAV_ITEMS.filter((item) => item.group === groupKey);
            return (
              <div key={groupKey} className="space-y-1">
                <div className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-slate-400 dark:text-zinc-500">
                  {isEn ? GROUP_LABELS[groupKey].en : GROUP_LABELS[groupKey].ar}
                </div>
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${isEn ? 'text-left' : 'text-right'} ${
                        active
                          ? 'bg-red-50 dark:bg-[#2A0D10] text-red-700 dark:text-red-400 border border-red-200/70 dark:border-red-600/60'
                          : 'text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-[#191920] border border-transparent'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold whitespace-nowrap truncate">
                          {isEn ? item.labelEn : item.label}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                          {isEn ? item.descriptionEn : item.description}
                        </div>
                      </div>
                      {item.id === 'inventory' && drives.length > 0 && (
                        <span className="font-mono text-[11px] tabular text-slate-500 dark:text-zinc-400 shrink-0">
                          {drives.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Footer Controls */}
        <div className="p-3 border-t border-slate-200 dark:border-zinc-800 space-y-1.5">
          <button
            type="button"
            onClick={toggleLang}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-[#220C10] hover:bg-red-100 dark:hover:bg-[#2F1016] border border-red-200/60 dark:border-red-900/60 transition-colors cursor-pointer"
          >
            <span>{isEn ? 'اللغة: العربية (RTL)' : 'Language: English (LTR)'}</span>
            <Languages className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-[#191920] transition-colors cursor-pointer"
          >
            <span>{isDark ? t('الوضع النهاري', 'Light Mode') : t('الوضع الليلي', 'Dark Mode')}</span>
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <p className="px-3 text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
            {t('جينس (م/احمد شريف) · v3.6', 'Genius (Eng. Ahmed Sherif) · v3.6')}
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b-2 border-red-600/80 bg-white/95 dark:bg-[#0E0E12]/95 backdrop-blur-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -mr-2 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-[#18181F] rounded-lg cursor-pointer"
              aria-label={t('فتح القائمة', 'Open menu')}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-red-600 dark:text-red-500 font-semibold hidden sm:inline">
                {t('جينس', 'Genius')}
              </span>
              <span className="text-slate-400 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-zinc-100 truncate">
                {isEn ? VIEW_TITLES[view].en : VIEW_TITLES[view].ar}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-red-600 dark:text-red-400 border border-red-300 dark:border-red-800/70 bg-red-50/70 dark:bg-[#220C10] hover:bg-red-100 dark:hover:bg-[#311117] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              title={t('Switch to English', 'التبديل للعربية')}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{isEn ? 'عربي' : 'EN'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('auto_repair')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700 hover:border-red-500 hover:bg-slate-100 dark:hover:bg-[#191920] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-red-500" />
              <span>{t('تصليح تلقائي', 'Auto Repair')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('github')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer animate-genius-glow"
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>{t('حزمة v3.7 (13,054)', 'v3.7 Pack (13,054)')}</span>
            </button>
          </div>
        </header>

        {/* Workspace Viewport */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          <BackgroundDriveMonitor onNavigate={navigate} />
          {view === 'auto_repair' && <AutoRepairView />}
          {view === 'usb_eio' && <UsbEioFixView />}
          {view === 'part_slow' && <PartitionSlowLabView />}
          {view === 'safe_rom' && <SafeRomModeView />}
          {view === 'usb_flash' && <UsbFlashLabView />}
          {view === 'github' && <GitHubBundleView />}
          {view === 'recovery' && <DataRecoveryView />}
          {view === 'firmware' && <FirmwareHealthView />}
          {view === 'branding' && <BrandingView />}
          {view === 'battery' && <BatteryLabView />}
          {view === 'shop_gift' && <ShopGiftCertificateView />}
          {view === 'analyzer' && (
            <AnalyzerView
              onSendToEngine={handleSendToEngine}
              onLogToInventory={handleDraftFromAnalyzer}
              onOpenFaultInKb={handleOpenFaultInKb}
            />
          )}
          {view === 'kb' && (
            <KnowledgeBaseView
              key={kbFaultId || 'default-kb'}
              initialFaultId={kbFaultId}
              onSendToEngine={(target) => handleSendToEngine(target)}
              onLogToInventory={handleDraftFromKb}
            />
          )}
          {view === 'engine' && (
            <EngineBuilderView
              config={engineConfig}
              onChangeConfig={setEngineConfig}
            />
          )}
          {view === 'controllers' && (
            <ControllersView onOpenFaultInKb={handleOpenFaultInKb} />
          )}
          {view === 'inventory' && (
            <InventoryView
              drives={drives}
              onAddDrive={handleAddDrive}
              onBulkAdd={handleBulkAdd}
              onUpdateStatus={handleUpdateStatus}
              onUpdateNotes={handleUpdateNotes}
              onDeleteDrive={handleDeleteDrive}
              onReplaceAll={handleReplaceAll}
              pendingDraft={pendingDraft}
              onConsumeDraft={handleConsumeDraft}
            />
          )}
          {view === 'learn' && <LearnTreeView onNavigate={navigate} />}
        </main>
      </div>

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
