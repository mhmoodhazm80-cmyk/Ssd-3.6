import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Download,
  Layers,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { CodeBlock } from './CodeBlock';

interface PartitionRescueFix {
  id: string;
  mode: 'onmode' | 'safemode';
  title: string;
  symptom: string;
  linuxCmd: string;
  winCmd: string;
}

const PARTITION_RESCUE_MATRIX: PartitionRescueFix[] = [
  {
    id: 'on_ntfs_rebuild',
    mode: 'onmode',
    title: 'إعادة بناء NTFS / exFAT وفتح التقسيم العنيد (On-Mode)',
    symptom: 'الهارد ظاهر بكامل حجمه لكن يفشل الفورمات أو يعطي RAW / Dirty Bit',
    linuxCmd: `DEV="/dev/sdb"\nsudo umount -f "$DEV"* 2>/dev/null || true\nsudo wipefs -a -f "$DEV"\nsudo sgdisk --zap-all "$DEV"\nsudo parted -s "$DEV" mklabel gpt mkpart primary ntfs 2048s 100%\nsudo partprobe "$DEV" && sleep 2\nsudo mkfs.ntfs -Q -L "GENIUS_OK" "\${DEV}1"`,
    winCmd: `$N = 2 # رقم الهارد من Get-Disk\nClear-Disk -Number $N -RemoveData -RemoveOEM -Confirm:$false\nInitialize-Disk -Number $N -PartitionStyle GPT\nNew-Partition -DiskNumber $N -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -NewFileSystemLabel "GENIUS_OK" -Confirm:$false`,
  },
  {
    id: 'on_gpt_backup',
    mode: 'onmode',
    title: 'إصلاح جدول GPT الخلفي التالف (Backup GPT Mismatch)',
    symptom: 'رسالة backup GPT table is corrupt أو رفض التمديد والتقسيم',
    linuxCmd: `DEV="/dev/sdb"\nsudo gdisk -l "$DEV"\nsudo sgdisk -e "$DEV"\nsudo sgdisk -v "$DEV"\nsudo partprobe "$DEV" && sudo blockdev --rereadpt "$DEV"`,
    winCmd: `diskpart\n# نفّذ داخل diskpart:\n# select disk 2\n# attributes disk clear readonly\n# clean\n# convert gpt\n# create partition primary\n# format fs=ntfs quick`,
  },
  {
    id: 'on_write_prot',
    mode: 'onmode',
    title: 'فك الحماية ضد الكتابة و Frozen/Read-Only (On-Mode)',
    symptom: 'The media is write protected أو فشل fsync أثناء التقسيم',
    linuxCmd: `DEV="/dev/sdb"\nsudo blockdev --setrw "$DEV"\nsudo hdparm -r0 "$DEV" 2>/dev/null || true\nsudo hdparm -I "$DEV" | grep -iE "frozen|locked|enabled"\nsudo udevadm settle`,
    winCmd: `$N = 2\nSet-Disk -Number $N -IsReadOnly $false\nSet-Disk -Number $N -IsOffline $false\nGet-Disk -Number $N | Select-Object Number,IsReadOnly,IsOffline,PartitionStyle`,
  },
  {
    id: 'on_dynamic_mbr',
    mode: 'onmode',
    title: 'إصلاح MBR التالف وتحويل Dynamic إلى Basic (On-Mode)',
    symptom: 'Windows يعجز عن إنشاء بارتشن بسبب بقايا Dynamic/LDM أو MBR مقفل',
    linuxCmd: `DEV="/dev/sdb"\nsudo dd if=/dev/zero of="$DEV" bs=1M count=8 conv=fsync status=progress\nsudo dd if=/dev/zero of="$DEV" bs=512 count=64 seek=$(($(sudo blockdev --getsz "$DEV") - 64)) conv=fsync\nsudo parted -s "$DEV" mklabel msdos mkpart primary ntfs 2048s 100%\nsudo mkfs.ntfs -Q "\${DEV}1"`,
    winCmd: `# تحذير: تأكد من رقم القرص!\n$N = 2\n"select disk $N\nattributes disk clear readonly\nclean\nconvert mbr\ncreate partition primary\nformat fs=ntfs quick\nactive" | diskpart`,
  },
  {
    id: 'safe_reinit_rom',
    mode: 'safemode',
    title: 'تهيئة ما بعد الخروج من ROM Mode (إعادة بناء جدول جديد)',
    symptom: 'بعد تفليش MPTool يظهر الهارد Unallocated ويرفض Disk Management تهيئته',
    linuxCmd: `DEV="/dev/sdb"\nsudo blockdev --rereadpt "$DEV" 2>/dev/null || true\nsudo wipefs -a "$DEV"\nsudo sgdisk --zap-all "$DEV"\nsudo parted -s "$DEV" mklabel gpt mkpart primary ntfs 2048s 100%\nsudo mkfs.ntfs -Q -L "GENIUS_ROM_OK" "\${DEV}1"`,
    winCmd: `Get-Disk | Format-Table Number,FriendlyName,Size,PartitionStyle,OperationalStatus\n# استبدل 2 برقم الهارد بعد الخروج من ROM:\nInitialize-Disk -Number 2 -PartitionStyle GPT -ErrorAction SilentlyContinue\nNew-Partition -DiskNumber 2 -UseMaximumSize -AssignDriveLetter | Format-Volume -FileSystem NTFS -Confirm:$false`,
  },
  {
    id: 'safe_lba_shift',
    mode: 'safemode',
    title: 'فحص وإصلاح HPA/DCO وتزاحم LBA (سعة خاطئة / رفض تقسيم)',
    symptom: 'الهارد يظهر أصغر من حجمه الأصلي أو يعطي Out of range أثناء التقسيم',
    linuxCmd: `DEV="/dev/sdb"\nsudo hdparm -N "$DEV"\n# لإظهار كامل السعة الحقيقية (احذف # بعد التأكد من القرص):\n# MAX_SECT=$(sudo hdparm -N "$DEV" | awk -F'/' '/max sectors/{print $2}' | awk '{print $1}')\n# sudo hdparm -N "p\${MAX_SECT}" "$DEV"\nsudo blockdev --getsz "$DEV"`,
    winCmd: `# بعد التوصيل على SATA مباشر استخدم SeaChest / Victoria لاسترجاع Native Max LBA:\nGet-Disk | Select-Object Number,FriendlyName,Size,LargestFreeExtent`,
  },
  {
    id: 'safe_usb_bypass',
    mode: 'safemode',
    title: 'تخطي انهيار USB Bridge وقت التقسيم (Safe-Mode Quirks)',
    symptom: 'Input/output error أو Failed to probe على SATA-to-USB رخيص',
    linuxCmd: `DEV="/dev/sdb"\n# قلل عمق الطابور وأطفئ UAS مؤقتاً:\nB=$(basename "$DEV")\n[ -f "/sys/block/$B/device/queue_depth" ] && echo 1 | sudo tee "/sys/block/$B/device/queue_depth"\necho "if USB bridge still returns EIO -> move drive to NATIVE SATA port!"\nsudo partprobe "$DEV" 2>&1 || sudo partx -u "$DEV" 2>&1 || true`,
    winCmd: `# في حالة خطأ EIO/I/O على USB:\n# 1. وصّل الهارد على بورت SATA مباشر بدون كابل USB.\n# 2. استخدم باور 12V خارجي مستقر لهاردات 3.5".\nGet-PhysicalDisk | Get-StorageReliabilityCounter | Format-List DeviceId,ReadErrorsTotal,WriteErrorsTotal`,
  },
  {
    id: 'safe_fw_panic_detect',
    mode: 'safemode',
    title: 'فحص سقوط الفيرموير (SATAFIRM S11 / SM2258AB / 0B / 2MB)',
    symptom: 'الهارد يفصل فور الضغط على Format أو لا يقبل أي عملية تقسيم نهائياً',
    linuxCmd: `DEV="/dev/sdb"\nsudo lsblk -b -o NAME,MODEL,SERIAL,SIZE,TRAN "$DEV"\nBYTES=$(sudo blockdev --getsize64 "$DEV" 2>/dev/null || echo 0)\nif [ "$BYTES" -le 2147483648 ]; then\n  echo "[SAFE/ROM DETECTED] Size=$BYTES bytes — MUST flash via Flash ID + MPTool on Direct SATA!"\nelse\n  sudo smartctl -x "$DEV" | head -n 45\nfi`,
    winCmd: `Get-Disk | Format-Table Number,FriendlyName,@{n='GB';e={[math]::Round($_.Size/1GB,2)}},BusType -AutoSize\n# إذا ظهر حجم 0.02GB أو 1GB أو SATAFIRM S11 -> افتح Flash ID + MPTool!`,
  },
];

