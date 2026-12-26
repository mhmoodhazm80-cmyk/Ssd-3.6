import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  GraduationCap,
  Search,
  Sparkles,
} from 'lucide-react';
import { useLang } from '../context/LangContext';
import { WorkspaceView } from '../types/ssd';

interface TreeButtonNode {
  id: string;
  labelAr: string;
  labelEn: string;
  whatAr: string;
  whatEn: string;
  whenAr: string;
  whenEn: string;
  tipAr: string;
  tipEn: string;
}

interface TreeSectionNode {
  id: WorkspaceView | string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  color: string;
  buttons: TreeButtonNode[];
}

const LEARN_TREE: TreeSectionNode[] = [
  {
    id: 'auto_repair',
    titleAr: 'التصليح التلقائي + إعادة الكتابة الكاملة',
    titleEn: 'Auto Repair & Full Rewrite',
    summaryAr: 'أول مكان تبدأ منه لما يجيلك هارد واقف أو مهيس.',
    summaryEn: 'Your first stop when a drive lands on the bench dead or stuck.',
    color: 'border-red-500/70 text-red-400',
    buttons: [
      {
        id: 'auto_fix',
        labelAr: 'تصليح فوري ذكي',
        labelEn: 'Smart Auto Repair',
        whatAr: 'بيفحص الهارد، يفك القفل، يمسح جداول التقسيم البايظة، ويعيد تهيئته GPT/NTFS.',
        whatEn: 'Scans the drive, clears read-only locks, wipes broken headers, and rebuilds GPT/NTFS.',
        whenAr: 'هارد مش عايز يتقسم أو واقف على RAW ومش محتاج منه بيانات.',
        whenEn: 'Use on RAW or un-partitionable drives when data is NOT needed.',
        tipAr: 'خلي بالك: بيمسح كل اللي على الهارد.',
        tipEn: 'Warning: wipes all data on the target disk.',
      },
      {
        id: 'full_rewrite',
        labelAr: 'إعادة كتابة الهارد بالكامل (0x00)',
        labelEn: 'Full Drive Rewrite (0x00)',
        whatAr: 'بيكتب أصفار على كل قطاع من أول بايت لآخر بايت بسرعة عالية (16MB).',
        whatEn: 'Zero-fills every single sector from byte 0 to the end using 16MB direct buffers.',
        whenAr: 'هارد بطيء جداً، عليه باد بلوك وهمي (Pending)، أو التصفير السريع ما نفعش.',
        whenEn: 'Slow SSD/HDD, pending logical bad sectors, or stubborn controller stalls.',
        tipAr: 'على الهاردات الميكانيكية بيرجع الصحة فعلياً لو الباد لوجيكال.',
        tipEn: 'Often clears logical Pending sectors on HDDs.',
      },
      {
        id: 'format_remove_4g',
        labelAr: 'فرمتة كاملة + إزالة 4GB',
        labelEn: 'Format All + Remove 4GB',
        whatAr: 'بيمسح كل حاجة ويقص 4 جيجا من البداية أو النهاية ويعمل بارتيشن نظيف على الباقي.',
        whatEn: 'Wipes everything, leaves 4GB unallocated (head or tail), and formats the healthy rest.',
        whenAr: 'هارد بيقف في أول الفورمات أو آخره بسبب تلف مساحة صغيرة.',
        whenEn: 'Drives that always choke formatting the first or last few gigabytes.',
        tipAr: 'حيلة ورشة مجربة: 4GB غالباً بتعالج منطقة التلف وتخلي الهارد يشتغل تمام.',
        tipEn: 'Classic bench trick: isolating 4GB frequently gets stuck drives running cleanly.',
      },
    ],
  },
  {
    id: 'safe_rom',
    titleAr: 'سفتي مود / ROM + سحب وزرع',
    titleEn: 'Safe / ROM Mode & Full ROM',
    summaryAr: 'لو الوضع العادي ON فشل، هنا مكان القفلة وملفات الـ ROM.',
    summaryEn: 'When normal ON mode refuses, short-pin ROM mode and flashing live here.',
    color: 'border-amber-500/70 text-amber-400',
    buttons: [
      {
        id: 'rom_pull_on',
        labelAr: 'سحب ROM كامل (ON / Safe)',
        labelEn: 'Pull Full ROM (ON / Safe)',
        whatAr: 'بيجرب يسحب الروم في الوضع العادي ON؛ لو مقفول أو فاضي بيقولك تدخل قفلة Safe Mode فوراً.',
        whatEn: 'Attempts ON-mode dump first; if locked/empty, guides you straight into PCB short Safe Mode.',
        whenAr: 'قبل أي تجربة تفليش أو تغيير بوردة هارد.',
        whenEn: 'Always run before flashing firmware or swapping a PCB.',
        tipAr: 'في هاردات WD احتفظ بملف الـ ROM لأنه فيه معايرة الرؤوس.',
        tipEn: 'On WD HDDs, PCB ROM holds head adaptives — never lose it.',
      },
      {
        id: 'bin_pull_on',
        labelAr: 'سحب ملف .bin (ON / Safe)',
        labelEn: 'Pull Firmware .bin (ON / Safe)',
        whatAr: 'بيسحب نسخة الفيرموير بصيغة .bin بكذا طريقة، ولو الوضع العادي رفض بيوجهك للقفلة.',
        whatEn: 'Extracts firmware .bin via multiple strategies with automatic Safe-Mode fallback.',
        whenAr: 'عايز تاخد نسخة احتياطية أو تصلح ملف تالف من واحد سليم.',
        whenEn: 'When backing up FW or preparing a healthy-donor repair.',
        tipAr: 'اربط الهارد SATA/M.2 مباشر مش عبر راك USB.',
        tipEn: 'Use direct SATA/M.2 rather than a USB caddy.',
      },
      {
        id: 'rom_flash',
        labelAr: 'زرع ملف ROM كامل',
        labelEn: 'Flash Full ROM File',
        whatAr: 'بيكتب ملف ROM كامل بعد حساب SHA-256 ومطابقة الحجم.',
        whatEn: 'Writes a verified full ROM image after SHA-256 and size checks.',
        whenAr: 'بعد ما تتأكد إن الملف مطابق 100% لنفس الموديل ونفس شريحة الفلاش.',
        whenEn: 'Only after verifying exact model & NAND Flash ID match.',
        tipAr: 'أي ملف غلط ممكن يموت البوردة — راجع الرقمين مرتين.',
        tipEn: 'Double-check Flash ID — mismatched ROM can brick the board.',
      },
    ],
  },
  {
    id: 'firmware',
    titleAr: 'السوفت والهيلث + تصليح FW + SMART',
    titleEn: 'Firmware Repair & SMART',
    summaryAr: 'تصليح ملف تالف من سليم ومقارنة SMART بالرسم.',
    summaryEn: 'Repair corrupted firmware from a healthy donor and visually diff SMART.',
    color: 'border-rose-500/70 text-rose-400',
    buttons: [
      {
        id: 'fw_repair',
        labelAr: 'تصليح فيرموير ذكي (سليم + تالف)',
        labelEn: 'Smart FW Repair (Donor + Bad)',
        whatAr: 'ياخد ملف سليم وملف تالف، يصلّح الكتل البايظة ويحافظ على بيانات الجهاز ويطلعلك _repaired.bin.',
        whatEn: 'Compares healthy donor with damaged file, repairs corrupted blocks, outputs _repaired.bin.',
        whenAr: 'لما يكون عندك نفس الهارد سليم وعايز تعالج ملف التاني.',
        whenEn: 'When you have a matching healthy donor image.',
        tipAr: 'بعد التصليح افحص SHA-256 وخريطة القطاعات قبل الزرع.',
        tipEn: 'Review SHA-256 and sector diff summary before flashing.',
      },
      {
        id: 'smart_pull_cmp',
        labelAr: 'سحب ومقارنة SMART',
        labelEn: 'Pull & Compare SMART',
        whatAr: 'بيسحب ملفات SMART بصيغ txt/json/csv ويقارن ملفين برسوم بيانية واضحة.',
        whatEn: 'Exports SMART in txt/json/csv and renders visual comparison charts.',
        whenAr: 'قبل وبعد الإصلاح عشان تثبت للعميل الفرق بالأرقام.',
        whenEn: 'Before and after repair to prove health delta with numbers.',
        tipAr: 'ركز على Pending و Reallocated و Percentage Used.',
        tipEn: 'Watch Pending, Reallocated, and Percentage Used first.',
      },
    ],
  },
  {
    id: 'usb_flash',
    titleAr: 'مختبر الفلاشات الجديد (USB Flash)',
    titleEn: 'USB Flash Drive Lab',
    summaryAr: 'كل أعطال الفلاشات وكروت الميموري في مكان واحد.',
    summaryEn: 'Every USB flash & SD card repair workflow in one dedicated tab.',
    color: 'border-emerald-500/70 text-emerald-400',
    buttons: [
      {
        id: 'uf_vidpid',
        labelAr: 'كشف VID:PID والمتحكم',
        labelEn: 'Detect VID:PID',
        whatAr: 'يعرفك الفلاشة شريحتها إيه بالظبط (Phison / SMI / Alcor / ChipsBank).',
        whatEn: 'Reveals the real USB controller chip behind the casing.',
        whenAr: 'أول ما الفلاشة تقرأ 0MB أو No Media أو تتفرمت وترجع مقفولة.',
        whenEn: 'First step for 0MB, No Media, or stubborn Write-Protect.',
        tipAr: 'VID:PID هو مفتاحك الوحيد لاختيار أداة MPTool الصح.',
        tipEn: 'Always match the MP tool by VID:PID, not plastic brand.',
      },
      {
        id: 'uf_letter',
        labelAr: 'إظهار الفلاشة المخفية',
        labelEn: 'Assign Drive Letter',
        whatAr: 'بيدي الفلاشة حرف درايف جديد لو ظاهرة في Disk Management فقط.',
        whatEn: 'Assigns a missing drive letter when visible only in Disk Management.',
        whenAr: 'الفلاشة بتطلع صوت توصيل ومش باينة جنب بارتيشناتك.',
        whenEn: 'Drive chimes on plug-in but doesn’t appear in Explorer.',
        tipAr: 'لو طلب فورمات بعدها جرب زر إصلاح RAW الأول.',
        tipEn: 'If Windows asks to format, run RAW repair before wiping.',
      },
      {
        id: 'uf_raw',
        labelAr: 'إصلاح RAW + استرجاع داتا',
        labelEn: 'RAW Repair & RO Rescue',
        whatAr: 'يصلح جدول الملفات بدون مسح أو يسحب الصور والملفات بوضع قراءة فقط.',
        whatEn: 'Fixes corrupted FAT/exFAT/NTFS metadata or rescues files read-only.',
        whenAr: 'الفلاشة عليها ملفات عميل مهمة وبتقولك Format disk.',
        whenEn: 'Important client data on a stick demanding format.',
        tipAr: 'اوعى تدوس Format قبل ما تجرب الزرار ده.',
        tipEn: 'Never format before attempting read-only rescue.',
      },
    ],
  },
  {
    id: 'recovery',
    titleAr: 'استوديو استرجاع البيانات',
    titleEn: 'Data Recovery Studio',
    summaryAr: 'قراءة فقط 100% — مستحيل يكتب حرف على هارد العميل.',
    summaryEn: '100% READ-ONLY — never writes a single byte to the client drive.',
    color: 'border-cyan-500/70 text-cyan-400',
    buttons: [
      {
        id: 'rec_all',
        labelAr: 'زرار واحد: استرجاع كل حاجة',
        labelEn: 'One-Click Full Rescue',
        whatAr: 'بيقفل الهارد قراءة فقط ويشغل سلسلة فحص وتصنيف لـ 28+ صيغة ملفات.',
        whatEn: 'Locks target RO and runs chained carving across 28+ file signatures.',
        whenAr: 'هارد اتفرمت بالغلط أو بارتيشن اختفى فجأة.',
        whenEn: 'Accidental format or vanished partition.',
        tipAr: 'مسار الحفظ لازم يكون على هارد تاني مختلف تماماً.',
        tipEn: 'Always save recovered files onto a separate drive.',
      },
      {
        id: 'rec_clone',
        labelAr: 'تصوير بايت بايت (.img)',
        labelEn: 'Byte-by-Byte Clone (.img)',
        whatAr: 'بيعمل نسخة خام كاملة من الهارد التعبان مع تخطي القطاعات الميتة.',
        whatEn: 'Creates a raw image skipping bad sectors with multi-pass retries.',
        whenAr: 'هارد بيعمل صوت أو بيفصل وتخاف يموت وأنت بتفحصه.',
        whenEn: 'Clicking or dropping drives where you only get one shot.',
        tipAr: 'صوّره الأول، وبعدين استرجع براحتك من الصورة.',
        tipEn: 'Image first, then recover safely from the image file.',
      },
    ],
  },
  {
    id: 'usb_eio',
    titleAr: 'إصلاح EIO و Failed to probe',
    titleEn: 'USB Bridge & EIO Fix',
    summaryAr: 'حل مباشر لرسالة Error wiping device / udisks-error-quark.',
    summaryEn: 'Direct fix for Error wiping device & udisks-error-quark failures.',
    color: 'border-orange-500/70 text-orange-400',
    buttons: [
      {
        id: 'eio_probe',
        labelAr: 'فحص EIO وفصل الجسر',
        labelEn: 'Fix EIO & Probe Reset',
        whatAr: 'بيوقف تعليق UAS ويعيد قراءة أول ومنتصف الهارد ليحدد المشكلة في الكابل ولا الهارد.',
        whatEn: 'Resets UAS bridge hangs and probes LBA 0 vs mid-disk to isolate cable vs drive.',
        whenAr: 'أول ما تطلع رسالة Input/output error أو Failed to probe.',
        whenEn: 'Whenever you see I/O errors or Failed-to-probe popups.',
        tipAr: '90% من وقت خطأ YongzhenWeive بيتحل لما تشيل الكابل وتركب SATA مباشر.',
        tipEn: 'Bypassing cheap USB caddies to direct SATA fixes most cases instantly.',
      },
    ],
  },
  {
    id: 'battery',
    titleAr: 'مختبر البطاريات (SMBus)',
    titleEn: 'Laptop Battery Lab',
    summaryAr: 'قراءة صحة البطارية، الدورات، الخلايا، وحد الشحن 80%.',
    summaryEn: 'Battery health, cycle counts, cell voltages, and 80% charge limiter.',
    color: 'border-lime-500/70 text-lime-400',
    buttons: [
      {
        id: 'bat_scan',
        labelAr: 'فحص صحة + تقرير HTML',
        labelEn: 'Full Scan & HTML Report',
        whatAr: 'يقرأ السعة التصميمية مقابل الحالية وعدد الدورات ويطلع تقرير نظيف للعميل.',
        whatEn: 'Reads design vs full capacity, cycles, and exports a clean client report.',
        whenAr: 'فحص لابتوب قبل البيع أو شكوى العميل إن الشحن بيخلص بسرعة.',
        whenEn: 'Pre-sale laptop QA or rapid battery drain complaints.',
        tipAr: 'صحة أقل من 70% معناها البطارية بتنهار فعلياً وتحتاج تغيير.',
        tipEn: 'Below 70% health means practical runtime has degraded significantly.',
      },
    ],
  },
  {
    id: 'scripts',
    titleAr: 'مكتبة الـ 13,054 سكربت + الفحص الخلفي',
    titleEn: '13,054 Scripts & Auto Intelligence',
    summaryAr: 'قاعدة بيانات ضخمة بتعرف نوع الهارد وترشحلك السكربت الناجح.',
    summaryEn: 'Built-in hardware database matches drives to winning scripts automatically.',
    color: 'border-purple-500/70 text-purple-400',
    buttons: [
      {
        id: 'sc_run',
        labelAr: 'بحث وتشغيل فوري',
        labelEn: 'Search & Run Directly',
        whatAr: 'فلتر باسم المتحكم أو العطل (ROM / .bin / Flash / Rewrite / Partition) وشغل السكربت بضغطة.',
        whatEn: 'Filter by controller or fault family and execute scripts with one click.',
        whenAr: 'جربت الطريقة الأساسية وعايز تجرّب بدائل متخصصة لنفس الشريحة.',
        whenEn: 'When standard actions miss and you want vendor-specific retries.',
        tipAr: 'تابع شريط التحليل فوق — هو بيرشحلك السكربت الصح أوتوماتيك.',
        tipEn: 'Watch the top Drive Intelligence bar for instant matched recommendations.',
      },
    ],
  },
];

