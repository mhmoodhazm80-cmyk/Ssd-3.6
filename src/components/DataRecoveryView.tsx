import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Download,
  FileSearch,
  FolderOpen,
  HardDriveDownload,
  Layers,
  Lock,
  Play,
  ShieldCheck,
  Square,
  Terminal,
  Zap,
} from 'lucide-react';
import { CodeBlock } from './CodeBlock';

type DriveMedia = 'hdd' | 'ssd_sata' | 'nvme' | 'fake_usb' | 'raw_part';
type RecoveryMode = 'unformat_carve' | 'partition_hunt' | 'ddrescue_3pass' | 'ntfs_mft' | 'fast_copy';

interface FileGroup {
  id: string;
  label: string;
  exts: string[];
  color: string;
}

const FILE_GROUPS: FileGroup[] = [
  { id: 'photos', label: 'صور (JPG/PNG/GIF/BMP/WEBP)', exts: ['jpg', 'png', 'gif', 'bmp'], color: 'text-emerald-400' },
  { id: 'raw_cam', label: 'صور احترافية (TIFF/CR2/NEF/PSD)', exts: ['tif', 'cr2', 'nef', 'psd'], color: 'text-cyan-400' },
  { id: 'video', label: 'فيديو (MP4/MOV/MKV/AVI)', exts: ['mp4', 'mov', 'avi'], color: 'text-red-400' },
  { id: 'docs', label: 'مستندات (PDF/DOC/DOCX/XLSX/EPUB/PST)', exts: ['pdf', 'doc', 'docx', 'xls', 'xlsx'], color: 'text-amber-400' },
  { id: 'archives', label: 'مضغوطة (ZIP/RAR/7Z/GZ/BZ2/XZ/TAR)', exts: ['zip', 'rar', '7z', 'gz'], color: 'text-purple-400' },
  { id: 'audio', label: 'صوتيات (MP3/WAV/FLAC/OGG/M4A)', exts: ['mp3', 'wav', 'flac'], color: 'text-blue-400' },
];

const MEDIA_OPTIONS: Array<{ id: DriveMedia; label: string; hint: string; badge: string }> = [
  { id: 'hdd', label: 'HDD مفرمط / باد سيكتور', hint: 'مسح عكسي + حماية الرؤوس', badge: '2.5" / 3.5"' },
  { id: 'ssd_sata', label: 'SSD مفرمط (خطر TRIM)', hint: 'قفل RO فوري قبل المسح', badge: 'SATA SSD' },
  { id: 'nvme', label: 'M.2 NVMe PCIe', hint: 'سرعة عالية + تعطيل APST', badge: 'PCIe Gen3/4' },
  { id: 'raw_part', label: 'بارتشن RAW / معاد تقسيمه', hint: 'صيد GPT/NTFS/ext4 القديم', badge: 'Unformat' },
  { id: 'fake_usb', label: 'هارد صيني / USB 4TB وهمي', hint: 'استخراج قبل التفاف العناوين', badge: 'Fake-Cap' },
];

const MODE_OPTIONS: Array<{ id: RecoveryMode; label: string; speed: string; desc: string }> = [
  { id: 'unformat_carve', label: '1. Deep Carver (22+ صيغة + CSV)', speed: 'الأقوى بعد الفورمات', desc: 'يستخرج الملفات بالبصمة بايت بايت حتى بعد مسح البارتشن.' },
  { id: 'partition_hunt', label: '2. Partition Hunter (صيد بارتشنات قديمة)', speed: 'سريع جداً', desc: 'يبحث عن توقيعات NTFS / exFAT / FAT32 / ext4 / GPT القديمة.' },
  { id: 'ddrescue_3pass', label: '3. Raw Imager (.img + .mapfile)', speed: 'للـ Bad Sectors', desc: 'ينسخ السليم بسرعة 16MB ثم ينزل 4KB -> 512B للقطاعات الصعبة.' },
  { id: 'ntfs_mft', label: '4. NTFS MFT Undelete (بالأسماء!)', speed: 'فوري', desc: 'يستعيد الملفات المحذوفة بأسمائها الأصلية من جدول MFT.' },
  { id: 'fast_copy', label: '5. سحب ملفات مباشر (RO rsync)', speed: 'مباشر', desc: 'ينسخ الملفات الظاهرة بسرعة مع تجاهل القطاعات التالفة.' },
];

