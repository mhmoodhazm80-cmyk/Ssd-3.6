import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Gauge,
  HardDrive,
  Layers,
  Scissors,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { useLang } from '../context/LangContext';

type LabTaskId =
  | 'cut_exact_gb'
  | 'force_wipe_part'
  | 'raw_ntfs_dirty'
  | 'align_4k_520'
  | 'slow_bench_zones'
  | 'ssd_trim_slc'
  | 'hdd_cable_ncq'
  | 'ata_security_reset';

interface LabTask {
  id: LabTaskId;
  title: string;
  badge: string;
  desc: string;
  destructive: boolean;
}

const TASKS: LabTask[] = [
  {
    id: 'cut_exact_gb',
    title: 'تقطيع عدد جيجات محدد من الهارد (Cut Exact GB)',
    badge: 'جديد v3.6',
    desc: 'اختار المساحة اللي عاوز تقطعها بالظبط بالجيجا (مثلاً 120GB من هارد 500GB) مع تخطي أول الهارد لو فيه باد سيكتور أو عمل HPA/Over-Provisioning.',
    destructive: true,
  },
  {
    id: 'force_wipe_part',
    title: 'تدمير GPT/MBR العالق وتقسيم قسري',
    badge: 'تقسيم/فورمات',
    desc: 'يحل «الهارد مش بيفرمط ولا بيتقسم»: يوقف udisks2، يمسح أول وآخر 16MB بـ O_DIRECT، يكتب GPT ثم NTFS أو يسقط تلقائياً لـ MBR/100MiB.',
    destructive: true,
  },
  {
    id: 'raw_ntfs_dirty',
    title: 'فك Dirty Bit و Read-Only وإصلاح RAW',
    badge: 'بدون مسح غالباً',
    desc: 'يزيل قفل القراءة فقط وFast Startup ويصلح Boot Sector عبر ntfsfix -d و fsck.exfat.',
    destructive: false,
  },
  {
    id: 'align_4k_520',
    title: 'تصحيح المحاذاة 4K / تحويل قطاع 520B لـ 512B',
    badge: 'أداء/سيرفر',
    desc: 'يعالج بطء الهاردات بسبب بداية قطاع غير محاذية (<1MiB) وهاردات السيرفر 520 بايت غير الظاهرة على ويندوز.',
    destructive: true,
  },
  {
    id: 'slow_bench_zones',
    title: 'كشف سبب البطء (اختبار 3 مناطق: أول / وسط / آخر)',
    badge: 'تشخيص البطء',
    desc: 'يقيس سرعة القراءة الحقيقية في 3 مناطق على الهارد — يفرق بين بطء الرؤوس، كابل SATA، أو ضعف شرائح SSD.',
    destructive: false,
  },
  {
    id: 'ssd_trim_slc',
    title: 'إنعاش سرعة SSD (TRIM + blkdiscard + SLC)',
    badge: 'SSD بطيء',
    desc: 'يفك اختناق SLC Cache ويمرر أوامر TRIM العتادية لاستعادة سرعة القراءة والكتابة الأصلية.',
    destructive: true,
  },
  {
    id: 'hdd_cable_ncq',
    title: 'حل 100% Disk Usage وأخطاء كابل SATA / CRC',
    badge: 'تحسين تحميل',
    desc: 'يفحص UDMA_CRC وPending Sectors ويضبط queue_depth=1 و APM 254 وإلغاء ALPM لوقف التجميد.',
    destructive: false,
  },
  {
    id: 'ata_security_reset',
    title: 'تشخيص وفك تجميد قفل ATA / PSID Revert / Sanitize',
    badge: 'PASS & أمان',
    desc: 'يفحص Lock/Frozen/Opal، يوفّر فك التجميد (rtcwake/Hot-plug)، ويدعم التصفير المصنعي الرسمي عبر PSID أو كلمة المرور المعروفة أو NVMe Sanitize.',
    destructive: true,
  },
];

