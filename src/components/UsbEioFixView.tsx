import React, { useMemo, useState } from 'react';
import { AlertTriangle, Download, PlugZap, ShieldAlert, Terminal, Usb } from 'lucide-react';
import { CodeBlock } from './CodeBlock';

type FixStepId = 'diag_bridge' | 'kill_uas' | 'reset_cache_64k' | 'bypass_udisks' | 'offset_partition';

const STEPS: Array<{ id: FixStepId; title: string; subtitle: string }> = [
  { id: 'diag_bridge', title: '1. تشخيص جسر USB و Sense Key', subtitle: 'يكشف YongzhenWeive / UAS / سرعة USB' },
  { id: 'kill_uas', title: '2. تعطيل UAS وإجبار usb-storage', subtitle: 'أهم حل للجسور الصينية التي تقع على EIO' },
  { id: 'reset_cache_64k', title: '3. إلغاء كاش الكتابة + max_sectors=64', subtitle: 'يحل Error fsyncing/closing و BLKRRPART' },
  { id: 'bypass_udisks', title: '4. تخطي udisks2 وتقسيم مباشر', subtitle: 'بديل آمن عن GNOME Disks' },
  { id: 'offset_partition', title: '5. ترحيل بداية البارتشن (100MB/1GB)', subtitle: 'لو أول الهارد فقط تالف وباقي الهارد سليم' },
];

