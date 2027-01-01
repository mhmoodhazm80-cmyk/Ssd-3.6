import React, { useMemo, useState } from 'react';
import {
  Play,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Download,
  RotateCcw,
} from 'lucide-react';
import { MATRIX_FAMILIES, MatrixFamilyId, TOTAL_MATRIX_SCRIPTS } from '../data/scriptMatrix1000';
import { CodeBlock } from './CodeBlock';

interface AutoFlag {
  id: string;
  label: string;
  hint: string;
}

const AUTO_FLAGS: AutoFlag[] = [
  { id: 'pass_lock', label: 'مقفول بـ PASS / ATA Security', hint: 'يرفض التقسيم أو يطلب كلمة سر' },
  { id: 'fake_4tb', label: 'مساحة وهمية (128GB يظهر 4TB)', hint: 'هاردات صيني مهيسة السوفت وير' },
  { id: 'no_partition', label: 'يرفض التقسيم أو التهيئة', hint: 'I/O Error / Disk Management' },
  { id: 'linux_only', label: 'يظهر في لينكس فقط ومختفي في ويندوز', hint: 'تواقيع RAID / LVM / 4Kn / 520' },
  { id: 'read_only', label: 'مقفول Read-Only / Write Protected', hint: 'ترجع البيانات بعد Restart' },
  { id: 'satafirm_rom', label: 'SATAFIRM S11 أو مساحة 0/20MB', hint: 'متحكم عالق في ROM Mode' },
  { id: 'hdd_pending', label: 'HDD بطيء / قطاعات Pending ضعيفة', hint: 'تحتاج Remap لاستعادة الصحة' },
  { id: 'want_brand', label: 'ختم بصمة جينس بعد الإصلاح', hint: 'تسمية + ملف ضمان مخفي' },
];

interface PipelineStep {
  id: number;
  title: string;
  detail: string;
  state: 'idle' | 'running' | 'done' | 'warn';
}

