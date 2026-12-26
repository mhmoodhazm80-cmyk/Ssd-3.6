export type ScriptStage =
  | 'diag'
  | 'partition'
  | 'rewrite'
  | 'hardware'
  | 'stabilize'
  | 'qc';

export interface RepairScriptEntry {
  id: string;
  filename: string;
  os: 'linux' | 'windows' | 'both';
  stage: ScriptStage;
  title: string;
  whenTriggered: string;
  content: string;
}

export const SCRIPT_STAGE_LABELS: Record<ScriptStage, string> = {
  diag: '1. التشخيص والتحليل التلقائي',
  partition: '2. حيل التقسيم والتهيئة القسرية',
  rewrite: '3. إعادة الكتابة والمسح العنيف',
  hardware: '4. أقفال الأمان والعتاد و NVMe',
  stabilize: '5. تثبيت المتحكم وكسر التعليق',
  qc: '6. فحص الفيرموير وجودة البيع',
};

export const REPAIR_SCRIPTS_54: RepairScriptEntry[] = [
  // ===================== STAGE 1: DIAG (10) =====================
  {
    id: '01',
    filename: '01_smart_full_dump.sh',
    os: 'linux',
    stage: 'diag',
    title: 'قراءة تقرير SMART الكامل (SATA / NVMe)',
    whenTriggered: 'يشتغل تلقائياً فور توصيل أي هارد لفحص صحته وعدّادات الأخطاء',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
smartctl -x "$DEV" 2>&1 || smartctl -d sat -x "$DEV" 2>&1 || smartctl -d sntrealtek -x "$DEV" 2>&1 || smartctl -d sntjmicron -x "$DEV" 2>&1`,
  },
  {
    id: '02',
    filename: '02_nvme_smart_log.sh',
    os: 'linux',
    stage: 'diag',
    title: 'قراءة سجل NVMe Smart-Log و Critical Warning',
    whenTriggered: 'عند اكتشاف هارد من نوع NVMe لمعرفة هل هو Read-Only عتادياً',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/nvme0}"
nvme id-ctrl "$DEV" | grep -iE "mn|sn|fr|tnvmcap|oacs|sanicap"
nvme smart-log "$DEV"`,
  },
  {
    id: '03',
    filename: '03_dmesg_error_scan.sh',
    os: 'linux',
    stage: 'diag',
    title: 'فحص أخطاء النواة (dmesg) الخاصة بالهارد',
    whenTriggered: 'عند حدوث فشل I/O أو اختفاء الهارد أو بطء الاستجابة',
    content: `#!/usr/bin/env bash
NAME="$(basename "\${1:-sdb}")"
dmesg | grep -iE "$NAME|ata[0-9]|COMRESET|FPDMA|Buffer I/O|Medium Error|UAS|nvme" | tail -n 80`,
  },
  {
    id: '04',
    filename: '04_lsblk_topology.sh',
    os: 'linux',
    stage: 'diag',
    title: 'استخراج السعة والموديل والسيريال وحجم القطاع',
    whenTriggered: 'الخطوة الأولى عند توصيل أي هارد لاكتشاف ROM Mode أو 4Kn',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
lsblk -b -o NAME,MODEL,SERIAL,SIZE,RO,STATE,TRAN,LOG-SEC,PHY-SEC,TYPE "$DEV"`,
  },
  {
    id: '05',
    filename: '05_hdparm_security_probe.sh',
    os: 'linux',
    stage: 'diag',
    title: 'فحص حالة ATA Security (Frozen / Locked / Erase)',
    whenTriggered: 'قبل محاولة تنفيذ أي مسح عتادي Secure Erase على هاردات SATA',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
hdparm -I "$DEV" | grep -iE "Model|Firmware|Serial|frozen|locked|enabled|erase|sanitize|TRIM|supported"`,
  },
  {
    id: '06',
    filename: '06_usb_bridge_detect.sh',
    os: 'linux',
    stage: 'diag',
    title: 'كشف شريحة تحويل USB (JMicron / ASMedia / Realtek)',
    whenTriggered: 'عند اكتشاف أن الهارد متصل عبر كابل أو راك USB',
    content: `#!/usr/bin/env bash
lsusb
udevadm info --query=all --name="\${1:-/dev/sdb}" | grep -iE "ID_BUS|ID_VENDOR|ID_MODEL|ID_SERIAL|USB"`,
  },
  {
    id: '07',
    filename: '07_hpa_dco_capacity_check.sh',
    os: 'linux',
    stage: 'diag',
    title: 'فحص السعة المخفية المقصوصة (HPA / DCO)',
    whenTriggered: 'إذا كانت السعة الظاهرة أقل من السعة الطبيعية للهارد',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
hdparm -N "$DEV"
hdparm --dco-identify "$DEV" 2>&1 || true`,
  },
  {
    id: '08',
    filename: '08_sector_size_probe.sh',
    os: 'linux',
    stage: 'diag',
    title: 'اختبار حجم القطاع المنطقي (512 / 4096 / 520)',
    whenTriggered: 'عندما يظهر الهارد في لينكس ويختفي تماماً في Windows',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
echo "Logical:  $(blockdev --getss "$DEV")"
echo "Physical: $(blockdev --getpbsz "$DEV")"
echo "Total sz: $(blockdev --getsz "$DEV") sectors"`,
  },
  {
    id: '09',
    filename: '09_raw_head_tail_read_test.sh',
    os: 'linux',
    stage: 'diag',
    title: 'اختبار قراءة خام لقطاع الصفر وآخر قطاع مباشر',
    whenTriggered: 'للتفرقة بين تلف جدول التقسيم وتلف الفلاش/FTL الكامل',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
echo "--- Reading sector 0 ---"
dd if="$DEV" of=/dev/null bs=512 count=1 iflag=direct status=none && echo "HEAD OK" || echo "HEAD FAIL"
SECS=$(blockdev --getsz "$DEV" 2>/dev/null || echo 0)
if [ "$SECS" -gt 8 ]; then
  dd if="$DEV" of=/dev/null bs=512 skip=$((SECS-1)) count=1 iflag=direct status=none && echo "TAIL OK" || echo "TAIL FAIL"
fi`,
  },
  {
    id: '10',
    filename: '10_win_disk_inventory.ps1',
    os: 'windows',
    stage: 'diag',
    title: 'فحص شامل للأقراص على Windows (PhysicalDisk + Reliability)',
    whenTriggered: 'يعمل تلقائياً في نسخة Windows عند اكتشاف هارد جديد',
    content: `Get-Disk | Format-Table Number,FriendlyName,SerialNumber,@{L='GB';E={[math]::Round($_.Size/1GB,2)}},PartitionStyle,IsReadOnly,IsOffline,OperationalStatus -AutoSize
Get-PhysicalDisk | Select-Object DeviceId,FriendlyName,BusType,MediaType,HealthStatus,OperationalStatus | Format-Table -AutoSize`,
  },

  // ===================== STAGE 2: PARTITION (10) =====================
  {
    id: '11',
    filename: '11_win_diskpart_clean_gpt.bat',
    os: 'windows',
    stage: 'partition',
    title: 'حيلة 1: DiskPart مسح ReadOnly + clean + تحويل GPT',
    whenTriggered: 'أول محاولة عند رفض الهارد التقسيم في Windows Disk Management',
    content: `@echo off
set DISK=%1
(
  echo select disk %DISK%
  echo attributes disk clear readonly
  echo online disk
  echo clean
  echo convert gpt
  echo create partition primary
  echo format fs=ntfs quick label="GENIUS_SSD"
  echo assign
  echo exit
) | diskpart`,
  },
  {
    id: '12',
    filename: '12_win_diskpart_mbr_fallback.bat',
    os: 'windows',
    stage: 'partition',
    title: 'حيلة 2: DiskPart بديل MBR + exFAT',
    whenTriggered: 'عندما يفشل تحويل GPT في بعض الهاردات أو البوردات القديمة',
    content: `@echo off
set DISK=%1
(
  echo select disk %DISK%
  echo attributes disk clear readonly
  echo clean
  echo convert mbr
  echo create partition primary align=1024
  echo format fs=exfat quick label="GENIUS_SSD"
  echo assign
  echo exit
) | diskpart`,
  },
  {
    id: '13',
    filename: '13_win_ps_clear_init_gpt.ps1',
    os: 'windows',
    stage: 'partition',
    title: 'حيلة 3: PowerShell Clear-Disk + RemoveOEM + GPT',
    whenTriggered: 'عند وجود أقسام OEM أو استرداد محمية تمنع التقسيم',
    content: `param([int]$DiskNum)
if ($DiskNum -le 0) { throw "Protected disk 0" }
Set-Disk -Number $DiskNum -IsReadOnly $false -ErrorAction SilentlyContinue
Set-Disk -Number $DiskNum -IsOffline $false -ErrorAction SilentlyContinue
Clear-Disk -Number $DiskNum -RemoveData -RemoveOEM -Confirm:$false
Initialize-Disk -Number $DiskNum -PartitionStyle GPT
New-Partition -DiskNumber $DiskNum -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "GENIUS_SSD" -Confirm:$false`,
  },
  {
    id: '14',
    filename: '14_win_ps_rescan_online.ps1',
    os: 'windows',
    stage: 'partition',
    title: 'حيلة 4: إجبار Windows Storage Cache على إعادة فحص الهارد',
    whenTriggered: 'عندما يكون الهارد متصلاً ولكن لا يظهر بحالة صحيحة في الواجهة',
    content: `Update-HostStorageCache
"rescan" | diskpart
Get-Disk | Where-Object { $_.IsOffline -eq $true -and $_.Number -gt 0 } | Set-Disk -IsOffline $false`,
  },
  {
    id: '15',
    filename: '15_linux_wipefs_all.sh',
    os: 'linux',
    stage: 'partition',
    title: 'حيلة 5: مسح جميع تواقيع الأنظمة (RAID/LVM/ZFS/GPT/MBR)',
    whenTriggered: 'عندما يظهر الهارد في لينكس ويرفض ويندوز رؤيته أو تقسيمه',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
umount \${DEV}?* 2>/dev/null || true
wipefs -a -f "$DEV"`,
  },
  {
    id: '16',
    filename: '16_linux_sgdisk_zap.sh',
    os: 'linux',
    stage: 'partition',
    title: 'حيلة 6: تدمير GPT الأساسي والاحتياطي عبر sgdisk --zap-all',
    whenTriggered: 'عندما يكون جدول GPT Backup في نهاية الهارد تالفاً ويمنع التهيئة',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
sgdisk --zap-all "$DEV"
blockdev --rereadpt "$DEV" 2>/dev/null || true`,
  },
  {
    id: '17',
    filename: '17_linux_parted_gpt_ntfs.sh',
    os: 'linux',
    stage: 'partition',
    title: 'حيلة 7: بناء جدول GPT + بارتيشن 1MiB محاذٍ + NTFS',
    whenTriggered: 'بعد مسح التواقيع مباشرة لتجهيز الهارد لنظام Windows',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
parted -s "$DEV" mklabel gpt mkpart primary ntfs 1MiB 100%
partprobe "$DEV" 2>/dev/null || true
sleep 1
PART="\${DEV}$([[ "$DEV" == *nvme* ]] && echo 'p1' || echo '1')"
mkfs.ntfs -Q -L "GENIUS_SSD" "$PART"`,
  },
  {
    id: '18',
    filename: '18_linux_parted_mbr_fallback.sh',
    os: 'linux',
    stage: 'partition',
    title: 'حيلة 8: بناء MBR بديل عند فشل GPT',
    whenTriggered: 'خطة احتياطية للهاردات العنيدة التي تفشل عند كتابة GPT Backup',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
parted -s "$DEV" mklabel msdos mkpart primary ntfs 1MiB 100%
partprobe "$DEV" 2>/dev/null || true
sleep 1
PART="\${DEV}$([[ "$DEV" == *nvme* ]] && echo 'p1' || echo '1')"
mkfs.ntfs -Q -L "GENIUS_SSD" "$PART"`,
  },
  {
    id: '19',
    filename: '19_linux_reread_kernel_table.sh',
    os: 'linux',
    stage: 'partition',
    title: 'حيلة 9: إجبار نواة Linux على إعادة قراءة جدول الأقسام',
    whenTriggered: 'بعد أي تعديل خام أو مسح لتحديث /dev/sdX1',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
sync
blockdev --rereadpt "$DEV" 2>/dev/null || true
partprobe "$DEV" 2>/dev/null || true
udevadm settle`,
  },
  {
    id: '20',
    filename: '20_win_exfat_raw_fallback.ps1',
    os: 'windows',
    stage: 'partition',
    title: 'حيلة 10: فورمات exFAT بديل لتجاوز أخطاء NTFS Metadata',
    whenTriggered: 'عندما ينجح التقسيم ولكن يفشل Format NTFS في ويندوز',
    content: `param([int]$DiskNum)
if ($DiskNum -le 0) { throw "Protected disk 0" }
Get-Partition -DiskNumber $DiskNum | Remove-Partition -Confirm:$false -ErrorAction SilentlyContinue
New-Partition -DiskNumber $DiskNum -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem exFAT -NewFileSystemLabel "GENIUS_SSD" -Confirm:$false`,
  },

  // ===================== STAGE 3: REWRITE & WIPE (10) =====================
  {
    id: '21',
    filename: '21_zero_head_16mb.sh',
    os: 'linux',
    stage: 'rewrite',
    title: 'مسح خام مباشر لأول 16MB (O_DIRECT)',
    whenTriggered: 'عند تعليق Sector 0 أو بقايا Bootloader قديمة',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
dd if=/dev/zero of="$DEV" bs=1M count=16 oflag=direct conv=fsync status=progress`,
  },
  {
    id: '22',
    filename: '22_zero_head_tail_64mb.sh',
    os: 'linux',
    stage: 'rewrite',
    title: 'مسح خام لأول 64MB + آخر 64MB (رأس وذيل GPT)',
    whenTriggered: 'عندما تعود بيانات التقسيم القديمة بعد إعادة التشغيل',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
dd if=/dev/zero of="$DEV" bs=1M count=64 oflag=direct conv=fsync status=progress
TOTAL_MB=$(( $(blockdev --getsz "$DEV") / 2048 ))
if [ "$TOTAL_MB" -gt 128 ]; then
  dd if=/dev/zero of="$DEV" bs=1M seek=$((TOTAL_MB - 64)) count=64 oflag=direct conv=fsync status=progress
fi`,
  },
  {
    id: '23',
    filename: '23_full_rewrite_00.sh',
    os: 'linux',
    stage: 'rewrite',
    title: 'إعادة كتابة الهارد بالكامل أصفار (0x00) من الأول للآخر',
    whenTriggered: 'وضع إعادة الكتابة الكاملة لإرجاع الهارد زيرو واختبار كل قطاع',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
dd if=/dev/zero of="$DEV" bs=4M oflag=direct conv=fsync status=progress`,
  },
  {
    id: '24',
    filename: '24_full_rewrite_ff.sh',
    os: 'linux',
    stage: 'rewrite',
    title: 'إعادة كتابة الهارد بنمط 0xFF (محاكاة NAND Erased State)',
    whenTriggered: 'للخلايا العنيدة لإجبار المتحكم على إعادة تخصيص الكتل الحرجة',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
tr '\\000' '\\377' < /dev/zero | dd of="$DEV" bs=4M oflag=direct conv=fsync status=progress`,
  },
  {
    id: '25',
    filename: '25_pattern_toggle_55aa.sh',
    os: 'linux',
    stage: 'rewrite',
    title: 'كتابة نمط متبدّل 0x55/0xAA على أول 256MB لاختبار الثبات',
    whenTriggered: 'عند الشك في أن الهارد يقبل الصفر في الكاش ولا يكتب فعلياً',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
yes $'\\x55\\xaa' | dd of="$DEV" bs=1M count=256 oflag=direct conv=fsync status=progress`,
  },
  {
    id: '26',
    filename: '26_force_blkdiscard.sh',
    os: 'linux',
    stage: 'rewrite',
    title: 'تفريغ TRIM عتادي قسري لكامل الهارد (blkdiscard -f)',
    whenTriggered: 'يفرّغ SLC Cache ويعيد سرعة الهارد لمستوى المصنع',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
blkdiscard -f -v "$DEV"`,
  },
  {
    id: '27',
    filename: '27_reverse_tail_scrub.sh',
    os: 'linux',
    stage: 'rewrite',
    title: 'مسح آخر 256MB فقط (لتخطي بداية معطوبة جزئياً)',
    whenTriggered: 'عندما تتلف قطاعات النهاية وتسبب تجميد Disk Management',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
TOTAL_MB=$(( $(blockdev --getsz "$DEV") / 2048 ))
if [ "$TOTAL_MB" -gt 256 ]; then
  dd if=/dev/zero of="$DEV" bs=1M seek=$((TOTAL_MB - 256)) count=256 oflag=direct conv=fsync status=progress
fi`,
  },
  {
    id: '28',
    filename: '28_win_ps_raw_stream_zero.ps1',
    os: 'windows',
    stage: 'rewrite',
    title: 'كتابة خام من Windows عبر .NET FileStream على PhysicalDrive',
    whenTriggered: 'عندما تفشل DiskPart و Clear-Disk في تجاوز جدول تقسيم فاسد',
    content: `param([int]$DiskNum, [int]$MB=64)
if ($DiskNum -le 0) { throw "Protected disk 0" }
$fs = New-Object System.IO.FileStream("\\\\.\\PhysicalDrive$DiskNum", 'Open', 'ReadWrite', 'ReadWrite')
$buf = New-Object byte[] (1MB)
try {
  $fs.Position = 0
  for ($i=0; $i -lt $MB; $i++) { $fs.Write($buf, 0, $buf.Length) }
  $fs.Flush()
} finally { $fs.Close() }`,
  },
  {
    id: '29',
    filename: '29_badsector_skip_rewrite.sh',
    os: 'linux',
    stage: 'rewrite',
    title: 'إعادة كتابة مرنة تتخطى القطاعات المتوقفة (noerror,sync)',
    whenTriggered: 'عندما يتوقف dd التقليدي عند أول قطاع تالف في منتصف الهارد',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
dd if=/dev/zero of="$DEV" bs=1M count=512 conv=noerror,sync oflag=direct status=progress`,
  },
  {
    id: '30',
    filename: '30_win_diskpart_clean_all.bat',
    os: 'windows',
    stage: 'rewrite',
    title: 'DiskPart clean all (تصفير كامل مدعوم من Windows)',
    whenTriggered: 'خيار التصفير الكامل عبر DiskPart عند عدم توفر Linux',
    content: `@echo off
set DISK=%1
(
  echo select disk %DISK%
  echo attributes disk clear readonly
  echo clean all
  echo exit
) | diskpart`,
  },

  // ===================== STAGE 4: HARDWARE / SECURITY (10) =====================
  {
    id: '31',
    filename: '31_ata_secure_erase.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'مسح عتادي داخلي ATA Security Erase',
    whenTriggered: 'عندما يفشل المسح العادي لأن المتحكم يرفض الكتابة على قطاعات تالفة',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
hdparm --user-master u --security-set-pass GENIUS "$DEV"
hdparm --user-master u --security-erase GENIUS "$DEV"`,
  },
  {
    id: '32',
    filename: '32_ata_secure_erase_enhanced.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'مسح عتادي معمّق ATA Enhanced Secure Erase',
    whenTriggered: 'أقوى أمر تصفير عتادي لإعادة بناء خريطة FTL في هاردات SATA',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
hdparm --user-master u --security-set-pass GENIUS "$DEV"
hdparm --user-master u --security-erase-enhanced GENIUS "$DEV"`,
  },
  {
    id: '33',
    filename: '33_ata_unfreeze_guide.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'فك التجميد الأمني (ATA Frozen) وتجهيز Secure Erase',
    whenTriggered: 'عندما يظهر frozen في hdparm -I',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
if hdparm -I "$DEV" | grep -q "not[[:space:]]*frozen"; then
  echo "OK: NOT FROZEN"
else
  echo "FROZEN: Run 'systemctl suspend' for 5s and wake up, or hot-unplug SATA power."
fi`,
  },
  {
    id: '34',
    filename: '34_hpa_restore_max.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'استرجاع المساحة المخفية HPA للحد المصنعي الأقصى',
    whenTriggered: 'عند اكتشاف فرق بين المساحة الحالية و Native Max Sectors',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
INFO=$(hdparm -N "$DEV" | grep -oE '[0-9]+/[0-9]+' | head -n1)
NATIVE=$(echo "$INFO" | cut -d/ -f2)
if [ -n "$NATIVE" ]; then
  hdparm -N "p$NATIVE" "$DEV"
fi`,
  },
  {
    id: '35',
    filename: '35_dco_restore.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'إرجاع إعدادات المصنع DCO Restore',
    whenTriggered: 'عندما يفشل HPA في إعادة كامل مساحة الهارد الأصلية',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
hdparm --yes-i-know-what-i-am-doing --dco-restore "$DEV"`,
  },
  {
    id: '36',
    filename: '36_nvme_sanitize_block.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'NVMe Sanitize (Block Erase) لإعادة تصفير الخلايا',
    whenTriggered: 'أول وأقوى حل عتادي لهاردات NVMe المعلقة أو البطيئة',
    content: `#!/usr/bin/env bash
CTRL="\${1:?Usage: $0 /dev/nvme0}"
nvme sanitize "$CTRL" --sanact=2
sleep 4
nvme sanitize-log "$CTRL"`,
  },
  {
    id: '37',
    filename: '37_nvme_sanitize_crypto.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'NVMe Sanitize (Crypto Erase) عند فشل Block Erase',
    whenTriggered: 'خطة ثانية لهاردات NVMe المشفرة أو ذات Namespace معطوب',
    content: `#!/usr/bin/env bash
CTRL="\${1:?Usage: $0 /dev/nvme0}"
nvme sanitize "$CTRL" --sanact=4
sleep 3
nvme sanitize-log "$CTRL"`,
  },
  {
    id: '38',
    filename: '38_nvme_format_lbaf0.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'NVMe Format قسري مع توحيد القطاع على 512 بايت',
    whenTriggered: 'عندما يرفض ويندوز قراءة هارد NVMe بسبب حجم قطاع 4Kn/520',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/nvme0n1}"
nvme format "$DEV" --lbaf=0 --ses=1 --force`,
  },
  {
    id: '39',
    filename: '39_sg_format_512.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'تحويل قطاع 520/528 بايت إلى 512 عبر sg_format',
    whenTriggered: 'لهاردات السيرفرات المستعملة التي يراها لينكس ولا يقرأها ويندوز',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
sg_format --format --size=512 "$DEV"`,
  },
  {
    id: '40',
    filename: '40_readonly_persistence_test.sh',
    os: 'linux',
    stage: 'hardware',
    title: 'فك Read-Only برمجياً واختبار ثبات الكتابة الحقيقي',
    whenTriggered: 'للتأكد أن الهارد لا يكتب في RAM Cache فقط ثم يعيد البيانات القديمة',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
blockdev --setrw "$DEV" 2>/dev/null || true
MARK="GENIUS_VERIFY_$(date +%s)"
echo "$MARK" | dd of="$DEV" bs=512 count=1 oflag=direct conv=notrunc status=none
sync
READBACK=$(dd if="$DEV" bs=512 count=1 iflag=direct status=none | tr -cd 'A-Za-z0-9_')
echo "Written: $MARK | Read: $READBACK"`,
  },

  // ===================== STAGE 5: STABILIZE (8) =====================
  {
    id: '41',
    filename: '41_disable_ncq_qd1.sh',
    os: 'linux',
    stage: 'stabilize',
    title: 'تعطيل NCQ وخفض queue_depth إلى 1',
    whenTriggered: 'عند ظهور أخطاء READ/WRITE FPDMA QUEUED أثناء المسح',
    content: `#!/usr/bin/env bash
NAME="$(basename "\${1:?Usage: $0 /dev/sdX}")"
if [ -f "/sys/block/$NAME/device/queue_depth" ]; then
  echo 1 > "/sys/block/$NAME/device/queue_depth"
  echo "queue_depth set to $(cat /sys/block/$NAME/device/queue_depth)"
fi`,
  },
  {
    id: '42',
    filename: '42_sata_max_performance.sh',
    os: 'linux',
    stage: 'stabilize',
    title: 'إلغاء توفير طاقة SATA لمنع سقوط الهارد',
    whenTriggered: 'عندما يظهر COMRESET failed أو يفصل الهارد أثناء التشغيل',
    content: `#!/usr/bin/env bash
for p in /sys/class/scsi_host/host*/link_power_management_policy; do
  echo max_performance > "$p" 2>/dev/null || true
done`,
  },
  {
    id: '43',
    filename: '43_disable_usb_uas_quirk.sh',
    os: 'linux',
    stage: 'stabilize',
    title: 'توليد قاعدة إيقاف UAS لمحول USB',
    whenTriggered: 'عند فشل أوامر hdparm أو انقطاع الكتابة عبر راك USB',
    content: `#!/usr/bin/env bash
VIDPID="\${1:?Usage: $0 152d:0578}"
echo "options usb-storage quirks=\${VIDPID}:u" > /etc/modprobe.d/genius-disable-uas.conf
echo "Saved quirk for $VIDPID — reconnect USB adapter."`,
  },
  {
    id: '44',
    filename: '44_scsi_bus_rescan.sh',
    os: 'linux',
    stage: 'stabilize',
    title: 'إعادة مسح منافذ SATA/SCSI لإيقاظ الهاردات المفصولة',
    whenTriggered: 'بعد فصل وإعادة توصيل كابل الباور أو تغيير الهارد',
    content: `#!/usr/bin/env bash
for h in /sys/class/scsi_host/host*/scan; do
  echo "- - -" > "$h" 2>/dev/null || true
done
udevadm settle`,
  },
  {
    id: '45',
    filename: '45_nvme_controller_reset.sh',
    os: 'linux',
    stage: 'stabilize',
    title: 'إعادة تشغيل متحكم NVMe برمجياً',
    whenTriggered: 'عند تجميد NVMe بعد فشل أمر Format أو Sanitize',
    content: `#!/usr/bin/env bash
CTRL="\${1:?Usage: $0 /dev/nvme0}"
nvme reset "$CTRL"
sleep 2
nvme list`,
  },
  {
    id: '46',
    filename: '46_clear_mdadm_dm_locks.sh',
    os: 'linux',
    stage: 'stabilize',
    title: 'تحرير أقفال RAID / LVM / Device-Mapper القديمة',
    whenTriggered: 'عندما يكون الهارد مشغولاً (Device or resource busy)',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
dmsetup remove_all 2>/dev/null || true
mdadm --stop --scan 2>/dev/null || true
mdadm --zero-superblock "$DEV" 2>/dev/null || true`,
  },
  {
    id: '47',
    filename: '47_nvme_disable_apst_note.sh',
    os: 'linux',
    stage: 'stabilize',
    title: 'إلغاء حالات النوم العميق APST لهاردات NVMe الاقتصادية',
    whenTriggered: 'عندما يختفي هارد NVMe أثناء إعادة الكتابة أو الضغط',
    content: `#!/usr/bin/env bash
if [ -f /sys/module/nvme_core/parameters/default_ps_max_latency_us ]; then
  echo 0 > /sys/module/nvme_core/parameters/default_ps_max_latency_us 2>/dev/null || true
fi
echo "For permanent boot add: nvme_core.default_ps_max_latency_us=0"`,
  },
  {
    id: '48',
    filename: '48_cooldown_retry_loop.sh',
    os: 'linux',
    stage: 'stabilize',
    title: 'حلقة تهدئة وإعادة محاولة (5 ثوانٍ × 3 مرات) للهارد الساخن',
    whenTriggered: 'عند فشل متكرر مؤقت في الاستجابة بسبب حرارة أو GC داخلي',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
for i in 1 2 3; do
  echo "Retry $i/3..."
  dd if=/dev/zero of="$DEV" bs=1M count=8 oflag=direct status=none && echo "RECOVERED ON TRY $i" && exit 0
  sleep 5
done
exit 1`,
  },

  // ===================== STAGE 6: FIRMWARE & QC (6) =====================
  {
    id: '49',
    filename: '49_detect_phison_s11.sh',
    os: 'linux',
    stage: 'qc',
    title: 'كشف عطل SATAFIRM S11 وتوجيهه لـ Phison Flasher',
    whenTriggered: 'تلقائياً عند وجود كلمة SATAFIRM أو PS3111 في اسم الموديل',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
smartctl -i "$DEV" | grep -qiE "SATAFIRM|PS3111|SBFM" && echo "MATCH: PHISON_S11_FIRMWARE_PANIC -> Run phison_flash_id.exe + repairS11/MPTool on Windows SATA."`,
  },
  {
    id: '50',
    filename: '50_detect_smi_rom.sh',
    os: 'linux',
    stage: 'qc',
    title: 'كشف وضع ROM في متحكمات Silicon Motion (SM2258/2259)',
    whenTriggered: 'تلقائياً عند رؤية اسم SM225x أو سعة صغيرة (20MB / 1GB)',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
smartctl -i "$DEV" | grep -qiE "SM2258|SM2259|SM2246|SMI MODEL" && echo "MATCH: SMI_ROM_MODE -> Run smi_flash_id.exe + matching SMI MPTool."`,
  },
  {
    id: '51',
    filename: '51_detect_realtek_maxio_yeestor.sh',
    os: 'linux',
    stage: 'qc',
    title: 'كشف أعطال Realtek / Maxio / Yeestor الاقتصادية',
    whenTriggered: 'تلقائياً عند رؤية RTS573 / MAS / MAP / YS9082',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
smartctl -i "$DEV" | grep -qiE "RTS573|RTS576|MAS0902|MAS1102|MAP1202|MAP1602|YS9082" && echo "MATCH: ECONOMY_CONTROLLER_ROM -> Identify NAND with flash_id and flash with vendor MPTool."`,
  },
  {
    id: '52',
    filename: '52_fio_verify_crc32c.sh',
    os: 'linux',
    stage: 'qc',
    title: 'اختبار جودة البيع: كتابة + قراءة تحقق fio CRC32C (4GB)',
    whenTriggered: 'بعد نجاح الإصلاح للتأكد أن الهارد يخزن البيانات فعلياً بدون أخطاء',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
fio --name=genius_qc --filename="$DEV" --rw=write --bs=1M --size=4G --direct=1 --verify=crc32c --do_verify=1`,
  },
  {
    id: '53',
    filename: '53_seq_speed_benchmark.sh',
    os: 'linux',
    stage: 'qc',
    title: 'قياس سرعة الكتابة المتسلسلة (2GB) لكشف بطء الفلاش',
    whenTriggered: 'المرحلة النهائية قبل اعتماد الهارد كـ "جاهز للبيع"',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
dd if=/dev/zero of="$DEV" bs=4M count=512 oflag=direct conv=fsync status=progress`,
  },
  {
    id: '54',
    filename: '54_final_smart_report.sh',
    os: 'linux',
    stage: 'qc',
    title: 'تصدير تقرير SMART النهائي وحفظه مع الرقم التسلسلي',
    whenTriggered: 'تُختم به عملية الإصلاح لتوثيق حالة الهارد في الورشة',
    content: `#!/usr/bin/env bash
DEV="\${1:?Usage: $0 /dev/sdX}"
SERIAL=$(lsblk -dn -o SERIAL "$DEV" 2>/dev/null | tr -cd 'A-Za-z0-9_-')
OUT="genius_report_\${SERIAL:-drive}_$(date +%Y%m%d_%H%M%S).txt"
smartctl -x "$DEV" > "$OUT" 2>&1 || true
echo "Saved: $OUT"`,
  },
];