interface RomController {
  id: string;
  name: string;
  commonDrives: string;
  romSignature: string;
  shortPinGuide: string;
  flashIdTool: string;
  mpTool: string;
  busNote: string;
  safetyLevel: 'standard' | 'caution' | 'locked';
}

const ROM_CONTROLLERS: RomController[] = [
  {
    id: 'sm2258xt',
    name: 'Silicon Motion SM2258XT',
    commonDrives: 'Crucial BX500 / ADATA SU650 / Goldenfir / Netac / Walram',
    romSignature: 'SM2258AB — 1024MB / 0B',
    shortPinGuide: 'افصل الطاقة كلياً → اقفل نقطتي ROM / JP1 (بجفت معدني رفيع) → وصّل SATA + الباور معاً → انتظر 2–3 ثوانٍ → ارفع الجفت → تأكد من ظهور SM2258AB أو 1GB في الجهاز.',
    flashIdTool: 'smi_flash_id.exe',
    mpTool: 'SM2258XT MPTool (حسب نوع NAND Flash ID)',
    busNote: 'SATA مباشر إلزامي (ممنوع USB أثناء التفليش)',
    safetyLevel: 'standard',
  },
  {
    id: 'sm2259xt',
    name: 'Silicon Motion SM2259XT / XT2',
    commonDrives: 'Crucial BX500 (حديث) / Lexar NS100 / Hikvision / صيني',
    romSignature: 'SM2259AB / SM2259XT2 — 1024MB',
    shortPinGuide: 'افصل الطاقة → ابحث عن نقطتي ROM أو J1 على البوردة → اقفلهما بجفت → وصّل SATA + باور → ارفع الجفت بعد 3 ثوانٍ → شغّل smi_flash_id.exe.',
    flashIdTool: 'smi_flash_id.exe',
    mpTool: 'SM2259XT / SM2259XT2 MPTool',
    busNote: 'SATA مباشر إلزامي',
    safetyLevel: 'standard',
  },
  {
    id: 'ps3111',
    name: 'Phison PS3111-S11',
    commonDrives: 'Kingston A400 / PNY CS900 / Patriot Burst / Toshiba TR200',
    romSignature: 'SATAFIRM S11 — 20MB / 0B',
    shortPinGuide: 'أولاً جرّب repairS11 بدون قفلة. إذا لم يُقرأ: افصل الطاقة → اقفل نقطتي ROM (قرب المتحكم) → وصّل SATA + باور → ارفع الجفت بعد 3 ثوانٍ → افتح phison_flash_id.exe.',
    flashIdTool: 'phison_flash_id.exe',
    mpTool: 'repairS11 / S11 Flasher / Phison MPTool',
    busNote: 'SATA مباشر (لا تستخدم USB Bridge)',
    safetyLevel: 'standard',
  },
  {
    id: 'ys9082',
    name: 'Yeestor YS9082HC / MK8115',
    commonDrives: 'هاردات صيني اقتصادية / 4TB الوهمية / KingSpec / XrayDisk',
    romSignature: 'YS9082 / MK8115 — 2MB / 1GB',
    shortPinGuide: 'افصل الباور → اقفل نقطتي ROM/ISP → وصّل SATA + باور → ارفع الجفت بعد 3 ثوانٍ → افحص بـ yeestor_flash_id.exe لمعرفة السعة الحقيقية وإلغاء 4TB الوهمية.',
    flashIdTool: 'yeestor_flash_id.exe',
    mpTool: 'YS9082HC MPTool / MK8115 MPTool',
    busNote: 'SATA مباشر + اضبط السعة الحقيقية يدوياً',
    safetyLevel: 'standard',
  },
  {
    id: 'rts5735',
    name: 'Realtek RTS5732DL / RTS5735DLQ',
    commonDrives: 'ADATA / Lexar / Netac / TeamGroup / صيني',
    romSignature: 'REALTEK_RL6447 / RL6577 — 2MB',
    shortPinGuide: 'افصل الطاقة → اقفل نقطتي ROM pad بجفت → وصّل SATA + باور → ارفع الجفت بعد 2–3 ثوانٍ → اقرأ Flash ID بأداة rtl_flash_id.exe.',
    flashIdTool: 'rtl_flash_id.exe',
    mpTool: 'Realtek SSDMP Tool',
    busNote: 'SATA مباشر إلزامي',
    safetyLevel: 'standard',
  },
  {
    id: 'mas0902',
    name: 'Maxio MAS0902 / MAS1102 / MAP1202',
    commonDrives: 'Hikvision E100 / Dahua C800 / Netac NVMe / Lexar',
    romSignature: 'MAXIO Loader — 1MB / 2MB',
    shortPinGuide: 'افصل الطاقة → اقفل نقطتي JP1 / ROM → وصّل SATA أو M.2 مباشر → ارفع الجفت بعد 2 ثوانٍ → حدد نوع Flash ID بأداة maxio_nvme_fid.exe.',
    flashIdTool: 'maxio_nvme_fid.exe',
    mpTool: 'Maxio MPTool المطابق للمتحكم والـ NAND',
    busNote: 'SATA أو M.2 PCIe مباشر',
    safetyLevel: 'standard',
  },
  {
    id: 'wd_hdd',
    name: 'WD PCB Safe Mode (HDD 2.5" / 3.5")',
    commonDrives: 'WD Blue / Green / Black / Purple / Red HDD',
    romSignature: 'WDC ROM Mode (بدون تحميل Service Area)',
    shortPinGuide: 'لا تقفل نقاط باور! اعزل تلامس الرؤوس بورقة عازلة أو استخدم نقاط Safe Mode الرسمية إن توفرت، ونظف تلامس البوردة بكحول أيزوبروبيل، وافحص دايود TVS أولاً.',
    flashIdTool: 'smartctl / hdparm / WD Terminal',
    mpTool: 'PC-3000 / MRT / WDMarvel (فحص SA)',
    busNote: 'SATA مباشر مع باور 12V مستقر للـ 3.5"',
    safetyLevel: 'caution',
  },
  {
    id: 'seagate_f3',
    name: 'Seagate F3 Terminal (BSY / TX-RX TTL 3.3V)',
    commonDrives: 'Seagate Barracuda / Momentus / SkyHawk',
    romSignature: 'F3 T> (أو خطأ LED:000000CC)',
    shortPinGuide: 'استخدم محول USB-TTL 3.3V فقط (ممنوع 5V!). وصّل TX/RX/GND بدبابيس السيرفيس بجانب SATA على سرعة 38400 8N1.',
    flashIdTool: 'minicom / screen / putty (38400 8N1)',
    mpTool: 'Seagate F3 Terminal / SeaChest',
    busNote: 'USB-TTL 3.3V + عزل الرؤوس عند الحاجة',
    safetyLevel: 'caution',
  },
  {
    id: 'samsung_locked',
    name: 'Samsung / SK Hynix (موقّع رقمياً)',
    commonDrives: 'Samsung EVO / PRO / PM981 / SK Hynix BC711',
    romSignature: 'مقفل بتوقيع تشفير رقمي (OEM Signed)',
    shortPinGuide: 'تحذير: قفلة البوردة هنا لا تفك التشفير الرقمي! استخدم PSID Revert أو Sanitize أو أداة الشركة الرسمية (Magician).',
    flashIdTool: 'nvme id-ctrl / smartctl',
    mpTool: 'Samsung Magician / Official LVFS',
    busNote: 'لا تحاول تفليش ملف غير رسمي',
    safetyLevel: 'locked',
  },
];