export const PartitionSlowLabView: React.FC = () => {
  const { t } = useLang();
  const [dev, setDev] = useState('/dev/sdb');
  const [winDisk, setWinDisk] = useState('1');
  const [task, setTask] = useState<LabTaskId>('cut_exact_gb');
  const [partLabel, setPartLabel] = useState('GENIUS');
  const [offsetMb, setOffsetMb] = useState('1');

  // NEW v3.6: Cut Exact GB interactive controls
  const [totalDiskGb, setTotalDiskGb] = useState(500);
  const [cutSizeGb, setCutSizeGb] = useState(120);
  const [startOffsetGb, setStartOffsetGb] = useState(0);
  const [cutFs, setCutFs] = useState<'ntfs' | 'exfat' | 'ext4'>('ntfs');
  const [cutMode, setCutMode] = useState<'partition' | 'split_two' | 'hpa_cap'>('partition');

  const safeStartGb = Math.max(0, Math.min(startOffsetGb, Math.max(0, totalDiskGb - 1)));
  const safeCutGb = Math.max(1, Math.min(cutSizeGb, Math.max(1, totalDiskGb - safeStartGb)));
  const tailLeftGb = Math.max(0, totalDiskGb - safeStartGb - safeCutGb);

  const activeTask = TASKS.find((tItem) => tItem.id === task) || TASKS[0];

  const linuxScript = useMemo(() => {
    const d = dev.trim() || '/dev/sdb';
    const lbl = partLabel.trim() || 'GENIUS';
    const off = Math.max(1, Number(offsetMb) || 1);

    switch (task) {
      case 'cut_exact_gb': {
        const startMib = safeStartGb > 0 ? safeStartGb * 1024 : Math.max(1, off);
        const endMib = startMib + safeCutGb * 1024;
        const maxSectors = Math.floor(safeCutGb * 1024 * 2048);
        const mkfsCmd =
          cutFs === 'ext4'
            ? `sudo mkfs.ext4 -F -L "${lbl}" "$PART"`
            : cutFs === 'exfat'
              ? `sudo mkfs.exfat -L "${lbl}" "$PART"`
              : `sudo mkfs.ntfs -Q -L "${lbl}" "$PART"`;
        if (cutMode === 'hpa_cap') {
          return `#!/usr/bin/env bash
# Genius Lab v3.6 — Hardware HPA Capacity Cut to EXACT ${safeCutGb} GiB (Bypass Bad Tail!)
# WARNING: DIRECT SATA ONLY (USB bridges block hdparm -N!). Double-check $DEV is NOT OS disk!
set -euo pipefail
DEV="${d}"
NEW_SECTORS=${maxSectors}
echo "[1/3] Current native/max sectors:"
sudo hdparm -N "$DEV"
echo "[2/3] Cutting visible drive capacity to ${safeCutGb} GiB ($NEW_SECTORS sectors)..."
sudo hdparm -N p$NEW_SECTORS "$DEV"
echo "[3/3] Re-creating clean GPT partition across the healthy ${safeCutGb} GiB zone..."
sudo partprobe "$DEV" 2>/dev/null || true
sudo sgdisk --zap-all "$DEV" 2>/dev/null || true
sudo parted -s -a optimal "$DEV" mklabel gpt mkpart primary ${cutFs} 1MiB 100%
sleep 1
PART="\${DEV}$([[ "$DEV" == *nvme* || "$DEV" == *mmcblk* ]] && echo p1 || echo 1)"
${mkfsCmd}
lsblk -o NAME,SIZE,FSTYPE,LABEL "$DEV"`;
        }
        return `#!/usr/bin/env bash
# Genius Lab v3.6 — CUT EXACT ${safeCutGb} GiB (Start: ${safeStartGb} GiB -> End: ${safeStartGb + safeCutGb} GiB)
# Mode: ${cutMode === 'split_two' ? 'Create exact partition + format remaining tail' : 'Create exact partition + leave tail unallocated (over-provisioning/bad-tail skip)'}
set -euo pipefail
DEV="${d}"
sudo systemctl stop udisks2 2>/dev/null || true
sudo umount \${DEV}?* 2>/dev/null || true
sudo blockdev --setrw "$DEV" 2>/dev/null || true
sudo wipefs -a -f "$DEV" 2>/dev/null || true
sudo sgdisk --zap-all "$DEV" 2>/dev/null || true
sudo parted -s -a optimal "$DEV" mklabel gpt \\
  mkpart primary ${cutFs} ${startMib}MiB ${endMib}MiB${
    cutMode === 'split_two' && tailLeftGb > 0
      ? ` \\\n  mkpart primary ${cutFs} ${endMib}MiB 100%`
      : ''
  }
sudo partprobe "$DEV" 2>/dev/null || true
sudo udevadm settle 2>/dev/null || true
sleep 1
PART="\${DEV}$([[ "$DEV" == *nvme* || "$DEV" == *mmcblk* ]] && echo p1 || echo 1)"
${mkfsCmd}${
          cutMode === 'split_two' && tailLeftGb > 0
            ? `\nPART2="\${DEV}$([[ "$DEV" == *nvme* || "$DEV" == *mmcblk* ]] && echo p2 || echo 2)"\n[ -b "$PART2" ] && sudo mkfs.${cutFs} ${cutFs === 'ntfs' ? '-Q ' : cutFs === 'ext4' ? '-F ' : ''}-L "${lbl}_2" "$PART2" || true`
            : ''
        }
sudo systemctl start udisks2 2>/dev/null || true
lsblk -o NAME,SIZE,FSTYPE,LABEL "$DEV"`;
      }
      case 'ata_security_reset':
        return `#!/usr/bin/env bash
# Genius Lab v3.6 — Legitimate ATA Security / TCG Opal Diagnostic, Unfreeze & Factory Reset
# NOTE: Cannot crack unknown passwords. Requires DIRECT SATA/NVMe (USB bridges block ATA Security!).
set -u
DEV="${d}"
echo "[1/4] Inspecting lock / frozen / Opal state..."
sudo hdparm -I "$DEV" 2>&1 | grep -A 12 -i "Security:" || true
command -v sedutil-cli >/dev/null 2>&1 && sudo sedutil-cli --query "$DEV" 2>&1 || true

echo "[2/4] If 'frozen': run brief suspend/wake to unfreeze (or briefly hot-plug SATA power):"
echo "  sudo rtcwake -m mem -s 5"

echo "[3/4] DESTRUCTIVE Factory Reset options (only run on non-OS target disk!):"
echo "  A) ATA Secure Erase with KNOWN password (or empty \"\" / NULL default):"
echo "     sudo hdparm --user-master u --security-erase-enhanced \"YOUR_PWD_OR_EMPTY\" $DEV"
echo "  B) TCG Opal / SED drive using physical PSID code printed on the SSD label:"
echo "     sudo sedutil-cli --PSIDrevert <32-CHAR-PSID-FROM-LABEL> $DEV"
echo "  C) NVMe Crypto-Erase / Sanitize (if supported):"
echo "     sudo nvme format $DEV --ses=2 --force   # or: sudo nvme sanitize $DEV --sanact=4"`;
      case 'raw_ntfs_dirty':
        return `#!/usr/bin/env bash
# Genius Lab v3.4 — Unlock Read-Only / Dirty Bit / RAW Partition Repair
set -u
DEV="${d}"
PART="\${DEV}$([[ "$DEV" == *nvme* || "$DEV" == *mmcblk* ]] && echo p1 || echo 1)"
echo "[1/4] Clearing Linux Read-Only & hdparm WP flag..."
sudo blockdev --setrw "$DEV" 2>/dev/null || true
sudo hdparm -r0 "$DEV" 2>/dev/null || true
echo "[2/4] Checking NTFS Dirty Flag & repairing boot sector..."
sudo ntfsfix -d "$PART" 2>&1 || sudo ntfsfix "$DEV" 2>&1 || true
echo "[3/4] Checking exFAT / FAT32 if applicable..."
sudo fsck.exfat -a "$PART" 2>&1 || sudo fsck.vfat -a "$PART" 2>&1 || true
echo "[4/4] Status:"
lsblk -o NAME,SIZE,RO,FSTYPE,LABEL,MOUNTPOINT "$DEV"`;
      case 'align_4k_520':
        return `#!/usr/bin/env bash
# Genius Lab v3.4 — Fix 4K Alignment & Convert 520B Enterprise Drives to 512B
set -u
DEV="${d}"
echo "[1/3] Checking logical/physical sector size..."
echo "LOG=$(sudo blockdev --getss "$DEV") | PHY=$(sudo blockdev --getpbsz "$DEV")"
sudo parted -s "$DEV" align-check optimal 1 2>&1 || echo "Misaligned or no partition!"
echo "[2/3] If SAS/520B enterprise drive, convert to 512B (DESTRUCTIVE):"
echo "  Run manually if LOG=520: sudo sg_format --format --size=512 $DEV"
echo "  For NVMe LBA format:    sudo nvme format $DEV --lbaf=0 --ses=1 --force"
echo "[3/3] Re-creating optimal 1MiB-aligned GPT partition..."
sudo sgdisk --zap-all "$DEV" 2>/dev/null || true
sudo parted -s -a optimal "$DEV" mklabel gpt mkpart primary ntfs 1MiB 100%
sudo partprobe "$DEV" 2>/dev/null || true`;
      case 'slow_bench_zones':
        return `#!/usr/bin/env bash
# Genius Lab v3.4 — 3-Zone Read Speed Curve (Start / Middle / End) to Pinpoint Slowness
set -u
DEV="${d}"
SECS=$(sudo blockdev --getsz "$DEV" 2>/dev/null || echo 0)
TOTAL_MB=$(( SECS / 2048 ))
echo "Drive: $DEV | Size: \${TOTAL_MB} MiB"
echo "--- [Zone 1: START (0 MiB)] ---"
sudo dd if="$DEV" of=/dev/null bs=4M count=32 iflag=direct status=progress 2>&1 || echo "START READ ERROR!"
if [ "$TOTAL_MB" -gt 1024 ]; then
  echo "--- [Zone 2: MIDDLE ($((TOTAL_MB/2)) MiB)] ---"
  sudo dd if="$DEV" of=/dev/null bs=4M skip=$(( (TOTAL_MB/2)/4 )) count=32 iflag=direct status=progress 2>&1 || echo "MID READ ERROR!"
  echo "--- [Zone 3: END ($((TOTAL_MB-256)) MiB)] ---"
  sudo dd if="$DEV" of=/dev/null bs=4M skip=$(( (TOTAL_MB-256)/4 )) count=32 iflag=direct status=progress 2>&1 || echo "END READ ERROR!"
fi
echo "--- SMART Latency / Wear Hints ---"
sudo smartctl -A "$DEV" 2>&1 | grep -iE "Reallocated|Pending|Uncorrectable|CRC|Seek|Spin_Retry|Wear|Percentage_Used|Temperature" || true`;
      case 'ssd_trim_slc':
        return `#!/usr/bin/env bash
# Genius Lab v3.4 — Restore Slow SSD Speed (SLC Cache + TRIM + blkdiscard)
set -u
DEV="${d}"
echo "[WARN] blkdiscard ERASES ALL DATA on $DEV!"
sudo blockdev --setrw "$DEV" 2>/dev/null || true
sudo umount \${DEV}?* 2>/dev/null || true
if [[ "$DEV" == *nvme* ]]; then
  echo "[NVMe] Disabling APST sleep & running Sanitize Block Erase..."
  [ -f /sys/module/nvme_core/parameters/default_ps_max_latency_us ] && echo 0 | sudo tee /sys/module/nvme_core/parameters/default_ps_max_latency_us >/dev/null || true
  sudo nvme sanitize "$DEV" --sanact=2 2>&1 || sudo blkdiscard -f -v "$DEV"
else
  echo "[SATA SSD] Running hardware blkdiscard (TRIM all blocks)..."
  sudo blkdiscard -f -v "$DEV" 2>&1 || echo "blkdiscard unsupported -> leave idle 20 min with power on after quick format."
fi
echo "[DONE] Leave SSD powered idle 10 minutes, then partition with 15-20% free headroom!"`;
      case 'hdd_cable_ncq':
        return `#!/usr/bin/env bash
# Genius Lab v3.4 — Fix 100% Disk Usage, Slow Boot & SATA CRC Cable Drops
set -u
DEV="${d}"
N="$(basename "$DEV")"
echo "[1/4] Checking SATA link & UDMA_CRC errors..."
sudo smartctl -A "$DEV" 2>&1 | grep -iE "UDMA_CRC|Interface_CRC|Command_Timeout|Reallocated|Pending|Uncorrectable|Load_Cycle" || true
dmesg 2>/dev/null | grep -iE "$N|COMRESET|1.5 Gbps|I/O error|FPDMA" | tail -n 15 || true
echo "[2/4] Setting queue_depth=1 & disabling SATA ALPM power saving..."
[ -f "/sys/block/$N/device/queue_depth" ] && echo 1 | sudo tee "/sys/block/$N/device/queue_depth" >/dev/null || true
for p in /sys/class/scsi_host/host*/link_power_management_policy; do echo max_performance | sudo tee "$p" >/dev/null 2>&1 || true; done
echo "[3/4] Disabling aggressive HDD parking/sleep (APM=254, Standby=0)..."
sudo hdparm -B 254 -S 0 -M 254 "$DEV" 2>&1 || true
echo "[4/4] Quick throughput verify:"
sudo hdparm -tT "$DEV" 2>&1 || true`;
      default:
        return `#!/usr/bin/env bash
# Genius Lab v3.4 — Force Wipe Stuck GPT/MBR/Backup-GPT & Repartition (${lbl})
set -u
DEV="${d}"
N="$(basename "$DEV")"
echo "[1/6] Stopping udisks2 & releasing mounts/LVM/RAID locks..."
sudo systemctl stop udisks2 2>/dev/null || true
sudo umount \${DEV}?* 2>/dev/null || true
sudo swapoff \${DEV}?* 2>/dev/null || true
sudo dmsetup remove_all 2>/dev/null || true
sudo mdadm --stop --scan 2>/dev/null || true
sudo mdadm --zero-superblock "$DEV" 2>/dev/null || true

echo "[2/6] Forcing RW + lowering max_sectors_kb=64 + write-through..."
sudo blockdev --setrw "$DEV" 2>/dev/null || true
sudo hdparm -r0 -W0 "$DEV" 2>/dev/null || true
[ -f "/sys/block/$N/queue/max_sectors_kb" ] && echo 64 | sudo tee "/sys/block/$N/queue/max_sectors_kb" >/dev/null || true
[ -f "/sys/block/$N/device/queue_depth" ] && echo 1 | sudo tee "/sys/block/$N/device/queue_depth" >/dev/null || true

echo "[3/6] Zeroing HEAD (16MiB) & BACKUP GPT TAIL (16MiB) with O_DIRECT..."
sudo dd if=/dev/zero of="$DEV" bs=4M count=4 oflag=direct conv=fsync status=progress 2>&1 || true
TMB=$(( $(sudo blockdev --getsz "$DEV" 2>/dev/null || echo 0) / 2048 ))
if [ "$TMB" -gt 64 ]; then
  sudo dd if=/dev/zero of="$DEV" bs=4M seek=$(( (TMB-16)/4 )) count=4 oflag=direct conv=fsync status=none 2>/dev/null || true
fi
sudo wipefs -a -f "$DEV" 2>&1 || true
sudo sgdisk --zap-all "$DEV" 2>&1 || true

echo "[4/6] Creating partition starting at ${off}MiB (fallback: MBR + 100MiB offset)..."
if sudo parted -s -a optimal "$DEV" mklabel gpt mkpart primary ntfs ${off}MiB 100% 2>&1; then
  echo "[OK] GPT created at ${off}MiB!"
elif printf 'label: dos\\nstart=2048, type=7\\n' | sudo sfdisk --force "$DEV" 2>&1; then
  echo "[OK] Fallback MBR created at 2048!"
else
  echo "[WARN] Standard start failed -> bypassing front bad sectors (start=204800 / 100MiB)..."
  printf 'label: dos\\nstart=204800, type=7\\n' | sudo sfdisk --force "$DEV" 2>&1 || true
fi

echo "[5/6] Re-reading table & quick-formatting NTFS (${lbl})..."
sudo partprobe "$DEV" 2>/dev/null || true
sudo blockdev --rereadpt "$DEV" 2>/dev/null || true
sudo partx -u "$DEV" 2>/dev/null || true
sudo udevadm settle 2>/dev/null || true
sleep 1
PART="\${DEV}$([[ "$DEV" == *nvme* || "$DEV" == *mmcblk* ]] && echo p1 || echo 1)"
[ -b "$PART" ] && sudo mkfs.ntfs -Q -L "${lbl}" "$PART" 2>&1 || echo "Partition node missing — check USB bridge/cable!"

echo "[6/6] Restarting udisks2..."
sudo systemctl start udisks2 2>/dev/null || true
lsblk -o NAME,SIZE,RO,FSTYPE,LABEL "$DEV"`;
    }
  }, [dev, task, partLabel, offsetMb, safeCutGb, safeStartGb, cutFs, cutMode, tailLeftGb]);

  const winScript = useMemo(() => {
    const n = winDisk.trim() || '1';
    const lbl = partLabel.trim() || 'GENIUS';
    const winCutScript = `# Genius Lab v3.6 — Windows Cut EXACT ${safeCutGb} GB Partition (Skip ${safeStartGb} GB Front)
$DiskNum = ${n}
if ($DiskNum -le 0) { throw "PROTECTED: Disk 0 is usually Windows OS!" }
$SizeBytes = [uint64]${safeCutGb} * 1GB
${
  safeStartGb > 0
    ? `$OffsetBytes = [uint64]${safeStartGb} * 1GB
Write-Host "Creating ${safeCutGb} GB partition starting after ${safeStartGb} GB offset..." -ForegroundColor Cyan`
    : `$OffsetBytes = 1MB`
}
Stop-Service -Name ShellHWDetection -ErrorAction SilentlyContinue
Clear-Disk -Number $DiskNum -RemoveData -RemoveOEM -Confirm:$false
Initialize-Disk -Number $DiskNum -PartitionStyle GPT
$Part = New-Partition -DiskNumber $DiskNum -Size $SizeBytes -Offset $OffsetBytes -AssignDriveLetter
Format-Volume -Partition $Part -FileSystem ${cutFs.toUpperCase()} -NewFileSystemLabel "${lbl}" -Confirm:$false
${cutMode === 'split_two' && tailLeftGb > 0 ? `$P2 = New-Partition -DiskNumber $DiskNum -UseMaximumSize -AssignDriveLetter\nFormat-Volume -Partition $P2 -FileSystem ${cutFs.toUpperCase()} -NewFileSystemLabel "${lbl}_2" -Confirm:$false` : ''}
Start-Service -Name ShellHWDetection -ErrorAction SilentlyContinue
Get-Partition -DiskNumber $DiskNum | Format-Table PartitionNumber,DriveLetter,Offset,Size -AutoSize`;
    if (task === 'cut_exact_gb') return winCutScript;
    return `# Genius Lab v3.6 — Windows Force Un-Lock, Wipe & Format (Admin PowerShell)
$DiskNum = ${n}
if ($DiskNum -le 0) { throw "PROTECTED: Disk 0 is usually Windows OS!" }
Update-HostStorageCache
Set-Disk -Number $DiskNum -IsReadOnly $false -ErrorAction SilentlyContinue
Set-Disk -Number $DiskNum -IsOffline $false -ErrorAction SilentlyContinue
@"
select disk $DiskNum
attributes disk clear readonly
online disk
clean
convert gpt
create partition primary align=1024
format fs=ntfs quick label="${lbl}"
assign
"@ | diskpart
Get-Disk -Number $DiskNum | Format-Table Number,FriendlyName,PartitionStyle,IsReadOnly,OperationalStatus -AutoSize`;
  }, [winDisk, partLabel, task, safeCutGb, safeStartGb, cutFs, cutMode, tailLeftGb]);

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
      <div className="pb-5 border-b border-slate-200 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-600 dark:text-red-400">
            <Layers className="w-4 h-4" />
            <span>2,000 سكربت متخصص (20 عائلة أعطال تقسيم وبطء + ماركات إضافية)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
            {t('مختبر أعطال التقسيم وتقطيع الجيجات (Cut Exact GB) والبطء', 'Partition Fixes, Cut Exact GB & Slow Drive Lab')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
            {t(
              'اقطع عدد جيجات محدد بالظبط من أي هارد (لتخطي باد سيكتور في الأول أو الآخر)، وحل أخطاء RAW/Dirty Bit/4K/520B، وتشخيص البطء وقفل ATA Security.',
              'Cut an exact number of GB from any drive (skip bad head/tail or set over-provisioning), fix RAW/Dirty Bit/4K/520B, diagnose slowness, and reset ATA locks legally.',
            )}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400 shrink-0">
          <Gauge className="w-4 h-4" />
          <span>v3.6 · Cut Exact GB + 3-Zone Curve</span>
        </div>
      </div>

      {/* NEW v3.6: INTERACTIVE CUT EXACT GB VISUAL PLANNER */}
      <div className="rounded-xl border-2 border-red-600/60 bg-white dark:bg-[#121216] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Scissors className="w-5 h-5 text-red-500 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t('أداة تقطيع عدد جيجات محدد من الهارد (Cut Exact GB)', 'Cut Exact GB Partition Planner')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {t('اختار سعة الهارد، بداية الترحيل (لو أوله تالف)، وعدد الجيجات المطلوبة — المعاينة تتحدث فوراً مع السكربتات.', 'Pick total capacity, start offset (to skip bad front sectors), and exact GB size — live visual preview syncs with scripts.')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTask('cut_exact_gb')}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer shrink-0"
          >
            {t('تفعيل سكربت التقطيع', 'Activate Cut Script')}
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">{t('سعة الهارد الكلية (GB)', 'Total Drive (GB)')}</label>
            <input type="number" min={4} max={20000} value={totalDiskGb} onChange={(e) => setTotalDiskGb(Math.max(4, Number(e.target.value) || 500))} className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-2.5 py-1.5" />
          </div>
          <div>
            <label className="block text-[11px] text-emerald-500 font-semibold mb-1">{t('المساحة المقطوعة (GB)', 'Cut Size (GB)')}</label>
            <input type="number" min={1} max={totalDiskGb} value={cutSizeGb} onChange={(e) => setCutSizeGb(Math.max(1, Number(e.target.value) || 1))} className="code-ltr w-full rounded-lg border border-emerald-500/70 bg-slate-50 dark:bg-[#09090B] px-2.5 py-1.5 font-bold" />
          </div>
          <div>
            <label className="block text-[11px] text-amber-500 mb-1">{t('تخطي من الأول (GB)', 'Skip Front (GB)')}</label>
            <input type="number" min={0} max={Math.max(0, totalDiskGb - 1)} value={startOffsetGb} onChange={(e) => setStartOffsetGb(Math.max(0, Number(e.target.value) || 0))} className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-2.5 py-1.5" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">{t('نظام الملفات', 'File System')}</label>
            <select value={cutFs} onChange={(e) => setCutFs(e.target.value as 'ntfs' | 'exfat' | 'ext4')} className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-2.5 py-1.5">
              <option value="ntfs">NTFS</option>
              <option value="exfat">exFAT</option>
              <option value="ext4">ext4</option>
            </select>
          </div>
          <div className="col-span-2 md:col-span-1">
            <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">{t('وضع التقطيع', 'Cut Mode')}</label>
            <select value={cutMode} onChange={(e) => setCutMode(e.target.value as 'partition' | 'split_two' | 'hpa_cap')} className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-2.5 py-1.5">
              <option value="partition">{t('بارتشن واحد والباقي فاضي', '1 Part + Unallocated Tail')}</option>
              <option value="split_two">{t('تقسيم إلى جزئين', 'Split Into 2 Partitions')}</option>
              <option value="hpa_cap">{t('قطع عتادي HPA (SATA)', 'Hardware HPA Cut (SATA)')}</option>
            </select>
          </div>
        </div>

        {/* Visual Disk Layout Bar */}
        <div className="space-y-1.5">
          <div className="h-9 rounded-lg overflow-hidden border border-zinc-800 bg-[#09090B] flex text-[11px] font-mono font-bold text-white">
            {safeStartGb > 0 && (
              <div className="bg-amber-600/80 flex items-center justify-center truncate px-1" style={{ width: `${(safeStartGb / totalDiskGb) * 100}%` }}>
                Skip {safeStartGb}G
              </div>
            )}
            <div className="bg-emerald-600 flex items-center justify-center truncate px-2" style={{ width: `${(safeCutGb / totalDiskGb) * 100}%` }}>
              {(partLabel.trim() || 'GENIUS')} · {safeCutGb} GB ({cutFs.toUpperCase()})
            </div>
            {tailLeftGb > 0 && (
              <div className="bg-zinc-700/80 flex items-center justify-center truncate px-1 text-zinc-200" style={{ width: `${(tailLeftGb / totalDiskGb) * 100}%` }}>
                {cutMode === 'split_two' ? `Part 2: ${tailLeftGb}G` : `Left: ${tailLeftGb}G`}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-zinc-400">
            <span className="text-amber-500">■ {t(`متخطى من البداية: ${safeStartGb} GB`, `Skipped front: ${safeStartGb} GB`)}</span>
            <span className="text-emerald-500">■ {t(`المساحة الفعالة: ${safeCutGb} GB`, `Active cut: ${safeCutGb} GB`)}</span>
            <span className="text-zinc-400">■ {t(`المتبقي: ${tailLeftGb} GB`, `Remaining: ${tailLeftGb} GB`)}</span>
          </div>
        </div>
      </div>

      {/* Task Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {TASKS.map((t) => {
          const active = t.id === task;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTask(t.id)}
              className={`text-right p-4 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                active
                  ? 'border-red-600 bg-red-50/70 dark:bg-[#2A0D10]'
                  : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] hover:bg-slate-50 dark:hover:bg-[#191920]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className={active ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500 dark:text-zinc-400'}>
                  {t.badge}
                </span>
                {t.destructive && <span className="text-amber-600 dark:text-amber-400 font-medium">يمسح البيانات</span>}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">{t.title}</div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{t.desc}</p>
            </button>
          );
        })}
      </div>

      {activeTask.destructive && (
        <div className="rounded-lg border border-amber-300/60 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>تنبيه حماية:</strong> هذا الإجراء يمسح جدول التقسيم والبيانات على القرص المستهدف. تأكد أن القرص المختار ليس هارد النظام (OS)، ولو عليه بيانات مهمة اسحبها أولاً من <strong>استوديو استرجاع البيانات</strong>.
          </span>
        </div>
      )}

      {/* Inputs */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">قرص Linux المستهدف</label>
          <input
            type="text"
            value={dev}
            onChange={(e) => setDev(e.target.value)}
            className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">رقم القرص Windows</label>
          <input
            type="number"
            min={1}
            max={31}
            value={winDisk}
            onChange={(e) => setWinDisk(e.target.value)}
            className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">اسم البارتيشن (Label)</label>
          <input
            type="text"
            value={partLabel}
            onChange={(e) => setPartLabel(e.target.value)}
            className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">بداية الترحيل (MiB)</label>
          <input
            type="number"
            min={1}
            max={1024}
            value={offsetMb}
            onChange={(e) => setOffsetMb(e.target.value)}
            className="code-ltr w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Generated Scripts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 space-y-2">
          <CodeBlock
            code={linuxScript}
            title={`genius_part_${task}.sh`}
            language="bash"
            maxHeightClass="max-h-96"
            onDownload={() => downloadFile(`genius_part_${task}.sh`, linuxScript)}
            downloadLabel="تحميل سكربت Linux"
          />
        </div>
        <div className="xl:col-span-5 space-y-2">
          <CodeBlock
            code={winScript}
            title="genius_win_force_partition.ps1"
            language="powershell"
            maxHeightClass="max-h-96"
            onDownload={() => downloadFile('genius_win_force_partition.ps1', winScript)}
            downloadLabel="تحميل سكربت Windows"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-300">
          <Wrench className="w-4 h-4 text-red-500 shrink-0" />
          <span>موجود داخل حزمة GitHub v3.4: عائلات <span className="code-ltr">fmt_gpt_mbr_stuck</span>، <span className="code-ltr">fmt_raw_ntfs_fail</span>، <span className="code-ltr">slow_hdd_head_delay</span>، <span className="code-ltr">slow_ssd_slc_cache</span>، <span className="code-ltr">slow_boot_100pct</span>، <span className="code-ltr">slow_smr_shingled</span> وغيرها (2,000 سكربت).</span>
        </div>
        <button
          type="button"
          onClick={() => downloadFile(`genius_part_${task}.sh`, linuxScript)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>تحميل السكربت النشط</span>
        </button>
      </div>

      <div className="rounded-lg border border-zinc-800 bg-[#09090B] p-4 text-xs text-zinc-300 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
        <span>
          <strong>قاعدة ورشة جينس الذهبية:</strong> لو نفس الهارد فشل فيه الفورمات على 3 أدوات، شغّل <span className="code-ltr">slow_bench_zones</span> أولاً وافحص تبويب <strong>إصلاح EIO و USB</strong> — وبعدها لو ظهر حجم 0/2MB/20MB أو اسم <span className="code-ltr">SATAFIRM</span> انتقل فوراً لتبويب <strong>وضع السفتي مود (ROM)</strong>.
        </span>
      </div>
      <div className="hidden"><HardDrive /></div>
    </div>
  );
};