interface LearnTreeViewProps {
  onNavigate?: (view: WorkspaceView) => void;
}

export const LearnTreeView: React.FC<LearnTreeViewProps> = ({ onNavigate }) => {
  const { isEn, t } = useLang();
  const [expandedIds, setExpandedIds] = useState<string[]>(['auto_repair', 'safe_rom', 'usb_flash']);
  const [selectedNode, setSelectedNode] = useState<{
    section: TreeSectionNode;
    btn: TreeButtonNode;
  }>({
    section: LEARN_TREE[0],
    btn: LEARN_TREE[0].buttons[0],
  });
  const [query, setQuery] = useState('');

  const toggleSection = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const q = query.trim().toLowerCase();
  const visibleTree = LEARN_TREE.map((sec) => ({
    ...sec,
    buttons: q
      ? sec.buttons.filter(
          (b) =>
            b.labelAr.toLowerCase().includes(q) ||
            b.labelEn.toLowerCase().includes(q) ||
            b.whatAr.toLowerCase().includes(q) ||
            b.whatEn.toLowerCase().includes(q),
        )
      : sec.buttons,
  })).filter(
    (sec) =>
      !q ||
      sec.buttons.length > 0 ||
      sec.titleAr.toLowerCase().includes(q) ||
      sec.titleEn.toLowerCase().includes(q),
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="rounded-2xl border border-red-500/40 bg-gradient-to-l from-[#1C0A0E] via-[#111116] to-[#0B0B0F] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-red-400 text-xs font-semibold">
            <GraduationCap className="w-4 h-4" />
            <span>{t('دليل الورشة التفاعلي', 'Interactive Bench Manual')}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            {t('تعلم — شجرة كل أقسام وزراير جينس', 'Learn — Visual Map of Every Section & Button')}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300">
            {t(
              'دوس على أي قسم أو زرار في الشجرة وهقولك بيعمل إيه بالظبط وإمتى تشغله — كلام ورشة صافي بدون رغي.',
              'Click any branch or button in the tree for straight, shop-floor answers on what it does and when to press it.',
            )}
          </p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('ابحث عن زرار أو عطل...', 'Search button or fault...')}
            className="w-full pl-3 pr-9 py-2 rounded-lg text-xs bg-[#09090D] border border-zinc-700 text-white focus:border-red-500 outline-none"
          />
        </div>
      </div>

      {/* Tree + Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Visual Interactive Tree */}
        <div className="lg:col-span-6 space-y-3">
          {visibleTree.map((sec) => {
            const open = expandedIds.includes(sec.id) || Boolean(q);
            return (
              <div
                key={sec.id}
                className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#101015] overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className={`w-full px-4 py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#17171F] transition-colors ${
                    isEn ? 'text-left' : 'text-right'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GitBranch className="w-4 h-4 shrink-0 text-red-500" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                        {isEn ? sec.titleEn : sec.titleAr}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                        {isEn ? sec.summaryEn : sec.summaryAr}
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                      open ? 'rotate-180 text-red-400' : ''
                    }`}
                  />
                </button>

                {open && (
                  <div className="px-4 pb-3 pt-1 space-y-2 border-t border-slate-100 dark:border-zinc-800/80">
                    {sec.buttons.map((b) => {
                      const isSel = selectedNode.btn.id === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedNode({ section: sec, btn: b })}
                          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs transition-all duration-150 cursor-pointer ${
                            isEn ? 'text-left pl-4' : 'text-right pr-4'
                          } ${
                            isSel
                              ? 'bg-red-600 text-white border-red-500 translate-x-0 shadow-md shadow-red-950/60'
                              : 'bg-slate-50 dark:bg-[#171720] text-slate-800 dark:text-zinc-200 border-slate-200 dark:border-zinc-700/80 hover:border-red-500/60'
                          }`}
                        >
                          <span className="font-mono opacity-60 shrink-0">├─</span>
                          <span className="font-semibold flex-1 truncate">
                            {isEn ? b.labelEn : b.labelAr}
                          </span>
                          {isEn ? (
                            <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                          ) : (
                            <ChevronLeft className="w-3.5 h-3.5 shrink-0 opacity-70" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Node Explanation Card (Sticky) */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div
            key={selectedNode.btn.id}
            className="rounded-2xl border border-red-500/50 bg-[#0D0D12] p-6 space-y-5 shadow-xl shadow-black/40 animate-fade-in"
          >
            <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-4">
              <div>
                <div className="text-[11px] font-semibold text-red-400">
                  {isEn ? selectedNode.section.titleEn : selectedNode.section.titleAr}
                </div>
                <h3 className="text-xl font-bold text-white mt-0.5">
                  {isEn ? selectedNode.btn.labelEn : selectedNode.btn.labelAr}
                </h3>
              </div>
              <Sparkles className="w-6 h-6 text-red-500 shrink-0" />
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#15151D] border border-zinc-800 space-y-1">
                <div className="text-[11px] font-bold text-emerald-400">
                  {t('بيعمل إيه؟', 'What it actually does')}
                </div>
                <p className="text-sm text-zinc-100 leading-relaxed">
                  {isEn ? selectedNode.btn.whatEn : selectedNode.btn.whatAr}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#15151D] border border-zinc-800 space-y-1">
                <div className="text-[11px] font-bold text-amber-400">
                  {t('إمتى تدوس عليه؟', 'When to press it')}
                </div>
                <p className="text-sm text-zinc-100 leading-relaxed">
                  {isEn ? selectedNode.btn.whenEn : selectedNode.btn.whenAr}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#1F0C10] border border-red-800/60 space-y-1">
                <div className="text-[11px] font-bold text-red-400">
                  {t('نصيحة معلم', 'Bench Rule')}
                </div>
                <p className="text-sm text-red-100 leading-relaxed font-medium">
                  {isEn ? selectedNode.btn.tipEn : selectedNode.btn.tipAr}
                </p>
              </div>
            </div>

            {onNavigate &&
              ['auto_repair', 'safe_rom', 'firmware', 'usb_flash', 'recovery', 'usb_eio', 'battery'].includes(
                selectedNode.section.id,
              ) && (
                <button
                  type="button"
                  onClick={() => onNavigate(selectedNode.section.id as WorkspaceView)}
                  className="w-full py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {t('افتح القسم ده الآن ←', 'Open this section now →')}
                </button>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};