export const SafeRomModeView: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(ROM_CONTROLLERS[0].id);
  const [dev, setDev] = useState('/dev/sdb');
  const [partTab, setPartTab] = useState<'onmode' | 'safemode'>('onmode');

  const active = ROM_CONTROLLERS.find((c) => c.id === selectedId) || ROM_CONTROLLERS[0];
  const visibleFixes = PARTITION_RESCUE_MATRIX.filter((fx) => fx.mode === partTab);

  const detectScript = useMemo(() => {
    const d = dev.trim() || '/dev/sdb';
    return `#!/usr/bin/env bash
# Genius Lab v3.4 — Safe Mode / ROM / Loader Detector & Flash ID Prep
# Family: ${active.name}
set -u
DEV="${d}"
echo "=== [1] MODEL / SIZE / BUS (Look for 0B / 2MB / 20MB / 1GB / SATAFIRM / SM2258AB) ==="
sudo lsblk -b -o NAME,MODEL,VENDOR,SERIAL,SIZE,TRAN "$DEV" 2>&1 || true
echo "=== [2] HDPARM IDENTIFY ==="
sudo hdparm -I "$DEV" 2>&1 | grep -iE "Model|Serial|Firmware|device size|Security|frozen" | head -n 20 || true
echo "=== [3] SCSI / NVMe DESCRIPTOR ==="
if [[ "$DEV" == *nvme* ]]; then
  sudo nvme id-ctrl "$DEV" 2>&1 | grep -iE "mn|sn|fr|tnvmcap|oacs|sanicap" | head -n 15 || true
else
  command -v sg_inq >/dev/null 2>&1 && sudo sg_inq "$DEV" 2>&1 | head -n 12 || true
fi
echo "=== [4] ROM / SAFE MODE VERDICT ==="
BYTES=$(sudo blockdev --getsize64 "$DEV" 2>/dev/null || echo 0)
if [ "$BYTES" -le 2147483648 ]; then
  echo ">>> [DETECTED] Small/Loader size ($BYTES bytes)! Drive is likely in ROM / Safe / Panic Mode!"
  echo ">>> Next on Windows Direct SATA: run ${active.flashIdTool} -> match ${active.mpTool}"
else
  echo ">>> Normal size ($BYTES bytes). If drive hangs or rejects format, follow short-pin steps for ${active.name}."
fi`;
  }, [dev, active]);

  const winFlashIdPrep = useMemo(() => {
    return `# Genius Lab v3.4 — Windows Safe Mode / ROM Quick Checklist (${active.name})
# 1) Connect drive to NATIVE SATA / M.2 PCIe port (NO USB ADAPTER!)
# 2) Check Device Manager / Disk Management for: "${active.romSignature}"
Get-Disk | Format-Table Number,FriendlyName,SerialNumber,@{n='SizeGB';e={[math]::Round($_.Size/1GB,3)}},BusType,OperationalStatus -AutoSize
# 3) Run Flash ID utility as Administrator: ${active.flashIdTool}
# 4) Match exact NAND Flash ID inside: ${active.mpTool}
Write-Host "Short-Pin Guide ready — remember to remove tweezers after 2-3 seconds!" -ForegroundColor Red`;
  }, [active]);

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
            <Zap className="w-4 h-4" />
            <span>3,000+ سكربت للسفتي مود / ROM وأعطال التقسيم (On-Mode & Safe-Mode)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
            مختبر السفتي مود / ROM Mode + حلول تقسيم On/Safe Mode
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
            دليل وخطوات وأدوات كشف دخول الهارد في وضع <strong>Safe / ROM / Loader Mode</strong> لكل متحكم + مصفوفة حلول التقسيم العنيد في <strong>On-Mode و Safe-Mode</strong> (GPT / MBR / Write-Protect / HPA-DCO / USB Bridge).
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span>تحذيرات أمان الكهرباء 3.3V / 5V</span>
        </div>
      </div>

      {/* Safety Alert */}
      <div className="rounded-xl border border-red-900/50 bg-red-50/70 dark:bg-[#1B090C] p-4 flex items-start gap-3 text-xs text-red-900 dark:text-red-200 leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
        <span>
          <strong>قواعد أمان قفلة البوردة (Short-Pin):</strong> (1) افصل الباور تماماً قبل وضع الجفت. (2) لا تقفل خطوط تغذية <span className="code-ltr">3.3V / 5V / 12V</span> أبداً — اقفل نقطتي <strong>ROM / JP1</strong> فقط. (3) ارفع الجفت بعد 2–3 ثوانٍ من التشغيل. (4) التفليش بـ MPTool يجب أن يكون على <strong>SATA / M.2 مباشر</strong> بدون USB Bridge.
        </span>
      </div>

      {/* Controller Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {ROM_CONTROLLERS.map((c) => {
          const isAct = c.id === active.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`text-right p-4 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                isAct
                  ? 'border-red-600 bg-red-50/70 dark:bg-[#2A0D10]'
                  : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] hover:bg-slate-50 dark:hover:bg-[#191920]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="code-ltr text-red-600 dark:text-red-400 font-semibold">{c.romSignature}</span>
                <span className={
                  c.safetyLevel === 'locked'
                    ? 'text-zinc-500'
                    : c.safetyLevel === 'caution'
                      ? 'text-amber-500'
                      : 'text-emerald-500'
                }>
                  {c.safetyLevel === 'locked' ? 'مقفل رقمياً' : c.safetyLevel === 'caution' ? 'دقة عالية' : 'قياسي'}
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">{c.name}</div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{c.commonDrives}</div>
            </button>
          );
        })}
      </div>

      {/* Selected Controller Details */}
      <div className="rounded-xl border border-red-900/40 bg-white dark:bg-[#121216] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-red-500 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">{active.name}</h2>
              <div className="text-xs text-slate-500 dark:text-zinc-400">{active.busNote}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={dev}
              onChange={(e) => setDev(e.target.value)}
              className="code-ltr w-32 rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-[#09090B] px-2.5 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() => downloadFile(`genius_rom_${active.id}.sh`, detectScript)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تحميل سكربت الكشف</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-zinc-800 p-3">
            <div className="text-slate-500 dark:text-zinc-400 mb-1">بصمة دخول ROM Mode</div>
            <div className="code-ltr font-semibold text-red-600 dark:text-red-400">{active.romSignature}</div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-zinc-800 p-3">
            <div className="text-slate-500 dark:text-zinc-400 mb-1">أداة قراءة Flash ID</div>
            <div className="code-ltr font-semibold text-slate-900 dark:text-zinc-100">{active.flashIdTool}</div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-zinc-800 p-3">
            <div className="text-slate-500 dark:text-zinc-400 mb-1">أداة التفليش بعد ROM</div>
            <div className="code-ltr font-semibold text-slate-900 dark:text-zinc-100">{active.mpTool}</div>
          </div>
        </div>

        <div className="rounded-lg bg-red-50/60 dark:bg-[#1B090C] border border-red-200/70 dark:border-red-900/50 p-4 text-sm leading-relaxed text-slate-800 dark:text-zinc-100">
          <strong className="text-red-600 dark:text-red-400">خطوات قفلة البوردة ({active.name}): </strong>
          {active.shortPinGuide}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7">
            <CodeBlock
              code={detectScript}
              title={`genius_rom_detect_${active.id}.sh`}
              language="bash"
              maxHeightClass="max-h-80"
              onDownload={() => downloadFile(`genius_rom_detect_${active.id}.sh`, detectScript)}
              downloadLabel="تحميل"
            />
          </div>
          <div className="xl:col-span-5">
            <CodeBlock
              code={winFlashIdPrep}
              title={`genius_win_rom_${active.id}.ps1`}
              language="powershell"
              maxHeightClass="max-h-80"
              onDownload={() => downloadFile(`genius_win_rom_${active.id}.ps1`, winFlashIdPrep)}
              downloadLabel="تحميل"
            />
          </div>
        </div>
      </div>

      {/* NEW v3.5: ON-MODE vs SAFE-MODE PARTITION RESCUE MATRIX */}
      <div className="rounded-xl border border-red-900/50 bg-white dark:bg-[#0F0F13] p-5 space-y-4 animate-genius-glow">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-red-500 shrink-0" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-zinc-100">
                مصفوفة حلول أعطال التقسيم (On-Mode مقابل Safe-Mode / ROM)
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                جرّب حلول <strong>On-Mode</strong> أولاً إذا كان الهارد يقرأ بحجمه الكامل، ثم انتقل لحلول <strong>Safe-Mode</strong> إذا سقط في وضع ROM أو علّق الفورمات.
              </p>
            </div>
          </div>

          <div className="flex p-1 rounded-lg bg-slate-100 dark:bg-[#09090B] border border-slate-200 dark:border-zinc-800 shrink-0">
            <button
              type="button"
              onClick={() => setPartTab('onmode')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                partTab === 'onmode' ? 'bg-red-600 text-white' : 'text-slate-600 dark:text-zinc-400 hover:text-white'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>On-Mode (الوضع العادي)</span>
            </button>
            <button
              type="button"
              onClick={() => setPartTab('safemode')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                partTab === 'safemode' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-zinc-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Safe-Mode / ROM</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {visibleFixes.map((fx) => (
            <div key={fx.id} className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/60 dark:bg-[#09090B] p-4 space-y-3 animate-genius-pop">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">{fx.title}</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{fx.symptom}</p>
              </div>
              <CodeBlock
                code={fx.linuxCmd}
                title={`genius_${fx.id}.sh`}
                language="bash"
                maxHeightClass="max-h-44"
                onDownload={() => downloadFile(`genius_${fx.id}.sh`, fx.linuxCmd)}
                downloadLabel="Linux"
              />
              <CodeBlock
                code={fx.winCmd}
                title={`genius_${fx.id}.ps1`}
                language="powershell"
                maxHeightClass="max-h-36"
                onDownload={() => downloadFile(`genius_${fx.id}.ps1`, fx.winCmd)}
                downloadLabel="Windows"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