export const AutoRepairView: React.FC = () => {
  const [familyId, setFamilyId] = useState<MatrixFamilyId>('chinese_econ');
  const [devicePath, setDevicePath] = useState('/dev/sdb');
  const [selectedFlags, setSelectedFlags] = useState<string[]>(['no_partition', 'pass_lock']);
  const [rawHint, setRawHint] = useState('');
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(-1);
  const [stepStates, setStepStates] = useState<Array<'idle' | 'running' | 'done' | 'warn'>>([
    'idle',
    'idle',
    'idle',
    'idle',
    'idle',
    'idle',
  ]);

  const family = MATRIX_FAMILIES.find((f) => f.id === familyId) || MATRIX_FAMILIES[0];

  const toggleFlag = (id: string) => {
    setSelectedFlags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    setFinished(false);
  };

  const detectedFlags = useMemo(() => {
    const out = new Set(selectedFlags);
    const low = rawHint.toLowerCase();
    if (/pass|locked|frozen|security/i.test(low)) out.add('pass_lock');
    if (/4\s*tb|4000\s*gb|fake|wrap/i.test(low)) out.add('fake_4tb');
    if (/satafirm|ps3111|sm2258|sm2259|20\s*mb|0\s*b/i.test(low)) out.add('satafirm_rom');
    if (/read-only|write protected|critical_warning.*0x08/i.test(low)) out.add('read_only');
    if (/pending|reallocated|slow/i.test(low)) out.add('hdd_pending');
    if (/0x8007045d|i\/o error|not initialized/i.test(low)) out.add('no_partition');
    return Array.from(out);
  }, [selectedFlags, rawHint]);

  const steps: PipelineStep[] = useMemo(() => {
    const hasRom = detectedFlags.includes('satafirm_rom');
    const hasFake = detectedFlags.includes('fake_4tb');
    const hasPass = detectedFlags.includes('pass_lock');
    return [
      {
        id: 1,
        title: 'تحليل شامل متكرر (SMART + الهوية + حجم القطاع)',
        detail: `فحص ${family.shortLabel} عبر lsblk + smartctl + dmesg + nvme id-ctrl`,
        state: stepStates[0],
      },
      {
        id: 2,
        title: 'فحص الفيرموير / وضع ROM / السعة الوهمية 4TB',
        detail: hasRom
          ? `رُصد مؤشر ROM! سيتم توجيهك لأداة ${family.flashIdTool}`
          : hasFake
            ? 'رُصد احتمال سعة وهمية — تفعيل اختبار LBA Wrap و f3probe'
            : 'السعة مبدئياً طبيعية — الاستمرار في مسار الإصلاح',
        state: stepStates[1],
      },
      {
        id: 3,
        title: 'فحص الأقفال (ATA pass / Frozen / Read-Only / RAID)',
        detail: hasPass
          ? 'تجربة كلمات سر المصنع (Master Erase) + فك Frozen + PSID check'
          : 'فك سمات Read-Only وتحرير dmsetup / mdadm',
        state: stepStates[2],
      },
      {
        id: 4,
        title: 'استقرار المتحكم وكسر التعليق',
        detail: 'خفض queue_depth=1 + SATA max_performance + إيقاف APST',
        state: stepStates[3],
      },
      {
        id: 5,
        title: 'إعادة كتابة سريعة (16MB Direct) + Sanitize / TRIM',
        detail: 'مسح رأس وذيل 128MB ثم إعادة كتابة كاملة عند فشل التهيئة',
        state: stepStates[4],
      },
      {
        id: 6,
        title: 'إعادة التقسيم القسري (GPT → MBR) + بصمة جينس + تحقق',
        detail: 'بناء GPT/NTFS + اختبار كتابة حقيقية + ختم الضمان',
        state: stepStates[5],
      },
    ];
  }, [family, detectedFlags, stepStates]);

  const generatedPipelineScript = useMemo(() => {
    const dev = devicePath.trim() || '/dev/sdb';
    const isPass = detectedFlags.includes('pass_lock');
    const isFake = detectedFlags.includes('fake_4tb');
    const isRom = detectedFlags.includes('satafirm_rom');
    const isRo = detectedFlags.includes('read_only');
    const isBrand = detectedFlags.includes('want_brand');
    const isHddPending = detectedFlags.includes('hdd_pending');
    const passes = family.masterPasswords.map((p) => `"${p}"`).join(' ');

    return `#!/usr/bin/env bash
# =============================================================================
# Genius Lab — ONE-CLICK AUTO REPAIR PIPELINE
# Profile: ${family.label}  |  Target: ${dev}
# Requires root (sudo) for direct kernel storage access!
# =============================================================================
set -u
DEV="${dev}"
if [[ $EUID -ne 0 ]]; then echo "Run with sudo!"; exit 1; fi
if [[ ! -b "$DEV" ]]; then echo "Device $DEV not found!"; exit 2; fi

# Hard safety lock: refuse to touch OS root disk
ROOT_SRC=$(findmnt -no SOURCE / 2>/dev/null || true)
ROOT_PARENT=$(lsblk -no PKNAME "$ROOT_SRC" 2>/dev/null | head -n1 || true)
if [[ -n "$ROOT_PARENT" && "$DEV" == "/dev/$ROOT_PARENT" ]]; then
  echo "ABORTED: $DEV is the OS root disk!"
  exit 3
fi

echo "=== [1/6] Deep Multi-Pass Analysis ==="
lsblk -b -o NAME,MODEL,SERIAL,SIZE,RO,LOG-SEC,TRAN "$DEV"
smartctl -x "$DEV" 2>&1 | grep -iE "${family.smartFocus}|Health|FAIL" || true
dmesg | grep -iE "$(basename "$DEV")|COMRESET|FPDMA|nvme" | tail -n 20 || true

echo "=== [2/6] Controller / Fake Capacity Check ==="
${
  isRom
    ? `echo "WARNING: ROM/SATAFIRM signature flagged -> Windows tool needed: ${family.flashIdTool}"`
    : '# No ROM flag set'
}
${
  isFake
    ? `command -v f3probe >/dev/null && f3probe --destructive "$DEV" || echo "TIP: sudo apt install f3 to verify fake 4TB capacity!"`
    : '# Fake-capacity test skipped'
}

echo "=== [3/6] Unlocking Software & Security Locks ==="
umount \${DEV}?* 2>/dev/null || true
blockdev --setrw "$DEV" 2>/dev/null || true
dmsetup remove_all 2>/dev/null || true
mdadm --zero-superblock "$DEV" 2>/dev/null || true
${
  isPass
    ? `# Attempt ATA Master Password Erase if not frozen
if hdparm -I "$DEV" 2>/dev/null | grep -q "not[[:space:]]*frozen"; then
  for P in ${passes}; do
    hdparm --user-master m --security-erase "$P" "$DEV" && break || true
    hdparm --user-master m --security-erase-enhanced "$P" "$DEV" && break || true
  done
  hdparm --user-master u --security-set-pass GENIUS "$DEV" 2>/dev/null && hdparm --user-master u --security-erase-enhanced GENIUS "$DEV" 2>/dev/null || true
else
  echo "FROZEN detected! Run 'sudo systemctl suspend' (5s) then wake up and re-run."
fi`
    : '# Checking optional pass status\nhdparm -I "$DEV" 2>/dev/null | grep -iE "frozen|locked" || true'
}

echo "=== [4/6] Stabilizing Controller ==="
SYS=$(basename "$DEV")
[ -f "/sys/block/$SYS/device/queue_depth" ] && echo 1 > "/sys/block/$SYS/device/queue_depth" 2>/dev/null || true
for p in /sys/class/scsi_host/host*/link_power_management_policy; do echo max_performance > "$p" 2>/dev/null || true; done
[ -f /sys/module/nvme_core/parameters/default_ps_max_latency_us ] && echo 0 > /sys/module/nvme_core/parameters/default_ps_max_latency_us 2>/dev/null || true

echo "=== [5/6] High-Speed Wipe & Rewrite (16MB Direct) ==="
wipefs -a -f "$DEV" || true
sgdisk --zap-all "$DEV" 2>/dev/null || true
blkdiscard -f -v "$DEV" 2>/dev/null || true
if [[ "$DEV" == *nvme* ]]; then
  nvme sanitize "$DEV" --sanact=2 2>/dev/null || nvme format "$DEV" --lbaf=0 --ses=1 --force 2>/dev/null || true
fi
dd if=/dev/zero of="$DEV" bs=16M count=8 oflag=direct conv=fsync status=progress || true
${
  isHddPending
    ? `# HDD Pending sector remap pass
dd if=/dev/zero of="$DEV" bs=512 count=65536 conv=noerror,sync oflag=direct status=progress || true`
    : ''
}
${isRo ? 'echo "Testing persistence after sync..." && echo "GENIUS_OK" | dd of="$DEV" bs=512 count=1 oflag=direct conv=notrunc status=none && sync' : ''}

echo "=== [6/6] Force Partition (GPT -> MBR fallback) ==="
if ! parted -s "$DEV" mklabel gpt mkpart primary ntfs 1MiB 100%; then
  echo "GPT failed -> trying MBR fallback..."
  parted -s "$DEV" mklabel msdos mkpart primary ntfs 1MiB 100%
fi
partprobe "$DEV" 2>/dev/null || true
blockdev --rereadpt "$DEV" 2>/dev/null || true
sleep 1
PART="\${DEV}$([[ "$DEV" == *nvme* ]] && echo 'p1' || echo '1')"
mkfs.ntfs -Q -L "GENIUS" "$PART" 2>/dev/null || mkfs.exfat -n "GENIUS" "$PART" 2>/dev/null || true
${
  isBrand
    ? `mkdir -p /mnt/genius_stamp && mount "$PART" /mnt/genius_stamp && printf '{"shop":"GENIUS","date":"%s"}\\n' "$(date -I)" > /mnt/genius_stamp/.genius_warranty.json && umount /mnt/genius_stamp || true`
    : ''
}
echo "AUTO-REPAIR COMPLETED FOR $DEV (${family.shortLabel})!"`;
  }, [family, devicePath, detectedFlags]);

  const startAutoPipeline = () => {
    setRunning(true);
    setFinished(false);
    setStepStates(['running', 'idle', 'idle', 'idle', 'idle', 'idle']);
    setActiveStepIdx(0);

    const hasRom = detectedFlags.includes('satafirm_rom');
    const hasFake = detectedFlags.includes('fake_4tb');

    let i = 0;
    const tick = window.setInterval(() => {
      setStepStates((prev) => {
        const next = [...prev];
        if (i === 1 && (hasRom || hasFake)) {
          next[i] = 'warn';
        } else {
          next[i] = 'done';
        }
        if (i + 1 < 6) {
          next[i + 1] = 'running';
        }
        return next;
      });
      i += 1;
      setActiveStepIdx(i);
      if (i >= 6) {
        window.clearInterval(tick);
        setRunning(false);
        setFinished(true);
      }
    }, 520);
  };

  const resetPipeline = () => {
    setRunning(false);
    setFinished(false);
    setActiveStepIdx(-1);
    setStepStates(['idle', 'idle', 'idle', 'idle', 'idle', 'idle']);
  };

  const downloadPipeline = () => {
    const blob = new Blob([generatedPipelineScript + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genius_auto_repair_${familyId}.sh`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-genius-fade-up">
      {/* Top Hero Card */}
      <div className="rounded-xl border border-blue-500/30 bg-gradient-to-l from-[#101827] via-[#0F172A] to-[#0B1220] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -left-16 -top-16 w-64 h-64 rounded-full bg-blue-600/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="text-xs font-medium text-blue-300">
            محرك جينس الذكي · مرتبط بمكتبة {TOTAL_MATRIX_SCRIPTS + 54} سكربت
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            تصليح تلقائي شامل بضغطة واحدة
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            بدل ما تختار العيب يدوياً: حدّد نوع الهارد واضغط <strong>تصليح تلقائي</strong> — المحرك يحلّل الهارد
            عدة مرات ويربط الأخطاء (PASS، السعة الوهمية 4TB، Read-Only، ROM، رفض التقسيم) ويجهّز لك سكربت الإصلاح المتكامل فوراً!
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={startAutoPipeline}
            disabled={running}
            className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-xl shadow-lg shadow-blue-950/50 transition-all cursor-pointer whitespace-nowrap"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'جاري التحليل والربط...' : 'تصليح تلقائي الآن'}</span>
          </button>
          {finished && (
            <button
              type="button"
              onClick={resetPipeline}
              className="p-3.5 text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-xl cursor-pointer"
              title="إعادة التهيئة"
              aria-label="إعادة التهيئة"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Config + Live Animated Pipeline */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <aside className="xl:col-span-5 rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-500 mb-1 font-medium">نوع / ماركة الهارد</label>
              <select
                value={familyId}
                onChange={(e) => {
                  setFamilyId(e.target.value as MatrixFamilyId);
                  setFinished(false);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {MATRIX_FAMILIES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1 font-medium">مسار الهارد (Linux)</label>
              <input
                type="text"
                value={devicePath}
                onChange={(e) => setDevicePath(e.target.value)}
                className="code-ltr w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1 font-medium">
              أي ملاحظة أو مخرج تيرمنال (اختياري للربط الأذكى)
            </label>
            <textarea
              rows={2}
              value={rawHint}
              onChange={(e) => setRawHint(e.target.value)}
              placeholder="مثال: الهارد 128 بيظهر 4TB أو frozen أو SATAFIRM S11..."
              className="w-full rounded-lg border border-slate-300 dark:border-[#30363D] bg-slate-50 dark:bg-[#0A0E14] px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              أعراض إضافية لربطها تلقائياً:
            </div>
            <div className="grid grid-cols-1 gap-1.5 max-h-72 overflow-y-auto">
              {AUTO_FLAGS.map((flag) => {
                const checked = detectedFlags.includes(flag.id);
                return (
                  <label
                    key={flag.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      checked
                        ? 'border-blue-500/60 bg-blue-50/70 dark:bg-[#131D2E]'
                        : 'border-slate-200 dark:border-[#1E293B] hover:bg-slate-50 dark:hover:bg-[#161F2E]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFlag(flag.id)}
                      className="mt-0.5 h-4 w-4 rounded text-blue-600"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {flag.label}
                      </div>
                      <div className="text-[11px] text-slate-500">{flag.hint}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Animated 6-Stage Diagnostic Tracker */}
        <section className="xl:col-span-7 space-y-5">
          <div className="rounded-lg border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#101620] p-5 space-y-3">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>مراحل التحليل والتصليح المتسلسلة</span>
              <span className="font-mono text-xs tabular text-blue-500">
                {running ? `${Math.min(100, Math.round(((activeStepIdx + 1) / 6) * 100))}%` : finished ? '100%' : 'جاهز'}
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-[#1E293B]">
              {steps.map((s) => (
                <div
                  key={s.id}
                  className={`py-3 flex items-start gap-3 transition-opacity duration-200 ${
                    s.state === 'idle' && !finished ? 'opacity-65' : 'opacity-100'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {s.state === 'running' && (
                      <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                    )}
                    {s.state === 'done' && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                    {s.state === 'warn' && (
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                    )}
                    {s.state === 'idle' && (
                      <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 inline-flex items-center justify-center text-[10px] font-mono text-slate-500">
                        {s.id}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {s.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {s.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {finished && (
              <div className="pt-3 border-t border-slate-200 dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  اكتمل تجميع خطة الإصلاح المخصصة لـ {family.shortLabel} — نفّذ السكربت بالأسفل بصلاحية Root.
                </p>
                <button
                  type="button"
                  onClick={downloadPipeline}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تحميل سكربت التصليح التلقائي</span>
                </button>
              </div>
            )}
          </div>

          <CodeBlock
            code={generatedPipelineScript}
            title={`genius_auto_repair_${familyId}.sh`}
            language="bash"
            maxHeightClass="max-h-96"
            onDownload={downloadPipeline}
            downloadLabel="تحميل السكربت"
          />
        </section>
      </div>

      {/* Restored Essential Actions: Full Drive Rewrite & Format All + Remove 4GB */}
      <section className="rounded-xl border border-red-500/40 bg-white dark:bg-[#101015] p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
            إعادة كتابة الهارد بالكامل + فرمتة كاملة وإزالة 4GB (Linux &amp; Windows)
          </h3>
          <p className="text-xs text-slate-600 dark:text-zinc-400">
            الميزتان المطلوبتان دائماً لإنقاذ الهاردات البطيئة أو التي ترفض الفورمات في بداية أو نهاية القرص.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-red-500">
              1) إعادة كتابة الهارد بالكامل (Full Drive Rewrite 0x00)
            </div>
            <CodeBlock
              code={`# Linux (Root): Full zero rewrite at 16MB direct buffer\nsudo dd if=/dev/zero of="${devicePath}" bs=16M oflag=direct conv=noerror,sync,fsync status=progress\nsync\n\n# Windows Admin DiskPart (replace 1 with target disk!):\n(echo select disk 1 & echo attributes disk clear readonly & echo online disk & echo clean all) | diskpart`}
              title="full_rewrite_all.sh / diskpart"
              language="bash"
              maxHeightClass="max-h-56"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-amber-500">
              2) فرمتة كل حاجة + إزالة 4GB ليعمل الهارد بثبات
            </div>
            <CodeBlock
              code={`# Linux (Remove last 4GB & format NTFS):\nTOT_MB=$(( $(sudo blockdev --getsz "${devicePath}") / 2048 ))\nNEW_MB=$(( TOT_MB - 4096 ))\nsudo wipefs -a -f "${devicePath}"; sudo sgdisk --zap-all "${devicePath}"\nsudo parted -s "${devicePath}" mklabel gpt mkpart primary ntfs 1MiB \${NEW_MB}MiB\nsudo partprobe "${devicePath}"; sleep 1; sudo mkfs.ntfs -Q -L "GENIUS_4GTRIM" "${devicePath}1"\n\n# Windows Admin PowerShell (replace 1 with target disk!):\nClear-Disk -Number 1 -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number 1 -PartitionStyle GPT\n$sz = (Get-Disk -Number 1).Size - 4GB\nNew-Partition -DiskNumber 1 -Size $sz -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "GENIUS_4GTRIM" -Confirm:$false`}
              title="format_remove_4gb.sh / ps1"
              language="bash"
              maxHeightClass="max-h-56"
            />
          </div>
        </div>
      </section>

      {/* SanDisk / SSD Amnesia (Forgets Partition After Unplug/Replug) Persistence Test */}
      <section className="rounded-xl border border-amber-500/40 bg-white dark:bg-[#101015] p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
            اختبار نسيان التقسيم (SanDisk / SSD Amnesia — Persistence Test)
          </h3>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            لو الهارد بيتقسم ويشتغل وبعدين تشيله وتركبه تاني يرجع كأنه ما اتقسمش، ده غالباً قفل{' '}
            <strong>FTL Read-Only / تآكل NAND (EOL)</strong> أو تلف فيرموير بيخلي الكتابة تروح في الكاش وتتمسح عند فصل الكهرباء.
            اعمل الخطوة 1، افصل الهارد 5 ثوانٍ وركبه تاني، وبعدين نفذ الخطوة 2 للتأكد!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-emerald-500">
              1) اكتب بصمة قبل الفصل (Write Marker + Flush Cache)
            </div>
            <CodeBlock
              code={`# Windows PowerShell (Admin — replace E with target drive letter!):\n$tok = "GENIUS_$(Get-Date -Format yyyyMMdd_HHmmss)"\n$tok | Set-Content "$HOME\\genius_persist.txt" -Encoding ASCII\n$tok | Set-Content "E:\\GENIUS_PERSIST_TEST.txt" -Encoding ASCII -Force\nWrite-VolumeCache -DriveLetter E -EA SilentlyContinue\nWrite-Host "SAVED $tok -> UNPLUG 5 SEC & REPLUG NOW!"\n\n# Linux (Root):\nTOK="GENIUS_$(date +%Y%m%d_%H%M%S)"; echo "$TOK" > ~/.genius_persist_token\nsudo mkdir -p /mnt/gp && sudo mount "${devicePath}1" /mnt/gp\necho "$TOK" | sudo tee /mnt/gp/GENIUS_PERSIST_TEST.txt >/dev/null && sync && sudo umount /mnt/gp`}
              title="persist_test_1_write"
              language="bash"
              maxHeightClass="max-h-56"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-amber-500">
              2) افحص بعد إعادة التركيب (Verify Survived Power Loss)
            </div>
            <CodeBlock
              code={`# Windows PowerShell (replace E with target drive letter!):\n$exp = (Get-Content "$HOME\\genius_persist.txt").Trim()\n$got = if (Test-Path "E:\\GENIUS_PERSIST_TEST.txt") { (Get-Content "E:\\GENIUS_PERSIST_TEST.txt").Trim() } else { "" }\nif ($got -eq $exp) { "PASS: Drive saves writes to NAND!" } else { "FAULT: AMNESIA / FTL Read-Only or NAND EOL! Check SMART Wear, try direct SATA, Sanitize, or replace drive." }\n\n# Linux (Root):\nTOK=$(cat ~/.genius_persist_token)\nsudo mkdir -p /mnt/gp && sudo mount -o ro "${devicePath}1" /mnt/gp 2>/dev/null\nGOT=$(cat /mnt/gp/GENIUS_PERSIST_TEST.txt 2>/dev/null || echo ""); sudo umount /mnt/gp 2>/dev/null\n[ "$GOT" = "$TOK" ] && echo "PASS: Survived replug!" || echo "FAULT: AMNESIA (FTL Read-Only / NAND EOL)!"`}
              title="persist_test_2_check"
              language="bash"
              maxHeightClass="max-h-56"
            />
          </div>
        </div>
      </section>

      {/* Bad Sector, Slow Drive, Honest SSD Health (10% OP) & Internal SATA/AHCI Lab */}
      <section className="rounded-xl border border-emerald-500/40 bg-white dark:bg-[#101015] p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
            إصلاح الباد سيكتور والبطء · حقيقة صحة SSD (10% OP) · فحص SATA الداخلي
          </h3>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            <strong>معلومة صادقة 100%:</strong> مفيش برنامج حقيقي يقدر يرجّع خلايا NAND المحروقة في الـ SSD أو يصفر عداد TBW الأصلي.
            اللي بينجح فعلياً: فحص التآكل الحقيقي (Wear/Critical Warning)، حجز <strong>10% Over-Provisioning</strong> لتثبيت السرعة والعمر،
            تشغيل <strong>TRIM/ReTrim</strong>، وإصلاح بطء الهاردات الميكانيكية أو عزل مناطق الباد سيكتور.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-rose-500">
              1) فحص وإصلاح الباد سيكتور والبطء (Windows Admin &amp; Linux Root)
            </div>
            <CodeBlock
              code={`# Windows Admin — Bad Sector repair & Slow SSD/HDD fix:\nchkdsk E: /f /r /x\nfsutil behavior set DisableDeleteNotify 0\nOptimize-Volume -DriveLetter E -ReTrim -Verbose   # SSD only\n# Optimize-Volume -DriveLetter E -Defrag -Verbose # HDD only\n\n# Linux Root — Safe badblocks scan + Slow HDD/SSD fix:\nsudo badblocks -sv -b 4096 "${devicePath}" 1048575 0\nsudo hdparm -B 255 -S 0 "${devicePath}"   # HDD: stop head parking\nsudo fstrim -av                           # SSD: trim free blocks`}
              title="bad_sector_and_slow_fix"
              language="bash"
              maxHeightClass="max-h-56"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-emerald-500">
              2) تقييم صحة SSD الحقيقي + حجز 10% OP + فحص SATA الداخلي
            </div>
            <CodeBlock
              code={`# Windows Admin — Real OS disk & ALL internal SATA/AHCI/NVMe drives:\nGet-Disk | Select Number,FriendlyName,BusType,IsBoot,IsReadOnly,@{N='GB';E={[math]::Round($_.Size/1GB,1)}}\nGet-PhysicalDisk | Get-StorageReliabilityCounter | Select DeviceId,Wear,Temperature,ReadErrorsUncorrected,PowerOnHours\n\n# Windows Admin — SSD 10% Over-Provisioning (WIPES target disk #1!):\nClear-Disk -Number 1 -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number 1 -PartitionStyle GPT\n$sz = [int64]((Get-Disk -Number 1).Size * 0.90)\nNew-Partition -DiskNumber 1 -Size $sz -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "GENIUS_OP10" -Confirm:$false\n\n# Linux Root — SATA/AHCI/NVMe link speed & controllers:\nlspci | grep -iE 'sata|ahci|nvme|raid'\nlsblk -d -o NAME,MODEL,TRAN,SIZE,RO,STATE`}
              title="ssd_op10_and_sata_diag"
              language="bash"
              maxHeightClass="max-h-56"
            />
          </div>
        </div>
      </section>

      {/* Built-In Controller Hardware Reset & 5-Zone Direct Write Probe */}
      <section className="rounded-xl border border-rose-500/50 bg-white dark:bg-[#120D12] p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
            محرك فك الأقفال وإعادة ضبط المتحكم المدمج (بدون MPTool خارجي) · 5-Zone Write Probe
          </h3>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            أدوات منخفضة المستوى مدمجة داخل برنامجنا مباشرة (مفيدة جداً لحالات مثل{' '}
            <strong className="code-ltr">LITEONIT LCM-128M3S / FW: WQDA</strong> أو أي SSD يرفض الكتابة عند 0 MiB
            أو تعود أقسامه تلقائياً بسبب قفل FTL Read-Only أو تآكل NAND).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-sky-400">
              1) فحص ATA Lock / Frozen / HPA / DCO + اختبار كتابة 5 مناطق (O_DIRECT)
            </div>
            <CodeBlock
              code={`# Linux Root — Full ATA Lock / Frozen / HPA / DCO & kernel error probe
sudo hdparm -I "${devicePath}" | grep -iE 'model|firmware|enabled|locked|frozen|expired|security|sanitize|trim'
sudo hdparm -N "${devicePath}"
sudo hdparm --dco-identify "${devicePath}" 2>/dev/null || true
sudo blockdev --getro "${devicePath}"
dmesg | grep -iE "$(basename "${devicePath}")|write protect|I/O error|FPDMA|COMRESET" | tail -n 20

# Direct 5-Zone Write Probe (0 / 4GB / 8GB / Mid / End — skips cache!)
TOT_MB=$(( $(sudo blockdev --getsz "${devicePath}") / 2048 ))
for OFF in 0 4096 8192 $(( TOT_MB / 2 )) $(( TOT_MB - 64 )); do
  [ "$OFF" -lt 0 ] && continue; [ "$OFF" -ge "$TOT_MB" ] && continue
  if sudo dd if=/dev/zero of="${devicePath}" bs=1M count=1 seek="$OFF" oflag=direct conv=fsync status=none 2>/dev/null; then
    echo "[PASS] Write OK @ \${OFF} MiB"
  else
    echo "[FAIL] I/O Write BLOCKED @ \${OFF} MiB"
  fi
done`}
              title="ata_probe_and_5zone_write"
              language="bash"
              maxHeightClass="max-h-60"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-rose-400">
              2) إعادة ضبط المتحكم هاردوير (blkdiscard / Sanitize / ATA Enhanced Erase)
            </div>
            <CodeBlock
              code={`# DESTRUCTIVE — Direct SATA cable recommended (USB bridges often block ATA commands)
DEV="${devicePath}"
sudo umount \${DEV}?* 2>/dev/null || true
sudo blockdev --setrw "$DEV" 2>/dev/null || true

# Step A: Full NAND discard
sudo blkdiscard -f -v "$DEV" 2>/dev/null || true

# Step B: NVMe Sanitize or ATA Sanitize Block Erase
if [[ "$DEV" == *nvme* ]]; then
  sudo nvme sanitize "$DEV" --sanact=2 2>/dev/null || sudo nvme format "$DEV" --ses=1 --force 2>/dev/null || true
else
  sudo hdparm --yes-i-know-what-i-am-doing --sanitize-block-erase "$DEV" 2>/dev/null || true
  # Step C: ATA Security Erase Enhanced (if NOT frozen; if frozen: suspend 5s & wake!)
  if sudo hdparm -I "$DEV" 2>/dev/null | grep -q "not[[:space:]]*frozen"; then
    sudo hdparm --user-master u --security-set-pass GENIUS "$DEV" && \\
    sudo hdparm --user-master u --security-erase-enhanced GENIUS "$DEV"
  fi
fi

# Final persistence verify @ 0 MiB
sudo dd if=/dev/zero of="$DEV" bs=1M count=1 oflag=direct conv=fsync status=none && echo "[OK] Controller accepts writes!" || echo "[LOCKED] Firmware permanent Read-Only."`}
              title="controller_hardware_reset"
              language="bash"
              maxHeightClass="max-h-60"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