export const UsbEioFixView: React.FC = () => {
  const [devPath, setDevPath] = useState('/dev/sdb');
  const [offsetMib, setOffsetMib] = useState('100');
  const [activeStep, setActiveStep] = useState<FixStepId>('kill_uas');

  const script = useMemo(() => {
    const dev = devPath.trim() || '/dev/sdb';
    const off = Math.max(1, parseInt(offsetMib, 10) || 100);

    if (activeStep === 'diag_bridge') {
      return `#!/usr/bin/env bash
# Genius Lab v3.3 — Deep USB-to-SATA Bridge & SCSI Sense Key Diagnosis
# Specifically catches YongzhenWeive / Norelsys / Initio / JMicron USB bridge bugs!
set -u
DEV="${dev}"
N="$(basename "$DEV")"

echo "=== [1] DEVICE VENDOR / MODEL / DRIVER ==="
echo "Vendor: $(cat /sys/block/$N/device/vendor 2>/dev/null || echo unknown)"
echo "Model : $(cat /sys/block/$N/device/model 2>/dev/null || echo unknown)"
echo "State : $(cat /sys/block/$N/device/state 2>/dev/null || echo unknown)"
echo "QD    : $(cat /sys/block/$N/device/queue_depth 2>/dev/null || echo ?)"
echo "MaxKB : $(cat /sys/block/$N/queue/max_sectors_kb 2>/dev/null || echo ?)"
echo "Cache : $(cat /sys/block/$N/queue/write_cache 2>/dev/null || echo ?)"

echo "=== [2] USB BRIDGE VID:PID & BUS SPEED (480M=USB2.0 0.5A | 5000M=USB3.0 0.9A) ==="
udevadm info -a -n "$DEV" 2>/dev/null | grep -E "idVendor|idProduct|speed|manufacturer|product|DRIVER" | head -n 25
echo "--- Active USB Drivers (uas vs usb-storage) ---"
lsusb -t 2>/dev/null | grep -iE "Mass Storage|uas|usb-storage" || true

echo "=== [3] SCSI SENSE KEY (exact hardware/bridge error code) ==="
if command -v sg_turs >/dev/null 2>&1; then
  sudo sg_inq "$DEV" 2>&1 || true
  sudo sg_turs -v "$DEV" 2>&1 || true
  sudo sg_readcap "$DEV" 2>&1 || true
else
  echo "Tip: sudo apt install -y sg3-utils"
fi

echo "=== [4] KERNEL DMESG ERRORS ==="
dmesg | grep -iE "$N|Yongzhen|uas|usb-storage|I/O error|COMRESET|SYNCHRONIZE|sense|BLKRRPART|reset" | tail -n 30`;
    }

    if (activeStep === 'kill_uas') {
      return `#!/usr/bin/env bash
# Genius Lab v3.3 — KILL UAS & FORCE SAFE usb-storage FOR YongzhenWeive / CHEAP USB BRIDGES!
# Cheap USB-to-SATA chips (like YongzhenWeive) crash with EIO under Linux's 'uas' driver.
set -u
DEV="${dev}"
N="$(basename "$DEV")"

VID=$(udevadm info -a -n "$DEV" 2>/dev/null | awk -F'"' '/ATTRS\\{idVendor\\}/{print $2; exit}')
PID=$(udevadm info -a -n "$DEV" 2>/dev/null | awk -F'"' '/ATTRS\\{idProduct\\}/{print $2; exit}')
SYSP=$(readlink -f "/sys/block/$N/device" 2>/dev/null || true)

if [ -z "$VID" ] || [ -z "$PID" ]; then
  echo "[!] Could not auto-detect USB VID:PID for $DEV (is it SATA direct?)."
  lsusb
  exit 1
fi

echo "[1/5] Detected USB-to-SATA Bridge VID:PID = $VID:$PID"
echo "[2/5] Saving permanent kernel quirk (disables UAS for this adapter)..."
echo "options usb-storage quirks=\${VID}:\${PID}:u" | sudo tee /etc/modprobe.d/genius-usb-fix.conf

echo "[3/5] Disabling USB autosuspend on all USB controllers..."
for p in /sys/bus/usb/devices/*/power/control; do echo on | sudo tee "$p" >/dev/null 2>&1 || true; done

echo "[4/5] Reloading UAS / usb-storage (may briefly disconnect USB drives)..."
sudo systemctl stop udisks2 2>/dev/null || true
sudo umount \${DEV}?* 2>/dev/null || true
sudo modprobe -r uas 2>/dev/null || true
sudo modprobe -r usb_storage 2>/dev/null || true
sleep 2
sudo modprobe usb_storage quirks="\${VID}:\${PID}:u"
sleep 3
sudo systemctl start udisks2 2>/dev/null || true

echo "[5/5] Verifying driver & raw sector read..."
lsusb -t 2>/dev/null | grep -iE "Mass Storage|uas|usb-storage" || true
if [ -b "$DEV" ]; then
  sudo dd if="$DEV" of=/dev/null bs=512 count=1 iflag=direct status=none && echo "[SUCCESS] READ SECTOR 0 OK WITH usb-storage!" || echo "[FAIL] Still EIO — plug HDD into internal SATA or use a powered USB 3.0 adapter!"
else
  echo "Replug the USB adapter now (it will mount cleanly with usb-storage instead of uas)!"
fi`;
    }

    if (activeStep === 'reset_cache_64k') {
      return `#!/usr/bin/env bash
# Genius Lab v3.3 — Fix "Error fsyncing/closing: Input/output error" & "BLKRRPART: EIO"
# Forces write-through cache, max_sectors_kb=64, queue_depth=1, hdparm -W 0 & SCSI bridge reset!
set -u
DEV="${dev}"
N="$(basename "$DEV")"

echo "[1/5] Pausing udisks2 & clearing busy locks..."
sudo systemctl stop udisks2 2>/dev/null || true
sudo umount \${DEV}?* 2>/dev/null || true
sudo swapoff \${DEV}?* 2>/dev/null || true
sudo dmsetup remove_all 2>/dev/null || true

echo "[2/5] Applying ultra-safe bridge & HGST HDD queue parameters..."
sudo blockdev --setrw "$DEV" 2>/dev/null || true
[ -f "/sys/block/$N/device/queue_depth" ] && echo 1 | sudo tee "/sys/block/$N/device/queue_depth" >/dev/null || true
[ -f "/sys/block/$N/device/timeout" ] && echo 60 | sudo tee "/sys/block/$N/device/timeout" >/dev/null || true
[ -f "/sys/block/$N/queue/max_sectors_kb" ] && echo 64 | sudo tee "/sys/block/$N/queue/max_sectors_kb" >/dev/null || true
[ -f "/sys/block/$N/queue/write_cache" ] && echo "write through" | sudo tee "/sys/block/$N/queue/write_cache" >/dev/null || true
for p in /sys/class/scsi_host/host*/link_power_management_policy; do echo max_performance | sudo tee "$p" >/dev/null 2>&1 || true; done
sudo hdparm -W 0 -B 255 -S 0 "$DEV" 2>/dev/null || true

echo "[3/5] Running SCSI hardware start + device reset..."
command -v sg_start >/dev/null 2>&1 && sudo sg_start --start "$DEV" 2>&1 || true
command -v sg_reset >/dev/null 2>&1 && sudo sg_reset --device "$DEV" 2>&1 || true
sleep 2

echo "[4/5] Multi-LBA raw read test (LBA 0 | 2048 | 50MB | 500MB)..."
for SKIP in 0 2048 102400 1024000; do
  sudo dd if="$DEV" of=/dev/null bs=512 skip=$SKIP count=1 iflag=direct status=none 2>/dev/null && echo "LBA $SKIP: OK" || echo "LBA $SKIP: FAIL (EIO)"
done

echo "[5/5] Restarting udisks2..."
sudo systemctl start udisks2 2>/dev/null || true
echo "=> If ALL 4 LBAs say FAIL: the YongzhenWeive USB adapter or USB 2.0 5V power CANNOT run this 7200RPM HGST drive. Connect SATA direct!"`;
    }

    if (activeStep === 'offset_partition') {
      return `#!/usr/bin/env bash
# Genius Lab v3.3 — Bypass Bad Beginning of Platter (Shifted Partition Offset)
# Use when LBA 0..2047 fail with EIO while middle/rest of the drive reads cleanly!
set -u
DEV="${dev}"
OFFSET_MIB="${off}"
PART="\${DEV}$([[ "$DEV" == *nvme* || "$DEV" == *mmcblk* ]] && echo p1 || echo 1)"

echo "[1/4] Testing if LBA starting at \${OFFSET_MIB} MiB is healthy..."
sudo dd if="$DEV" of=/dev/null bs=1M skip="$OFFSET_MIB" count=4 iflag=direct status=none || {
  echo "[!] Offset \${OFFSET_MIB} MiB is ALSO unreadable — try 1024 or 2048 MiB, or replace USB bridge!"
  exit 1
}
echo "[OK] Region at \${OFFSET_MIB} MiB is READABLE!"

echo "[2/4] Pausing udisks2 & writing MBR partition starting at \${OFFSET_MIB} MiB..."
sudo systemctl stop udisks2 2>/dev/null || true
sudo umount \${DEV}?* 2>/dev/null || true
START_SEC=$((OFFSET_MIB * 2048))
echo "start=\${START_SEC}, type=7" | sudo sfdisk --no-reread --force "$DEV" 2>&1 || true
sudo partx -u "$DEV" 2>/dev/null || true
sudo udevadm settle 2>/dev/null || true
sleep 1

echo "[3/4] Formatting skipped healthy region as NTFS..."
[ -b "$PART" ] && sudo mkfs.ntfs -Q -L "GENIUS_OK" "$PART" 2>&1 || echo "Partition node $PART not ready yet — replug drive."

echo "[4/4] Restarting udisks2..."
sudo systemctl start udisks2 2>/dev/null || true`;
    }

    return `#!/usr/bin/env bash
# Genius Lab v3.3 — Bypass udisks2 / GNOME Disks Completely & Partition Directly (O_DIRECT)
set -u
DEV="${dev}"
PART="\${DEV}$([[ "$DEV" == *nvme* || "$DEV" == *mmcblk* ]] && echo p1 || echo 1)"

echo "[1/4] Stopping udisks2 so GNOME Disks cannot throw 'Failed to probe (udisks-error-quark, 0)'..."
sudo systemctl stop udisks2 2>/dev/null || true
sudo umount \${DEV}?* 2>/dev/null || true

echo "[2/4] Direct unbuffered wipe of head (bypassing broken fsync cache)..."
sudo hdparm -W 0 "$DEV" 2>/dev/null || true
sudo dd if=/dev/zero of="$DEV" bs=4096 count=256 oflag=direct conv=notrunc status=none 2>&1 || echo "[WARN] Head write returned EIO!"

echo "[3/4] Writing fresh MBR table via sfdisk (no fsync barrier)..."
echo "label: dos
start=2048, type=7" | sudo sfdisk --force --no-reread "$DEV" 2>&1 || {
  echo "[FALLBACK] Trying sgdisk GPT..."
  sudo sgdisk --zap-all "$DEV" 2>&1 || true
  sudo sgdisk -o -n 1:2048:0 -t 1:0700 "$DEV" 2>&1 || true
}
sudo partx -u "$DEV" 2>/dev/null || true
sudo blockdev --rereadpt "$DEV" 2>/dev/null || true
sudo udevadm settle 2>/dev/null || true
sleep 1

[ -b "$PART" ] && sudo mkfs.ntfs -Q -L "GENIUS" "$PART" 2>&1 || true
echo "[4/4] Restarting udisks2..."
sudo systemctl start udisks2 2>/dev/null || true`;
  }, [devPath, offsetMib, activeStep]);

  const winFixScript = `# Genius Lab v3.3 — Windows Fix for USB-to-SATA Bridge EIO (Error 1117 / 23 / 121)
param([int]$DiskNum = 1)
if ($DiskNum -le 0) { throw "Protected OS disk 0!" }
# 1. Disable USB selective suspend for external adapters
powercfg /SETACVALUEINDEX SCHEME_CURRENT 2a737441-1930-4402-8d77-b2bebba308a3 48e6b7a6-50f5-4782-a5d4-53bb8f07e226 0
powercfg /SetActive SCHEME_CURRENT
# 2. Clear read-only, bring online & refresh cache
(echo select disk $DiskNum & echo attributes disk clear readonly & echo online disk & echo rescan) | diskpart
Update-HostStorageCache
Get-Disk -Number $DiskNum | Format-List Number,FriendlyName,BusType,OperationalStatus,HealthStatus,IsReadOnly
# Note: If WinErr 1117 persists on a cheap YongzhenWeive USB bridge with a 7200RPM HGST HDD,
# plug the HDD directly into a SATA port or a powered USB 3.0 adapter!`;

  const downloadFile = (name: string, content: string) => {
    const blob = new Blob([content + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-genius-fade-up">
      <div className="pb-5 border-b border-slate-200 dark:border-zinc-800 space-y-2">
        <div className="text-xs font-semibold text-red-600 dark:text-red-400">
          قسم مستقل مخصّص لمشكلة YongzhenWeive / USB Bridge / Input-output error / udisks
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          إصلاح أخطاء EIO و BLKRRPART وجسور USB
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
          تم اكتشاف السبب الجذري من صورتك: الهارد <span className="code-ltr font-semibold text-red-500">HGST HTS725050A7E630</span>{' '}
          (هارد 7200RPM يحتاج تيار 5V عالٍ) موصّل عبر جسر USB تجاري باسم{' '}
          <span className="code-ltr font-semibold text-red-500">YongzhenWeive</span> — هذه الشرائح الصينية تقع فوراً في{' '}
          <span className="code-ltr">Input/output error</span> مع تعريف <span className="code-ltr">uas</span> وأمر <span className="code-ltr">fsync</span>!
        </p>
      </div>

      {/* Exact Root Cause Alert */}
      <div className="rounded-xl border border-red-600/60 bg-red-50/70 dark:bg-[#1E0A0C] p-4 sm:p-5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs sm:text-sm text-red-950 dark:text-red-200 leading-relaxed">
          <div className="font-bold text-red-700 dark:text-red-400">
            لماذا لم تنجح السكربتات العادية مع جميع الهاردات؟
          </div>
          <p>
            لأن جميع الهاردات تمر عبر <strong>نفس محوّل الـ USB (<span className="code-ltr">YongzhenWeive</span>)</strong> أو منفذ USB 2.0 ضعيف التيار!
            الحل البرمجي الصحيح بالترتيب: <strong>(1) تعطيل <span className="code-ltr">UAS</span> وإجبار <span className="code-ltr">usb-storage</span></strong>،
            ثم <strong>(2) خفض <span className="code-ltr">max_sectors_kb=64</span> وإيقاف كاش الكتابة</strong>،
            ثم <strong>(3) اختبار 4 مواقع LBA</strong>. وإن استمر <span className="code-ltr">EIO</span> في جميع المواقع الأربعة، فالقرار الهندسي الأكيد هو{' '}
            <strong>تبديل أدابتور الـ USB أو توصيل الهارد مباشرة بـ SATA داخل الجهاز/كيسة!</strong>
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-5">
          <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1.5">
            مسار القرص في Linux
          </label>
          <input
            type="text"
            value={devPath}
            onChange={(e) => setDevPath(e.target.value)}
            className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#121216] px-3 py-2 text-sm text-slate-900 dark:text-zinc-100"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1.5">
            ترحيل البارتشن (MiB)
          </label>
          <input
            type="number"
            min={1}
            max={4096}
            value={offsetMib}
            onChange={(e) => setOffsetMib(e.target.value)}
            className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-[#121216] px-3 py-2 text-sm text-slate-900 dark:text-zinc-100"
          />
        </div>
        <div className="md:col-span-4">
          <button
            type="button"
            onClick={() => downloadFile(`genius_usb_${activeStep}.sh`, script)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>تحميل سكربت الخطوة الحالية</span>
          </button>
        </div>
      </div>

      {/* Step Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {STEPS.map((st) => {
          const active = activeStep === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveStep(st.id)}
              className={`text-right p-3.5 rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'border-red-600 bg-red-50/80 dark:bg-[#2A0D10]'
                  : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] hover:bg-slate-50 dark:hover:bg-[#191920]'
              }`}
            >
              <div className={`text-xs font-bold leading-snug ${active ? 'text-red-700 dark:text-red-400' : 'text-slate-900 dark:text-zinc-100'}`}>
                {st.title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-snug">
                {st.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Linux Output */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-300">
          <Usb className="w-4 h-4 text-red-500" />
          <span>سكربت Linux مخصّص (يُنفّذ تلقائياً أيضاً داخل التبويب الثامن في برنامج `.deb` v3.3)</span>
        </div>
        <CodeBlock
          code={script}
          title={`genius_usb_${activeStep}.sh`}
          language="bash"
          maxHeightClass="max-h-96"
          onDownload={() => downloadFile(`genius_usb_${activeStep}.sh`, script)}
          downloadLabel="تحميل"
        />

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-300 pt-2">
          <PlugZap className="w-4 h-4 text-red-500" />
          <span>حل Windows المكمّل (إيقاف USB Selective Suspend + إعادة تحميل الكاش)</span>
        </div>
        <CodeBlock
          code={winFixScript}
          title="genius_win_usb_bridge_fix.ps1"
          language="powershell"
          maxHeightClass="max-h-60"
          onDownload={() => downloadFile('genius_win_usb_bridge_fix.ps1', winFixScript)}
          downloadLabel="تحميل"
        />
      </div>

      <div className="rounded-lg border border-amber-300/60 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-300 leading-relaxed">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <Terminal className="w-3.5 h-3.5 inline ml-1" />
          <strong>نصيحة ورشة ذهبية:</strong> لتشغيل هذا الحل فوراً على كالي لينكس: ثبّت <span className="code-ltr">sudo apt install -y sg3-utils</span>،
          ثم نفّذ <strong>الخطوة 2 (تعطيل UAS)</strong> وافصل الـ USB وأعد توصيله، أو جرّب توصيل الهارد <strong>SATA مباشر</strong> للتأكد في 10 ثوانٍ إن كان العطل من الجسر <span className="code-ltr">YongzhenWeive</span>.
        </span>
      </div>
    </div>
  );
};