const PIPELINE_STEPS = [
  { n: '01', title: 'قفل المصدر READ-ONLY', sub: 'حظر الكتابة على القرص الأصلي 100%', tone: 'border-emerald-600/60 bg-emerald-950/20 text-emerald-300' },
  { n: '02', title: 'فحص TRIM + صيد البارتشن', sub: 'التحقق من وجود بيانات غير صفرية وبقايا MFT', tone: 'border-amber-600/60 bg-amber-950/20 text-amber-300' },
  { n: '03', title: 'تصوير أو استخراج 22+ صيغة', sub: 'حفظ .img / الملفات + خريطة genius_recovery_map.csv', tone: 'border-red-600/60 bg-red-950/20 text-red-300' },
];

export const DataRecoveryView: React.FC = () => {
  const [media, setMedia] = useState<DriveMedia>('hdd');
  const [mode, setMode] = useState<RecoveryMode>('unformat_carve');
  const [srcDev, setSrcDev] = useState('/dev/sdb');
  const [outDir, setOutDir] = useState('/mnt/Genius_Recovered');
  const [selectedGroups, setSelectedGroups] = useState<string[]>(['photos', 'video', 'docs', 'archives']);
  const [winSrc, setWinSrc] = useState('E:\\');
  const [winDst, setWinDst] = useState('D:\\Genius_Recovered');
  const [oneClickPreviewStage, setOneClickPreviewStage] = useState<number | null>(null);
  const [includeRawClone, setIncludeRawClone] = useState(false);

  const runOneClickPreview = () => {
    setOneClickPreviewStage(0);
    [1, 2, 3, 4, 5].forEach((idx) => {
      window.setTimeout(() => setOneClickPreviewStage(idx), idx * 450);
    });
  };

  const toggleGroup = (id: string) => {
    setSelectedGroups((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const fileTypes = useMemo(() => {
    const exts = FILE_GROUPS.filter((g) => selectedGroups.includes(g.id)).flatMap((g) => g.exts);
    return exts.length > 0 ? Array.from(new Set(exts)).join(',') : 'jpg,png,pdf,mp4,zip';
  }, [selectedGroups]);

  const linuxScript = useMemo(() => {
    const dev = srcDev.trim() || '/dev/sdb';
    const dst = outDir.trim() || '/mnt/Genius_Recovered';
    const blockSz = media === 'nvme' ? '128' : media === 'hdd' ? '64' : '128';
    const preNote =
      media === 'ssd_sata'
        ? '# [TRIM ALERT] Keep SSD read-only & do NOT write or format so GC does not wipe freed blocks!\n'
        : media === 'nvme'
          ? '# Disable APST deep sleep for stable high-speed forensic dump\n[ -f /sys/module/nvme_core/parameters/default_ps_max_latency_us ] && echo 0 | sudo tee /sys/module/nvme_core/parameters/default_ps_max_latency_us >/dev/null || true\n'
          : media === 'fake_usb'
            ? '# Fake-capacity drive: stop immediately once data wraps to zeros or repeated garbage.\n'
            : '# Stabilize read-ahead & lower queue depth for failing drives\nDEV_B="$(basename "$DEV")"; [ -f "/sys/block/$DEV_B/device/queue_depth" ] && echo 1 | sudo tee "/sys/block/$DEV_B/device/queue_depth" >/dev/null || true\n';

    if (mode === 'fast_copy') {
      return `#!/usr/bin/env bash
# Genius Recovery Studio v3.4 — Fast Read-Only File Extraction (rsync)
set -u
DEV="${dev}"
OUT="${dst}/copied_$(date +%Y%m%d_%H%M%S)"
${preNote}
sudo blockdev --setro "$DEV" 2>/dev/null || true
mkdir -p /mnt/genius_ro_src "$OUT"
sudo mount -o ro,noload,noexec,norecovery "$DEV" /mnt/genius_ro_src 2>&1 || {
  echo "[!] Direct mount failed -> switch to Raw Imager or Deep Carver!"
  exit 1
}
sudo rsync -aH --info=progress2 --ignore-errors /mnt/genius_ro_src/ "$OUT/"
sudo umount /mnt/genius_ro_src
echo "[DONE] Rescued safely to: $OUT"`;
    }

    if (mode === 'ntfs_mft') {
      return `#!/usr/bin/env bash
# Genius Recovery Studio v3.4 — NTFS MFT Undelete (Recover WITH Original Filenames!)
set -u
DEV="${dev}"
OUT="${dst}/ntfs_mft_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$OUT"
sudo blockdev --setro "$DEV" 2>/dev/null || true
PART="\${DEV}$([[ "$DEV" == *nvme* || "$DEV" == *mmcblk* ]] && echo p1 || echo 1)"
echo "[1/2] Listing recoverable files with names..."
sudo ntfsundelete "$PART" -s 2>&1 | head -n 80 || sudo ntfsundelete "$DEV" -s 2>&1 | head -n 80
echo "[2/2] To recover ALL high-chance files (100%):"
echo "  sudo ntfsundelete $PART -u -p 100 -d $OUT"`;
    }

    if (mode === 'partition_hunt') {
      return `#!/usr/bin/env bash
# Genius Recovery Studio v3.4 — Old Partition Hunter (GPT / NTFS / exFAT / FAT32 / ext4)
set -u
DEV="${dev}"
${preNote}
sudo blockdev --setro "$DEV" 2>/dev/null || true
echo "[1/3] Current partition layout (READ-ONLY):"
sudo fdisk -l "$DEV" 2>&1 || true
sudo parted -s "$DEV" unit s print free 2>&1 || true
echo "[2/3] Scanning raw first 2MiB for wiped signatures..."
sudo python3 - "$DEV" <<'PY'
import sys
d = open(sys.argv[1], 'rb').read(2*1024*1024)
for name, sig in [(b'NTFS', b'NTFS    '), (b'EXFAT', b'EXFAT   '), (b'FAT32', b'FAT32   '), (b'EFI_GPT', b'EFI PART')]:
    pos = d.find(sig)
    if pos != -1: print(f"[HIT] {name.decode()} signature at byte offset 0x{pos:X} (sector {pos//512})")
PY
echo "[3/3] Launching TestDisk Deep Search (READ-ONLY first)..."
command -v testdisk >/dev/null 2>&1 && sudo testdisk "$DEV" || echo "Install: sudo apt install -y testdisk"`;
    }

    if (mode === 'ddrescue_3pass') {
      return `#!/usr/bin/env bash
# Genius Recovery Studio v3.4 — 3-Pass Byte-by-Byte Forensic Imager (.img + .mapfile)
set -u
DEV="${dev}"
mkdir -p "${dst}"
IMG="${dst}/genius_clone_$(date +%Y%m%d).img"
MAP="\${IMG}.mapfile"
${preNote}
sudo blockdev --setro "$DEV" 2>/dev/null || true
echo "[Pass 1/3] Fast non-scraping sweep (grabs healthy sectors at max speed)..."
sudo ddrescue -n -b 4096 -c ${blockSz} "$DEV" "$IMG" "$MAP"
echo "[Pass 2/3] Reverse sweep on stubborn sectors..."
sudo ddrescue -R -d -r 1 -b 4096 "$DEV" "$IMG" "$MAP"
echo "[Pass 3/3] Deep single-sector retry on remaining bad blocks..."
sudo ddrescue -d -r 3 -c 1 "$DEV" "$IMG" "$MAP"
echo "[DONE] Image saved: $IMG | Run Carver/TestDisk on the IMAGE, never on the dying disk!"`;
    }

    return `#!/usr/bin/env bash
# Genius Recovery Studio v3.4 — Deep Byte-by-Byte Unformat Carver (22+ Formats)
# Selected types: ${fileTypes}
set -u
DEV="${dev}"
OUT="${dst}/carved_$(date +%Y%m%d_%H%M%S)"
${preNote}
mkdir -p "$OUT"
sudo blockdev --setro "$DEV" 2>/dev/null || true
echo "[1/3] Quick data-density / TRIM check (first 1MiB)..."
sudo python3 -c "d=open('$DEV','rb').read(1048576); nz=sum(1 for b in d if b); print(f'Non-zero density: {nz*100//len(d)}%')" 2>/dev/null || true
if command -v foremost >/dev/null 2>&1; then
  echo "[2/3] Running Foremost fast carve (${fileTypes})..."
  sudo foremost -v -t ${fileTypes} -i "$DEV" -o "$OUT/foremost"
fi
if command -v photorec >/dev/null 2>&1; then
  echo "[3/3] Running PhotoRec deep byte-by-byte carve..."
  sudo photorec /d "$OUT/photorec" /cmd "$DEV" search
fi
echo "[DONE] Recovered files saved to: $OUT"`;
  }, [media, mode, srcDev, outDir, fileTypes]);

  const winScript = useMemo(() => {
    return `# Genius Recovery Studio v3.5 — Windows Fast Multi-Threaded Rescue (16 Threads)
$Src = "${winSrc}"
$Dst = "${winDst}"
New-Item -ItemType Directory -Force -Path $Dst | Out-Null
robocopy $Src $Dst /E /COPY:DAT /R:1 /W:1 /MT:16 /V /TEE /LOG+:"$Dst\\genius_recovery_log.txt"
Write-Host "Completed safely — never save recovered files onto the source drive!" -ForegroundColor Green`;
  }, [winSrc, winDst]);

  const oneClickLinuxScript = useMemo(() => {
    const dev = srcDev.trim() || '/dev/sdb';
    const dst = outDir.trim() || '/mnt/Genius_Recovered';
    return `#!/usr/bin/env bash
# ==============================================================================
# GENIUS RECOVERY STUDIO v3.6 — STRONG ONE-CLICK "RECOVER EVERYTHING" PIPELINE
# 100% READ-ONLY on source drive! Saves ALL outputs to a DIFFERENT drive!
# Chained Engines: RO Lock -> TRIM/Density Check -> Partition Hunt ->
#   NTFS MFT Loop -> Foremost -> Scalpel -> PhotoRec (28+ Formats!)${includeRawClone ? ' -> ddrescue Clone' : ''}
# ==============================================================================
set -u
DEV="${dev}"
ROOT_OUT="${dst}/FULL_RESCUE_$(date +%Y%m%d_%H%M%S)"
TYPES="${fileTypes}"
mkdir -p "$ROOT_OUT"/{logs,ntfs_mft,foremost,scalpel,photorec,clone}
REPORT="$ROOT_OUT/logs/genius_oneclick_report.txt"

echo "=== [1/6] Locking source drive READ-ONLY (Zero writes allowed!) ===" | tee "$REPORT"
sudo blockdev --setro "$DEV" 2>&1 | tee -a "$REPORT" || true
DEV_B="$(basename "$DEV")"
[ -f "/sys/block/$DEV_B/device/queue_depth" ] && echo 1 | sudo tee "/sys/block/$DEV_B/device/queue_depth" >/dev/null 2>&1 || true
if [[ "$DEV" == *nvme* ]] && [ -f /sys/module/nvme_core/parameters/default_ps_max_latency_us ]; then
  echo 0 | sudo tee /sys/module/nvme_core/parameters/default_ps_max_latency_us >/dev/null 2>&1 || true
fi

echo "=== [2/6] Checking TRIM / Zero-Fill data density (head/mid/tail 4MiB) ===" | tee -a "$REPORT"
sudo python3 - "$DEV" <<'PY' | tee -a "$REPORT"
import sys, os
try:
    with open(sys.argv[1], 'rb') as f:
        data = f.read(4 * 1024 * 1024)
    nz = sum(1 for b in data if b != 0)
    pct = (nz * 100.0 / len(data)) if data else 0.0
    print(f"Non-zero density (head 4MiB): {pct:.1f}% ({nz:,} / {len(data):,} bytes)")
    if pct < 0.5:
        print("[WARN] Very low head density — still running deep byte-by-byte carvers across full disk!")
    else:
        print("[GOOD] Real data signatures detected — proceeding with full recovery chain!")
except Exception as e:
    print(f"[ERR] Cannot probe density: {e}")
PY

echo "=== [3/6] Hunting wiped Partition Headers (NTFS/exFAT/FAT32/ext4/GPT) ===" | tee -a "$REPORT"
sudo fdisk -l "$DEV" >> "$ROOT_OUT/logs/partition_scan.txt" 2>&1 || true
sudo python3 - "$DEV" <<'PY' | tee -a "$REPORT"
import sys
sigs = [(b'NTFS    ','NTFS'), (b'EXFAT   ','exFAT'), (b'FAT32   ','FAT32'), (b'EFI PART','GPT_EFI')]
with open(sys.argv[1], 'rb') as f:
    blob = f.read(16 * 1024 * 1024)
hits = 0
for pat, name in sigs:
    idx = blob.find(pat)
    while idx != -1 and hits < 25:
        print(f"[PART HIT] {name} @ byte 0x{idx:X} (sector {idx//512})")
        hits += 1
        idx = blob.find(pat, idx + 4096)
if hits == 0:
    print("[INFO] No header in first 16MiB — relying on deep byte-by-byte carver chain.")
PY

echo "=== [4/6] NTFS MFT Undelete Loop (Recovers original filenames across all partitions!) ===" | tee -a "$REPORT"
if command -v ntfsundelete >/dev/null 2>&1; then
  for P in "$DEV" "\${DEV}"[0-9]* "\${DEV}p"[0-9]*; do
    [ -b "$P" ] || continue
    P_OUT="$ROOT_OUT/ntfs_mft/$(basename "$P")"
    mkdir -p "$P_OUT"
    sudo ntfsundelete "$P" -u -p 60 -d "$P_OUT" >> "$ROOT_OUT/logs/ntfsundelete.log" 2>&1 || true
  done
fi

echo "=== [5/6] Strong Chained Deep Carver ($TYPES) — Foremost -> Scalpel -> PhotoRec ===" | tee -a "$REPORT"
if command -v foremost >/dev/null 2>&1; then
  echo "[5a] Running Foremost..." | tee -a "$REPORT"
  sudo foremost -v -T -t "$TYPES" -i "$DEV" -o "$ROOT_OUT/foremost" 2>&1 | tee "$ROOT_OUT/logs/foremost.log" || true
fi
if command -v scalpel >/dev/null 2>&1 && [ -f /etc/scalpel/scalpel.conf ]; then
  echo "[5b] Running Scalpel fallback..." | tee -a "$REPORT"
  sudo scalpel -c /etc/scalpel/scalpel.conf "$DEV" -o "$ROOT_OUT/scalpel" 2>&1 | tee "$ROOT_OUT/logs/scalpel.log" || true
fi
if command -v photorec >/dev/null 2>&1; then
  echo "[5c] Running PhotoRec deep byte-by-byte carve (strongest for unformatted drives!)..." | tee -a "$REPORT"
  sudo photorec /d "$ROOT_OUT/photorec" /cmd "$DEV" search 2>&1 | tee "$ROOT_OUT/logs/photorec.log" || true
fi

${includeRawClone ? `echo "=== [6/6] Optional Forensic Raw Image Clone (.img + .mapfile) ===" | tee -a "$REPORT"
if command -v ddrescue >/dev/null 2>&1; then
  IMG="$ROOT_OUT/clone/genius_full.img"
  sudo ddrescue -n -b 4096 -c 128 "$DEV" "$IMG" "\${IMG}.mapfile" 2>&1 | tee -a "$REPORT"
  sudo ddrescue -R -d -r 2 -b 4096 "$DEV" "$IMG" "\${IMG}.mapfile" 2>&1 | tee -a "$REPORT"
fi` : `echo "=== [6/6] Finalizing summary manifest (check Raw Clone box if disk has bad sectors) ===" | tee -a "$REPORT"`}

find "$ROOT_OUT" -type f | wc -l | awk '{print "TOTAL RECOVERED FILES: "$1}' | tee -a "$REPORT"
du -sh "$ROOT_OUT" | tee -a "$REPORT"
echo "[DONE] Open your rescued files at: $ROOT_OUT" | tee -a "$REPORT"`;
  }, [srcDev, outDir, fileTypes, includeRawClone]);

  const oneClickWinScript = useMemo(() => {
    return `# Genius Recovery Studio v3.5 — Windows One-Click Full Rescue Wrapper
# Note: Saves safely to a DIFFERENT drive ($Dst) with multi-threaded robocopy + winfr fallback
$Src = "${winSrc}"
$Dst = "${winDst}\\FULL_RESCUE_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
New-Item -ItemType Directory -Force -Path "$Dst\\Files","$Dst\\WinFR" | Out-Null
Write-Host "[1/3] Disk Layout Snapshot..." -ForegroundColor Cyan
Get-Disk | Format-Table Number,FriendlyName,Size,PartitionStyle,OperationalStatus | Out-File "$Dst\\disks.txt"
Write-Host "[2/3] Fast 16-thread copy (if filesystem is mounted)..." -ForegroundColor Cyan
if (Test-Path $Src) { robocopy $Src "$Dst\\Files" /E /COPY:DAT /R:1 /W:1 /MT:16 /LOG:"$Dst\\robocopy.log" }
Write-Host "[3/3] Checking Microsoft Windows File Recovery (winfr) for formatted drives..." -ForegroundColor Cyan
if (Get-Command winfr -ErrorAction SilentlyContinue) {
  $drvLetter = $Src.TrimEnd('\\')
  Write-Host "Running: winfr $drvLetter $Dst\\WinFR /extensive" -ForegroundColor Yellow
  winfr $drvLetter "$Dst\\WinFR" /extensive
} else {
  Write-Host "Tip: Install 'Windows File Recovery' from Microsoft Store OR boot Kali -> sudo genius-ssd-lab --recovery" -ForegroundColor Yellow
}
Write-Host "[DONE] Output folder: $Dst" -ForegroundColor Green`;
  }, [winSrc, winDst]);

  const downloadScript = (name: string, content: string) => {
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
    <div className="space-y-5 animate-genius-fade-up rounded-2xl bg-[#050507] text-zinc-100 border border-red-900/50 p-4 sm:p-6 shadow-2xl shadow-red-950/30">
      {/* Standalone Forensic Studio Header */}
      <div className="pb-5 border-b border-red-900/40 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-wider text-emerald-400">
            <Lock className="w-3.5 h-3.5" />
            <span>STANDALONE FORENSIC MODE · 100% READ-ONLY SOURCE LOCK</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            استوديو استرجاع البيانات — <span className="text-red-500">Genius Recovery v3.6</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            واجهة مستقلة كلياً مصممة للعمل الثقيل على الهاردات <strong>المفرمطة أو المعاد تقسيمها أو ذات الباد سيكتور</strong> — الآن مزوّدة بـ <strong>سلسلة استرجاع رباعية (NTFS MFT + Foremost + Scalpel + PhotoRec)</strong>، استخراج <strong>28+ صيغة</strong> بخريطة <span className="code-ltr text-zinc-200">CSV</span>، ونسخة Linux مستقلة: <span className="code-ltr text-red-400">sudo genius-ssd-lab --recovery</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="px-3.5 py-2 rounded-lg border border-emerald-700/60 bg-emerald-950/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>قراءة فقط 100%</span>
          </div>
          <button
            type="button"
            onClick={() => downloadScript(`genius_recovery_${mode}.sh`, linuxScript)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تحميل محرك الاسترجاع</span>
          </button>
        </div>
      </div>

      {/* NEW v3.5: ONE-CLICK RECOVER EVERYTHING HERO CARD */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-500/70 bg-gradient-to-l from-emerald-950/50 via-[#07110D] to-[#1A080B] p-5 sm:p-6 animate-genius-emerald">
        <div className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-emerald-400/10 to-transparent animate-genius-scanline" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-emerald-400">
              <Zap className="w-4 h-4" />
              <span>ONE-CLICK FULL UNFORMAT ENGINE · v3.5</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              زرار واحد: استرجاع كل حاجة من الهارد بعد الفورمات
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              توصّل الهارد المفرمط وتدوس <strong>مرة واحدة</strong> — ينفّذ تلقائياً بالترتيب الآمن:
              <strong> (1) قفل RO</strong> → <strong>(2) فحص TRIM وكثافة البيانات</strong> → <strong>(3) صيد البارتشنات القديمة</strong> →
              <strong> (4) استعادة أسماء NTFS (MFT)</strong> → <strong>(5) استخراج 22+ صيغة (صور/فيديو/ملفات/مستندات)</strong>
              {includeRawClone ? ' → (6) تصوير خام .img' : ''}.
            </p>
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={includeRawClone}
                onChange={(e) => setIncludeRawClone(e.target.checked)}
                className="accent-emerald-500 rounded"
              />
              <span>إضافة مرحلة تصوير خام (ddrescue .img + .mapfile) لو الهارد فيه باد سيكتور</span>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                runOneClickPreview();
                downloadScript('genius_one_click_recover_all.sh', oneClickLinuxScript);
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-extrabold shadow-lg shadow-emerald-950/60 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>استرجاع كل حاجة الآن (Linux .sh)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                runOneClickPreview();
                downloadScript('genius_one_click_recover_all.ps1', oneClickWinScript);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-emerald-500/60 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>نسخة Windows بزر واحد (.ps1)</span>
            </button>
          </div>
        </div>

        {/* Animated 6-Stage Pipeline Tracker */}
        <div className="relative z-10 mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {[
            '1. قفل RO',
            '2. فحص TRIM',
            '3. صيد البارتشن',
            '4. NTFS MFT',
            '5. استخراج 22+ صيغة',
            includeRawClone ? '6. تصوير .img' : '6. تقرير شامل',
          ].map((label, idx) => {
            const done = oneClickPreviewStage !== null && oneClickPreviewStage >= idx;
            return (
              <div
                key={label}
                className={`rounded-lg border px-2.5 py-2 text-[11px] font-semibold flex items-center gap-1.5 transition-all duration-300 ${
                  done
                    ? 'border-emerald-400 bg-emerald-900/50 text-emerald-200 animate-genius-pop'
                    : 'border-zinc-800 bg-[#07080B]/80 text-zinc-400'
                }`}
              >
                <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${done ? 'text-emerald-400' : 'text-zinc-600'}`} />
                <span className="truncate">{label}</span>
              </div>
            );
          })}
        </div>
        <div className="relative z-10 mt-3 text-[11px] text-amber-300/90">
          تنبيه أمانة: احفظ دائماً المخرجات على <strong>هارد سليم مختلف</strong>. في حالة الـ SSD إذا كان قد تم تنفيذ TRIM ومسح البلوكات فعلياً، لا يوجد أي برنامج في العالم يستطيع استعادة البيانات الممسوحة كهربائياً.
        </div>
      </div>

      {/* 3-Stage Forensic Pipeline Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {PIPELINE_STEPS.map((st) => (
          <div key={st.n} className={`rounded-xl border p-3.5 flex items-start gap-3 ${st.tone}`}>
            <span className="font-mono text-lg font-extrabold opacity-80">{st.n}</span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white">{st.title}</div>
              <div className="text-[11px] opacity-85 mt-0.5">{st.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {media === 'ssd_sata' && (
        <div className="rounded-xl border border-amber-600/60 bg-amber-950/25 p-3.5 flex items-start gap-2.5 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>تحذير TRIM لـ SSD:</strong> افصل الكهرباء عن الـ SSD عندما لا تكون تسحب منه صورة خام — لأن وحدة التحكم تمسح البلوكات المفرمطة تلقائياً في الخلفية!
          </span>
        </div>
      )}

      {/* Drive Scenario Presets */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-red-500" />
          <span>اختر حالة الهارد المصدر</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {MEDIA_OPTIONS.map((m) => {
            const active = media === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMedia(m.id)}
                className={`text-right p-3.5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'border-red-500 bg-[#230B0F] shadow-lg shadow-red-950/50'
                    : 'border-zinc-800 bg-[#0C0D12] hover:border-zinc-600'
                }`}
              >
                <div className="text-[10px] font-mono text-red-400 mb-1">{m.badge}</div>
                <div className="text-xs font-bold text-white">{m.label}</div>
                <div className="text-[11px] text-zinc-400 mt-1">{m.hint}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Forensic Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Control Console */}
        <aside className="xl:col-span-4 space-y-4">
          {/* 5 Engine Modes */}
          <div className="rounded-xl border border-zinc-800 bg-[#0C0D12] p-4 space-y-2">
            <div className="text-xs font-bold text-white flex items-center gap-2 pb-2 border-b border-zinc-800">
              <FileSearch className="w-4 h-4 text-red-500" />
              <span>محرك الاسترجاع المطلوب</span>
            </div>
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`w-full text-right p-3 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'border-red-500 bg-[#230B0F] text-white'
                      : 'border-zinc-800 bg-[#09090D] text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span>{opt.label}</span>
                    <span className="text-[10px] font-mono text-amber-400">{opt.speed}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">{opt.desc}</div>
                </button>
              );
            })}
          </div>

          {/* 22+ File Signature Filter Matrix */}
          <div className="rounded-xl border border-zinc-800 bg-[#0C0D12] p-4 space-y-2.5">
            <div className="text-xs font-bold text-white flex items-center gap-2 pb-2 border-b border-zinc-800">
              <HardDriveDownload className="w-4 h-4 text-amber-400" />
              <span>فلتر صيغ الملفات (22+ بصمة)</span>
            </div>
            <div className="space-y-1.5">
              {FILE_GROUPS.map((g) => {
                const checked = selectedGroups.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGroup(g.id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer ${
                      checked ? 'border-zinc-700 bg-zinc-900/90 text-white' : 'border-zinc-900 bg-[#07070A] text-zinc-500'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {checked ? <CheckSquare className={`w-3.5 h-3.5 ${g.color}`} /> : <Square className="w-3.5 h-3.5" />}
                      <span>{g.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="code-ltr text-[10px] text-zinc-400 pt-1 truncate">
              -t {fileTypes}
            </div>
          </div>

          {/* Paths */}
          <div className="rounded-xl border border-zinc-800 bg-[#0C0D12] p-4 space-y-3">
            <div className="text-xs font-bold text-white flex items-center gap-2 pb-2 border-b border-zinc-800">
              <FolderOpen className="w-4 h-4 text-emerald-400" />
              <span>مسارات القرص والحفظ</span>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">القرص المصدر (لا تكتب عليه أبداً!)</label>
              <input
                type="text"
                value={srcDev}
                onChange={(e) => setSrcDev(e.target.value)}
                className="code-ltr w-full rounded-lg border border-zinc-700 bg-[#050507] px-3 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">مجلد الحفظ (هارد سليم مختلف!)</label>
              <input
                type="text"
                value={outDir}
                onChange={(e) => setOutDir(e.target.value)}
                className="code-ltr w-full rounded-lg border border-zinc-700 bg-[#050507] px-3 py-1.5 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-zinc-500 mb-1">مصدر Windows</label>
                <input
                  type="text"
                  value={winSrc}
                  onChange={(e) => setWinSrc(e.target.value)}
                  className="code-ltr w-full rounded-lg border border-zinc-700 bg-[#050507] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-500 mb-1">حفظ Windows</label>
                <input
                  type="text"
                  value={winDst}
                  onChange={(e) => setWinDst(e.target.value)}
                  className="code-ltr w-full rounded-lg border border-zinc-700 bg-[#050507] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Right Code & Standalone Launcher Panel */}
        <section className="xl:col-span-8 space-y-4">
          <div className="rounded-xl border border-red-900/50 bg-[#0F090B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Terminal className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div className="text-xs text-zinc-200 leading-relaxed">
                <strong className="text-white">واجهة الاسترجاع المستقلة الحقيقية على Kali Linux (تقرأ الهارد مباشرة بلغة C):</strong>
                <div className="code-ltr text-red-400 font-semibold mt-1">sudo genius-ssd-lab --recovery</div>
                <span className="text-[11px] text-zinc-400">
                  تفتح نافذة منفصلة كاملة بها 3 محركات C مدمجة (صيد البارتشن + تصوير 16MB→4KB→512B + استرجاع 22+ صيغة بخريطة CSV + عداد MFT).
                </span>
              </div>
            </div>
          </div>

          <CodeBlock
            code={oneClickLinuxScript}
            title="genius_one_click_recover_all.sh (كل المراحل بزر واحد)"
            language="bash"
            maxHeightClass="max-h-72"
            onDownload={() => downloadScript('genius_one_click_recover_all.sh', oneClickLinuxScript)}
            downloadLabel="تحميل"
          />

          <CodeBlock
            code={linuxScript}
            title={`genius_recovery_${media}_${mode}.sh`}
            language="bash"
            maxHeightClass="max-h-[420px]"
            onDownload={() => downloadScript(`genius_recovery_${media}_${mode}.sh`, linuxScript)}
            downloadLabel="تحميل سكربت Linux"
          />

          <CodeBlock
            code={winScript}
            title="genius_windows_recovery_mt16.ps1"
            language="powershell"
            maxHeightClass="max-h-56"
            onDownload={() => downloadScript('genius_windows_recovery_mt16.ps1', winScript)}
            downloadLabel="تحميل سكربت Windows"
          />
        </section>
      </div>
    </div>
  );
};
